import type { HistoryEntry, RequestConfig } from '../lib/types'

interface Props {
  history: HistoryEntry[]
  onLoad: (config: RequestConfig) => void
  onClear: () => void
}

function formatTime(timestamp: number): string {
  const d = new Date(timestamp)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'text-green-600 dark:text-green-400',
  POST: 'text-yellow-600 dark:text-yellow-400',
  PUT: 'text-blue-600 dark:text-blue-400',
  PATCH: 'text-purple-600 dark:text-purple-400',
  DELETE: 'text-red-600 dark:text-red-400',
  HEAD: 'text-gray-600 dark:text-gray-400',
  OPTIONS: 'text-pink-600 dark:text-pink-400',
}

function statusDot(status: number): string {
  if (status >= 200 && status < 300) return 'bg-green-400'
  if (status >= 300 && status < 400) return 'bg-blue-400'
  if (status >= 400 && status < 500) return 'bg-yellow-400'
  if (status >= 500) return 'bg-red-400'
  return 'bg-gray-400'
}

export function HistoryPanel({ history, onLoad, onClear }: Props) {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="font-semibold text-gray-800 dark:text-gray-200">History</h2>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (confirm('Clear all history?')) onClear()
            }}
            className="text-xs text-red-500 hover:text-red-600"
          >
            Clear All
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <p className="p-4 text-sm text-gray-400 italic">No history yet</p>
        ) : (
          history.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onLoad(entry.request)}
              className="w-full text-left px-4 py-3 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group"
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`text-xs font-bold w-14 flex-shrink-0 ${
                    METHOD_COLORS[entry.request.method] || 'text-gray-500'
                  }`}
                >
                  {entry.request.method}
                </span>
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot(
                    entry.response.status
                  )}`}
                />
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {entry.response.status}
                </span>
                <span className="text-xs text-gray-400 ml-auto flex-shrink-0">
                  {formatTime(entry.timestamp)}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate font-mono">
                {entry.request.url || '(no url)'}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
