import { useState, useEffect, useRef } from 'react'
import type { ResponseData } from '../lib/types'
import { formatBytes, prettyJson, isJson } from '../lib/utils'
import Prism from 'prismjs'
import 'prismjs/components/prism-json'

interface Props {
  response: ResponseData | null
  error: string | null
  loading: boolean
}

function statusColor(status: number): string {
  if (status >= 200 && status < 300) return 'text-green-600 dark:text-green-400'
  if (status >= 300 && status < 400) return 'text-blue-600 dark:text-blue-400'
  if (status >= 400 && status < 500) return 'text-yellow-600 dark:text-yellow-400'
  if (status >= 500) return 'text-red-600 dark:text-red-400'
  return 'text-gray-600 dark:text-gray-400'
}

type TabId = 'body' | 'headers'

export function ResponseViewer({ response, error, loading }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('body')
  const [copied, setCopied] = useState(false)
  const codeRef = useRef<HTMLElement>(null)

  const bodyContent = response
    ? isJson(response.body)
      ? prettyJson(response.body)
      : response.body
    : ''

  // Prism.js 高亮
  useEffect(() => {
    if (codeRef.current && response) {
      Prism.highlightElement(codeRef.current)
    }
  }, [response, bodyContent])

  const handleCopy = async () => {
    if (!response) return
    // 複製已格式化的 bodyContent，而非原始未格式化的 response.body
    await navigator.clipboard.writeText(bodyContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500">
        <div className="flex items-center gap-3">
          <span className="animate-spin inline-block w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full" />
          <span className="text-sm">Waiting for response...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
        <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">Request Failed</p>
        <p className="text-sm text-red-600 dark:text-red-300 font-mono">{error}</p>
        <p className="text-xs text-red-500 dark:text-red-400 mt-2">
          Note: CORS restrictions may block browser-side requests to APIs without proper CORS headers.
        </p>
      </div>
    )
  }

  if (!response) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400 dark:text-gray-500 gap-2">
        <svg className="w-12 h-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
        <p className="text-sm">Send a request to see the response</p>
        <p className="text-xs opacity-60">Ctrl/Cmd + Enter to send</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Status bar */}
      <div className="flex items-center gap-4 text-sm">
        <span className={`font-bold text-base ${statusColor(response.status)}`}>
          {response.status} {response.statusText}
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          Time: <span className="font-medium text-gray-700 dark:text-gray-300">{response.time}ms</span>
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          Size: <span className="font-medium text-gray-700 dark:text-gray-300">{formatBytes(response.size)}</span>
        </span>
        {response.bodyTruncated && (
          <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs rounded-full">
            Truncated at 1MB
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex">
          {(['body', 'headers'] as TabId[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 capitalize transition-colors ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        {activeTab === 'body' && (
          <button
            onClick={handleCopy}
            className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 px-2 py-1 rounded transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>

      {/* Tab content */}
      {activeTab === 'body' && (
        <div className="relative">
          <pre className="overflow-auto max-h-96 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-4 text-xs">
            <code
              ref={codeRef}
              className={isJson(response.body) ? 'language-json' : 'language-plaintext'}
            >
              {bodyContent}
            </code>
          </pre>
        </div>
      )}

      {activeTab === 'headers' && (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
          {Object.entries(response.headers).map(([key, value]) => (
            <div key={key} className="flex gap-4 px-4 py-2 text-xs hover:bg-gray-50 dark:hover:bg-gray-800">
              <span className="font-medium text-gray-500 dark:text-gray-400 w-40 flex-shrink-0 truncate">{key}</span>
              <span className="text-gray-800 dark:text-gray-200 font-mono break-all">{value}</span>
            </div>
          ))}
          {Object.keys(response.headers).length === 0 && (
            <p className="px-4 py-3 text-sm text-gray-400">No response headers</p>
          )}
        </div>
      )}
    </div>
  )
}
