import { useState, useCallback } from 'react'
import { Sidebar } from './components/Sidebar'
import { RequestBuilder } from './components/RequestBuilder'
import { ResponseViewer } from './components/ResponseViewer'
import { EnvironmentPanel } from './components/EnvironmentPanel'
import { HistoryPanel } from './components/HistoryPanel'
import { useRequest, defaultRequestConfig } from './hooks/useRequest'
import { useCollection } from './hooks/useCollection'
import { useEnvironment } from './hooks/useEnvironment'
import { useHistory } from './hooks/useHistory'
import type { RequestConfig, ResponseData } from './lib/types'

type PanelMode = 'collection' | 'environment' | 'history'

export default function App() {
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return (
        localStorage.getItem('swiftapi_theme') === 'dark' ||
        window.matchMedia('(prefers-color-scheme: dark)').matches
      )
    }
    return false
  })

  const [config, setConfig] = useState<RequestConfig>(defaultRequestConfig)
  const [panelMode, setPanelMode] = useState<PanelMode>('collection')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const {
    collections,
    createCollection,
    deleteCollection,
    addRequest,
    addFolder,
    deleteItem,
    importCollection,
  } = useCollection()

  const {
    environments,
    activeEnvId,
    activeEnvironment,
    activeVars,
    setActiveEnvId,
    createEnvironment,
    deleteEnvironment,
    renameEnvironment,
    updateVariable,
    addVariable,
    deleteVariable,
  } = useEnvironment()

  const { history, addEntry, clearHistory } = useHistory()

  const handleRequestComplete = useCallback(
    (req: RequestConfig, res: ResponseData) => {
      addEntry(req, res)
    },
    [addEntry]
  )

  const { loading, response, error, send } = useRequest(config, activeVars, handleRequestComplete)

  const toggleDark = () => {
    setDark((d) => {
      const next = !d
      localStorage.setItem('swiftapi_theme', next ? 'dark' : 'light')
      return next
    })
  }

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        {/* Top Nav */}
        <header className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            onClick={() => setSidebarOpen((s) => !s)}
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Toggle sidebar"
          >
            ☰
          </button>
          <div className="flex items-center gap-2">
            <span className="font-bold text-blue-600 dark:text-blue-400 text-lg tracking-tight">
              SwiftAPI
            </span>
            <span className="text-xs text-gray-400">Zero-Login HTTP Client</span>
          </div>

          <div className="flex-1" />

          {/* Environment selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 dark:text-gray-400">ENV:</span>
            <select
              value={activeEnvId ?? ''}
              onChange={(e) => setActiveEnvId(e.target.value || null)}
              className="text-xs px-2 py-1 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {environments.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.name}
                </option>
              ))}
            </select>
            {activeEnvironment && (
              <span className="hidden sm:inline px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full">
                {activeEnvironment.variables.length} vars
              </span>
            )}
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleDark}
            className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 text-sm"
            title="Toggle theme"
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          {sidebarOpen && (
            <aside className="flex-shrink-0 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
              {/* Panel tabs */}
              <div className="flex border-b border-gray-200 dark:border-gray-700">
                {(
                  [
                    { id: 'collection', icon: '📦', label: 'Collections' },
                    { id: 'environment', icon: '🌐', label: 'Environments' },
                    { id: 'history', icon: '🕐', label: 'History' },
                  ] as { id: PanelMode; icon: string; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setPanelMode(tab.id)}
                    title={tab.label}
                    className={`flex-1 py-2 text-xs font-medium transition-colors border-b-2 ${
                      panelMode === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {tab.icon}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-hidden">
                {panelMode === 'collection' && (
                  <Sidebar
                    collections={collections}
                    onCreateCollection={createCollection}
                    onDeleteCollection={deleteCollection}
                    onAddRequest={addRequest}
                    onAddFolder={addFolder}
                    onDeleteItem={deleteItem}
                    onLoadRequest={setConfig}
                    currentConfig={config}
                    onImportCollection={importCollection}
                  />
                )}
                {panelMode === 'environment' && (
                  <EnvironmentPanel
                    environments={environments}
                    activeEnvId={activeEnvId}
                    onSelectEnv={setActiveEnvId}
                    onCreateEnv={createEnvironment}
                    onDeleteEnv={deleteEnvironment}
                    onRenameEnv={renameEnvironment}
                    onUpdateVar={updateVariable}
                    onAddVar={addVariable}
                    onDeleteVar={deleteVariable}
                  />
                )}
                {panelMode === 'history' && (
                  <HistoryPanel
                    history={history}
                    onLoad={setConfig}
                    onClear={clearHistory}
                  />
                )}
              </div>
            </aside>
          )}

          {/* Main content */}
          <main className="flex-1 overflow-y-auto flex flex-col min-w-0">
            <div className="flex-1 p-4 space-y-4 max-w-5xl w-full mx-auto">
              {/* Request Builder */}
              <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                <RequestBuilder
                  config={config}
                  onChange={setConfig}
                  onSend={send}
                  loading={loading}
                />
              </section>

              {/* Response Viewer */}
              <section className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Response</h2>
                </div>
                <ResponseViewer
                  response={response}
                  error={error}
                  loading={loading}
                />
              </section>

              {/* Footer notice */}
              <p className="text-xs text-center text-gray-400 dark:text-gray-600 pb-4">
                All data stored locally. Never sent to any server.
                CORS restrictions apply to browser-based requests.
              </p>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
