import type { KeyValuePair } from '../lib/types'
import { nanoid } from '../lib/utils'

interface Props {
  pairs: KeyValuePair[]
  onChange: (pairs: KeyValuePair[]) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
}

export function KeyValueEditor({
  pairs,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: Props) {
  const update = (id: string, field: keyof KeyValuePair, value: string | boolean) => {
    onChange(pairs.map((p) => (p.id === id ? { ...p, [field]: value } : p)))
  }

  const addRow = () => {
    onChange([...pairs, { id: nanoid(), key: '', value: '', enabled: true }])
  }

  const remove = (id: string) => {
    const filtered = pairs.filter((p) => p.id !== id)
    // 保持最少一行空行
    if (filtered.length === 0) {
      onChange([{ id: nanoid(), key: '', value: '', enabled: true }])
    } else {
      onChange(filtered)
    }
  }

  return (
    <div className="space-y-1">
      {pairs.map((pair) => (
        <div key={pair.id} className="flex items-center gap-1">
          <input
            type="checkbox"
            checked={pair.enabled}
            onChange={(e) => update(pair.id, 'enabled', e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-500 flex-shrink-0"
          />
          <input
            type="text"
            value={pair.key}
            placeholder={keyPlaceholder}
            onChange={(e) => update(pair.id, 'key', e.target.value)}
            className="flex-1 min-w-0 px-2 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <input
            type="text"
            value={pair.value}
            placeholder={valuePlaceholder}
            onChange={(e) => update(pair.id, 'value', e.target.value)}
            className="flex-1 min-w-0 px-2 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={() => remove(pair.id)}
            className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
            title="Remove"
          >
            ×
          </button>
        </div>
      ))}
      <button
        onClick={addRow}
        className="text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 mt-1"
      >
        + Add Row
      </button>
    </div>
  )
}
