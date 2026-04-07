import { useState, useEffect, useCallback } from 'react'
import { get, set } from 'idb-keyval'
import type { HistoryEntry, RequestConfig, ResponseData } from '../lib/types'
import { nanoid } from '../lib/utils'

const HISTORY_KEY = 'swiftapi_history'
const MAX_HISTORY = 50

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // 從 IndexedDB 載入
  useEffect(() => {
    get(HISTORY_KEY).then((data) => {
      if (Array.isArray(data)) setHistory(data as HistoryEntry[])
    })
  }, [])

  // 持久化到 IndexedDB
  const persist = useCallback(async (entries: HistoryEntry[]) => {
    await set(HISTORY_KEY, entries)
  }, [])

  const addEntry = useCallback(
    async (request: RequestConfig, response: ResponseData) => {
      const entry: HistoryEntry = {
        id: nanoid(),
        timestamp: Date.now(),
        request,
        response,
      }
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, MAX_HISTORY)
        persist(next)
        return next
      })
    },
    [persist]
  )

  const clearHistory = useCallback(async () => {
    setHistory([])
    await set(HISTORY_KEY, [])
  }, [])

  return { history, addEntry, clearHistory }
}
