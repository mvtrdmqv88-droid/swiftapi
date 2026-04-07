import React, { useState, useRef } from 'react'
import type {
  Collection,
  CollectionFolder,
  CollectionRequest,
  RequestConfig,
} from '../lib/types'
import { exportPostmanCollection } from '../lib/postman-exporter'
import { importPostmanCollection } from '../lib/postman-importer'
import { downloadJson, readFileAsText } from '../lib/utils'
import { checkLicense } from '../lib/license'
import { UpgradeModal } from './UpgradeModal'

interface Props {
  collections: Collection[]
  onCreateCollection: (name: string) => void
  onDeleteCollection: (id: string) => void
  onAddRequest: (collectionId: string, req: Omit<CollectionRequest, 'id'>) => void
  onAddFolder: (collectionId: string, name: string) => void
  onDeleteItem: (collectionId: string, itemId: string) => void
  onLoadRequest: (config: RequestConfig) => void
  currentConfig: RequestConfig
  onImportCollection: (col: Collection) => void
}

interface TreeItemProps {
  item: CollectionFolder | CollectionRequest
  collectionId: string
  onDelete: (collectionId: string, itemId: string) => void
  onLoad: (config: RequestConfig) => void
  depth: number
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'text-green-600 dark:text-green-400',
  POST: 'text-yellow-600 dark:text-yellow-400',
  PUT: 'text-blue-600 dark:text-blue-400',
  PATCH: 'text-purple-600 dark:text-purple-400',
  DELETE: 'text-red-600 dark:text-red-400',
  HEAD: 'text-gray-500 dark:text-gray-500',
  OPTIONS: 'text-pink-600 dark:text-pink-400',
}

function TreeItem({ item, collectionId, onDelete, onLoad, depth }: TreeItemProps) {
  const [open, setOpen] = useState(true)
  const isFolder = 'items' in item

  if (isFolder) {
    const folder = item as CollectionFolder
    return (
      <div>
        <div
          className="group flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          style={{ paddingLeft: `${8 + depth * 12}px` }}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="text-gray-400 text-xs w-3">{open ? '▾' : '▸'}</span>
          <span className="text-xs text-gray-600 dark:text-gray-400 truncate flex-1">📁 {folder.name}</span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (confirm(`Delete folder "${folder.name}"?`)) onDelete(collectionId, folder.id)
            }}
            className="hidden group-hover:block text-gray-400 hover:text-red-500 text-xs"
          >
            ×
          </button>
        </div>
        {open && folder.items.map((child) => (
          <TreeItem
            key={child.id}
            item={child}
            collectionId={collectionId}
            onDelete={onDelete}
            onLoad={onLoad}
            depth={depth + 1}
          />
        ))}
      </div>
    )
  }

  const req = item as CollectionRequest
  return (
    <div
      className="group flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
      style={{ paddingLeft: `${8 + depth * 12}px` }}
      onClick={() => onLoad(req.config)}
    >
      <span className={`text-xs font-bold w-12 flex-shrink-0 ${METHOD_COLORS[req.config.method] ?? 'text-gray-500'}`}>
        {req.config.method}
      </span>
      <span className="text-xs text-gray-700 dark:text-gray-300 truncate flex-1">{req.name}</span>
      <button
        onClick={(e) => {
          e.stopPropagation()
          if (confirm(`Delete "${req.name}"?`)) onDelete(collectionId, req.id)
        }}
        className="hidden group-hover:block text-gray-400 hover:text-red-500 text-xs flex-shrink-0"
      >
        ×
      </button>
    </div>
  )
}

export function Sidebar({
  collections,
  onCreateCollection,
  onDeleteCollection,
  onAddRequest,
  onAddFolder,
  onDeleteItem,
  onLoadRequest,
  currentConfig,
  onImportCollection,
}: Props) {
  const [newColName, setNewColName] = useState('')
  const [saveToColId, setSaveToColId] = useState<string>('')
  const [saveReqName, setSaveReqName] = useState('')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [isPro, setIsPro] = useState(() => checkLicense())
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleCreateCollection = () => {
    if (newColName.trim()) {
      onCreateCollection(newColName.trim())
      setNewColName('')
    }
  }

  const handleSaveRequest = () => {
    if (!saveToColId || !saveReqName.trim()) return
    onAddRequest(saveToColId, { name: saveReqName.trim(), config: currentConfig })
    setShowSaveModal(false)
    setSaveReqName('')
  }

  const handleExport = (col: Collection) => {
    // Pro 限制：免費版不允許匯出
    if (!isPro) {
      setShowUpgrade(true)
      return
    }
    const pm = exportPostmanCollection(col)
    downloadJson(pm, `${col.name.replace(/\s+/g, '_')}.postman_collection.json`)
  }

  const handleImportClick = () => {
    // Pro 限制：免費版不允許匯入
    if (!isPro) {
      setShowUpgrade(true)
      return
    }
    fileInputRef.current?.click()
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await readFileAsText(file)
      const json = JSON.parse(text)
      const col = importPostmanCollection(json)
      onImportCollection(col)
    } catch (err) {
      alert(`Import failed: ${(err as Error).message}`)
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-gray-800 dark:text-gray-200">Collections</h2>
          <div className="flex gap-1">
            <button
              onClick={() => setShowSaveModal(true)}
              disabled={collections.length === 0}
              title="Save current request"
              className="px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Save
            </button>
            <button
              onClick={handleImportClick}
              title={isPro ? 'Import Postman Collection' : 'Pro feature — upgrade to import'}
              className={`px-2 py-1 text-xs rounded ${
                isPro
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-pointer'
              }`}
            >
              {isPro ? 'Import' : '🔒 Import'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />
          </div>
        </div>

        {/* Create collection */}
        <div className="flex gap-1">
          <input
            type="text"
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateCollection()}
            placeholder="New collection..."
            className="flex-1 min-w-0 px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={handleCreateCollection}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            +
          </button>
        </div>
      </div>

      {/* Collections tree */}
      <div className="flex-1 overflow-y-auto py-1">
        {collections.length === 0 && (
          <p className="px-4 py-3 text-xs text-gray-400 italic">No collections yet. Create one above.</p>
        )}
        {collections.map((col) => (
          <CollectionTree
            key={col.id}
            collection={col}
            onDelete={onDeleteCollection}
            onDeleteItem={onDeleteItem}
            onLoadRequest={onLoadRequest}
            onAddFolder={onAddFolder}
            onExport={handleExport}
          />
        ))}
      </div>

      {/* Upgrade modal (Pro gate for Import/Export) */}
      <UpgradeModal
        isOpen={showUpgrade}
        onClose={() => setShowUpgrade(false)}
        onSuccess={() => {
          setIsPro(true)
          setShowUpgrade(false)
        }}
      />

      {/* Save request modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-5 w-80 shadow-xl">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-4">Save Request</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Request Name</label>
                <input
                  autoFocus
                  type="text"
                  value={saveReqName}
                  onChange={(e) => setSaveReqName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveRequest()}
                  placeholder="My Request"
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 mb-1 block">Collection</label>
                <select
                  value={saveToColId}
                  onChange={(e) => setSaveToColId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="">Select collection...</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRequest}
                  disabled={!saveToColId || !saveReqName.trim()}
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

interface CollectionTreeProps {
  collection: Collection
  onDelete: (id: string) => void
  onDeleteItem: (collectionId: string, itemId: string) => void
  onLoadRequest: (config: RequestConfig) => void
  onAddFolder: (collectionId: string, name: string) => void
  onExport: (col: Collection) => void
}

function CollectionTree({
  collection,
  onDelete,
  onDeleteItem,
  onLoadRequest,
  onAddFolder,
  onExport,
}: CollectionTreeProps) {
  const [open, setOpen] = useState(true)
  const [addingFolder, setAddingFolder] = useState(false)
  const [folderName, setFolderName] = useState('')

  const handleAddFolder = () => {
    if (folderName.trim()) {
      onAddFolder(collection.id, folderName.trim())
      setFolderName('')
      setAddingFolder(false)
    }
  }

  return (
    <div className="mb-1">
      <div
        className="group flex items-center gap-1 px-2 py-1.5 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 rounded mx-1"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="text-gray-400 text-xs w-3">{open ? '▾' : '▸'}</span>
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 truncate flex-1">
          {collection.name}
        </span>
        <div className="hidden group-hover:flex items-center gap-0.5">
          <button
            title="Add folder"
            onClick={(e) => {
              e.stopPropagation()
              setAddingFolder(true)
              setOpen(true)
            }}
            className="px-1 text-gray-400 hover:text-blue-500 text-xs"
          >
            📁+
          </button>
          <button
            title="Export"
            onClick={(e) => {
              e.stopPropagation()
              onExport(collection)
            }}
            className="px-1 text-gray-400 hover:text-green-500 text-xs"
          >
            ↓
          </button>
          <button
            title="Delete collection"
            onClick={(e) => {
              e.stopPropagation()
              if (confirm(`Delete collection "${collection.name}"?`)) onDelete(collection.id)
            }}
            className="px-1 text-gray-400 hover:text-red-500 text-xs"
          >
            ×
          </button>
        </div>
      </div>

      {open && (
        <div>
          {addingFolder && (
            <div className="flex gap-1 px-3 py-1" style={{ paddingLeft: '20px' }}>
              <input
                autoFocus
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFolder()
                  if (e.key === 'Escape') setAddingFolder(false)
                }}
                onBlur={() => {
                  if (!folderName.trim()) setAddingFolder(false)
                }}
                placeholder="Folder name"
                className="flex-1 min-w-0 px-2 py-0.5 text-xs border border-blue-400 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none"
              />
            </div>
          )}
          {collection.items.map((item) => (
            <TreeItem
              key={item.id}
              item={item}
              collectionId={collection.id}
              onDelete={onDeleteItem}
              onLoad={onLoadRequest}
              depth={1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
