import { useState, useEffect, useCallback } from 'react'
import type { Collection, CollectionRequest, CollectionFolder } from '../lib/types'
import { nanoid } from '../lib/utils'

const STORAGE_KEY = 'swiftapi_collections'

function loadCollections(): Collection[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Collection[]) : []
  } catch {
    return []
  }
}

function saveCollections(collections: Collection[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collections))
}

export function useCollection() {
  const [collections, setCollections] = useState<Collection[]>(loadCollections)

  // 每次更新都持久化
  useEffect(() => {
    saveCollections(collections)
  }, [collections])

  // 建立新 Collection
  const createCollection = useCallback((name: string): Collection => {
    const col: Collection = { id: nanoid(), name, items: [] }
    setCollections((prev) => [...prev, col])
    return col
  }, [])

  // 刪除 Collection
  const deleteCollection = useCallback((id: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== id))
  }, [])

  // 重新命名 Collection
  const renameCollection = useCallback((id: string, name: string) => {
    setCollections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name } : c))
    )
  }, [])

  // 新增請求到 Collection 根層
  const addRequest = useCallback(
    (collectionId: string, request: Omit<CollectionRequest, 'id'>): CollectionRequest => {
      const newReq: CollectionRequest = { ...request, id: nanoid() }
      setCollections((prev) =>
        prev.map((c) =>
          c.id === collectionId
            ? { ...c, items: [...c.items, newReq] }
            : c
        )
      )
      return newReq
    },
    []
  )

  // 新增資料夾到 Collection 根層
  const addFolder = useCallback(
    (collectionId: string, name: string): CollectionFolder => {
      const folder: CollectionFolder = { id: nanoid(), name, items: [] }
      setCollections((prev) =>
        prev.map((c) =>
          c.id === collectionId
            ? { ...c, items: [...c.items, folder] }
            : c
        )
      )
      return folder
    },
    []
  )

  // 刪除項目（支援巢狀）
  const deleteItem = useCallback((collectionId: string, itemId: string) => {
    function removeFromItems(
      items: (CollectionFolder | CollectionRequest)[]
    ): (CollectionFolder | CollectionRequest)[] {
      return items
        .filter((item) => item.id !== itemId)
        .map((item) => {
          if ('items' in item) {
            return { ...item, items: removeFromItems(item.items) }
          }
          return item
        })
    }

    setCollections((prev) =>
      prev.map((c) =>
        c.id === collectionId ? { ...c, items: removeFromItems(c.items) } : c
      )
    )
  }, [])

  // 匯入 Collection
  const importCollection = useCallback((collection: Collection) => {
    setCollections((prev) => [...prev, collection])
  }, [])

  return {
    collections,
    createCollection,
    deleteCollection,
    renameCollection,
    addRequest,
    addFolder,
    deleteItem,
    importCollection,
  }
}
