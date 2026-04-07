import type { BodyMode, KeyValuePair, RequestConfig } from '../lib/types'
import { KeyValueEditor } from './KeyValueEditor'

interface Props {
  bodyMode: BodyMode
  bodyRaw: string
  bodyFormData: KeyValuePair[]
  bodyUrlEncoded: KeyValuePair[]
  onChange: (partial: Partial<RequestConfig>) => void
}

const MODES: { value: BodyMode; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'raw-json', label: 'Raw JSON' },
  { value: 'form-data', label: 'Form Data' },
  { value: 'x-www-form-urlencoded', label: 'URL Encoded' },
]

export function BodyEditor({ bodyMode, bodyRaw, bodyFormData, bodyUrlEncoded, onChange }: Props) {
  return (
    <div className="space-y-3">
      {/* Mode selector */}
      <div className="flex gap-2 flex-wrap">
        {MODES.map((m) => (
          <button
            key={m.value}
            onClick={() => onChange({ bodyMode: m.value })}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
              bodyMode === m.value
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Body content */}
      {bodyMode === 'none' && (
        <p className="text-sm text-gray-400 dark:text-gray-500 italic">No body for this request</p>
      )}

      {bodyMode === 'raw-json' && (
        <textarea
          value={bodyRaw}
          onChange={(e) => onChange({ bodyRaw: e.target.value })}
          placeholder={'{\n  "key": "value"\n}'}
          rows={10}
          className="w-full px-3 py-2 text-sm font-mono border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-y"
          spellCheck={false}
        />
      )}

      {bodyMode === 'form-data' && (
        <KeyValueEditor
          pairs={bodyFormData}
          onChange={(pairs) => onChange({ bodyFormData: pairs })}
          keyPlaceholder="Field name"
          valuePlaceholder="Field value"
        />
      )}

      {bodyMode === 'x-www-form-urlencoded' && (
        <KeyValueEditor
          pairs={bodyUrlEncoded}
          onChange={(pairs) => onChange({ bodyUrlEncoded: pairs })}
          keyPlaceholder="Parameter"
          valuePlaceholder="Value"
        />
      )}
    </div>
  )
}
