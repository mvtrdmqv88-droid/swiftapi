import React, { useState, useCallback } from 'react'
import type { RequestConfig, HttpMethod } from '../lib/types'
import { KeyValueEditor } from './KeyValueEditor'
import { BodyEditor } from './BodyEditor'

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']

const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'text-green-600 dark:text-green-400',
  POST: 'text-yellow-600 dark:text-yellow-400',
  PUT: 'text-blue-600 dark:text-blue-400',
  PATCH: 'text-purple-600 dark:text-purple-400',
  DELETE: 'text-red-600 dark:text-red-400',
  HEAD: 'text-gray-600 dark:text-gray-400',
  OPTIONS: 'text-pink-600 dark:text-pink-400',
}

type TabId = 'params' | 'headers' | 'body'

interface Props {
  config: RequestConfig
  onChange: (config: RequestConfig) => void
  onSend: () => void
  loading: boolean
}

export function RequestBuilder({ config, onChange, onSend, loading }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('params')

  const update = useCallback(
    (partial: Partial<RequestConfig>) => {
      onChange({ ...config, ...partial })
    },
    [config, onChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        if (!loading) onSend()
      }
    },
    [loading, onSend]
  )

  const TABS: { id: TabId; label: string; badge?: number }[] = [
    {
      id: 'params',
      label: 'Params',
      badge: config.queryParams.filter((p) => p.enabled && p.key).length || undefined,
    },
    {
      id: 'headers',
      label: 'Headers',
      badge: config.headers.filter((h) => h.enabled && h.key).length || undefined,
    },
    {
      id: 'body',
      label: 'Body',
    },
  ]

  return (
    <div className="flex flex-col gap-3" onKeyDown={handleKeyDown}>
      {/* URL Bar */}
      <div className="flex gap-2 items-center">
        {/* Method selector */}
        <div className="relative flex-shrink-0">
          <select
            value={config.method}
            onChange={(e) => update({ method: e.target.value as HttpMethod })}
            className={`appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded px-3 py-2 pr-7 text-sm font-bold cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 ${METHOD_COLORS[config.method]}`}
          >
            {METHODS.map((m) => (
              <option key={m} value={m} className="font-bold">
                {m}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">▾</span>
        </div>

        {/* URL input */}
        <input
          type="text"
          value={config.url}
          onChange={(e) => update({ url: e.target.value })}
          placeholder="https://api.example.com/{{endpoint}}"
          className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
        />

        {/* Send button */}
        <button
          onClick={onSend}
          disabled={loading}
          className="flex-shrink-0 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded transition-colors"
          title="Send (Ctrl/Cmd+Enter)"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="animate-spin inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
              Sending
            </span>
          ) : (
            'Send'
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.label}
              {tab.badge !== undefined && (
                <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="min-h-[180px]">
        {activeTab === 'params' && (
          <KeyValueEditor
            pairs={config.queryParams}
            onChange={(pairs) => update({ queryParams: pairs })}
            keyPlaceholder="Parameter"
            valuePlaceholder="Value"
          />
        )}
        {activeTab === 'headers' && (
          <KeyValueEditor
            pairs={config.headers}
            onChange={(pairs) => update({ headers: pairs })}
            keyPlaceholder="Header name"
            valuePlaceholder="Header value"
          />
        )}
        {activeTab === 'body' && (
          <BodyEditor
            bodyMode={config.bodyMode}
            bodyRaw={config.bodyRaw}
            bodyFormData={config.bodyFormData}
            bodyUrlEncoded={config.bodyUrlEncoded}
            onChange={(partial) => update(partial)}
          />
        )}
      </div>
    </div>
  )
}
