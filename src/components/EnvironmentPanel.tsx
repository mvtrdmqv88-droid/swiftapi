import { useState } from 'react'
import type { Environment, EnvVariable } from '../lib/types'
import { checkLicense } from '../lib/license'
import { UpgradeModal } from './UpgradeModal'

interface Props {
  environments: Environment[]
  activeEnvId: string | null
  onSelectEnv: (id: string) => void
  onCreateEnv: (name: string) => void
  onDeleteEnv: (id: string) => void
  onRenameEnv: (id: string, name: string) => void
  onUpdateVar: (envId: string, v: EnvVariable) => void
  onAddVar: (envId: string) => void
  onDeleteVar: (envId: string, varId: string) => void
}

export function EnvironmentPanel({
  environments,
  activeEnvId,
  onSelectEnv,
  onCreateEnv,
  onDeleteEnv,
  onRenameEnv,
  onUpdateVar,
  onAddVar,
  onDeleteVar,
}: Props) {
  const [newEnvName, setNewEnvName] = useState('')
  // isPro 在元件掛載時讀取一次；付款成功後透過 onSuccess 重新整理
  const [isPro, setIsPro] = useState(() => checkLicense())
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [editingEnvId, setEditingEnvId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const selectedEnv = environments.find((e) => e.id === activeEnvId) ?? null

  const handleCreate = () => {
    if (newEnvName.trim()) {
      onCreateEnv(newEnvName.trim())
      setNewEnvName('')
    }
  }

  const handleRenameSubmit = (id: string) => {
    if (editingName.trim()) {
      onRenameEnv(id, editingName.trim())
    }
    setEditingEnvId(null)
  }

  // 免費版：顯示整個面板的鎖定遮罩
  if (!isPro) {
    return (
      <>
        <div className="flex flex-col h-full overflow-hidden relative">
          {/* 鎖定遮罩 */}
          <div className="absolute inset-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-3 p-4">
            <span className="text-3xl">🔒</span>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 text-center">
              Environment Variables
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              Define reusable variables (e.g. <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">{'{{BASE_URL}}'}</code>) and switch between environments instantly.
            </p>
            <button
              onClick={() => setShowUpgrade(true)}
              className="mt-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow"
            >
              Upgrade to Pro — $9.99/mo
            </button>
          </div>
          {/* 背景預覽（模糊後的假內容，純裝飾） */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 select-none pointer-events-none opacity-30">
            <h2 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Environments</h2>
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-full" />
          </div>
          <div className="flex-1 select-none pointer-events-none opacity-30 p-4 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
            ))}
          </div>
        </div>

        <UpgradeModal
          isOpen={showUpgrade}
          onClose={() => setShowUpgrade(false)}
          onSuccess={() => {
            setIsPro(true)
            setShowUpgrade(false)
          }}
        />
      </>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">Environments</h2>
        {/* Create new env */}
        <div className="flex gap-1">
          <input
            type="text"
            value={newEnvName}
            onChange={(e) => setNewEnvName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="New environment..."
            className="flex-1 px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={handleCreate}
            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Add
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Env list */}
        <div className="w-40 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          {environments.map((env) => (
            <div
              key={env.id}
              onClick={() => onSelectEnv(env.id)}
              className={`group flex items-center px-3 py-2 cursor-pointer text-sm ${
                activeEnvId === env.id
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {editingEnvId === env.id ? (
                <input
                  autoFocus
                  type="text"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onBlur={() => handleRenameSubmit(env.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameSubmit(env.id)
                    if (e.key === 'Escape') setEditingEnvId(null)
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 min-w-0 px-1 py-0 text-xs border border-blue-400 rounded bg-white dark:bg-gray-800 outline-none"
                />
              ) : (
                <>
                  <span className="flex-1 truncate text-xs">{env.name}</span>
                  <div className="hidden group-hover:flex gap-0.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditingEnvId(env.id)
                        setEditingName(env.name)
                      }}
                      className="p-0.5 hover:text-blue-500 text-gray-400"
                      title="Rename"
                    >
                      ✎
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        if (confirm(`Delete environment "${env.name}"?`)) onDeleteEnv(env.id)
                      }}
                      className="p-0.5 hover:text-red-500 text-gray-400"
                      title="Delete"
                    >
                      ×
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Variables editor */}
        <div className="flex-1 overflow-y-auto p-4">
          {selectedEnv ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Variables — {selectedEnv.name}
                </span>
                <button
                  onClick={() => onAddVar(selectedEnv.id)}
                  className="text-xs text-blue-500 hover:text-blue-600"
                >
                  + Add
                </button>
              </div>
              {selectedEnv.variables.length === 0 && (
                <p className="text-xs text-gray-400 italic">No variables yet</p>
              )}
              {selectedEnv.variables.map((v) => (
                <div key={v.id} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={v.key}
                    placeholder="VARIABLE_NAME"
                    onChange={(e) => onUpdateVar(selectedEnv.id, { ...v, key: e.target.value })}
                    className="flex-1 min-w-0 px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={v.value}
                    placeholder="value"
                    onChange={(e) => onUpdateVar(selectedEnv.id, { ...v, value: e.target.value })}
                    className="flex-1 min-w-0 px-2 py-1 text-xs border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => onDeleteVar(selectedEnv.id, v.id)}
                    className="w-5 h-5 flex items-center justify-center text-gray-400 hover:text-red-500 flex-shrink-0"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">Select an environment</p>
          )}
        </div>
      </div>
    </div>
  )
}
