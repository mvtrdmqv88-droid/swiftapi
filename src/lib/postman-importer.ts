import type {
  Collection,
  CollectionFolder,
  CollectionRequest,
  KeyValuePair,
  PostmanCollection,
  PostmanItem,
  RequestConfig,
} from './types'
import { nanoid } from './utils'

/**
 * 解析 Postman v2.1 Collection JSON，轉為內部 Collection 格式
 */
export function importPostmanCollection(json: unknown): Collection {
  const pm = json as PostmanCollection

  if (!pm?.info?.schema?.includes('v2.1')) {
    throw new Error('Only Postman Collection v2.1 format is supported')
  }

  return {
    id: nanoid(),
    name: pm.info.name || 'Imported Collection',
    items: parseItems(pm.item || []),
  }
}

function parseItems(
  items: PostmanItem[]
): (CollectionFolder | CollectionRequest)[] {
  return items.map((item) => {
    if (item.item) {
      // folder
      const folder: CollectionFolder = {
        id: item.id || nanoid(),
        name: item.name,
        items: parseItems(item.item),
      }
      return folder
    } else {
      // request
      const req = item.request
      const config: RequestConfig = {
        method: (req?.method?.toUpperCase() || 'GET') as RequestConfig['method'],
        url: parseUrl(req?.url),
        headers: parseHeaders(req?.header || []),
        queryParams: parseQueryParams(req?.url),
        bodyMode: 'none',
        bodyRaw: '',
        bodyFormData: [],
        bodyUrlEncoded: [],
        timeout: 30000,
      }

      // 解析 body
      if (req?.body) {
        switch (req.body.mode) {
          case 'raw':
            config.bodyMode = 'raw-json'
            config.bodyRaw = req.body.raw || ''
            break
          case 'urlencoded':
            config.bodyMode = 'x-www-form-urlencoded'
            config.bodyUrlEncoded = (req.body.urlencoded || []).map((p) => ({
              id: nanoid(),
              key: p.key,
              value: p.value,
              enabled: !p.disabled,
            }))
            break
          case 'formdata':
            config.bodyMode = 'form-data'
            config.bodyFormData = (req.body.formdata || []).map((p) => ({
              id: nanoid(),
              key: p.key,
              value: p.value,
              enabled: !p.disabled,
            }))
            break
        }
      }

      const collReq: CollectionRequest = {
        id: item.id || nanoid(),
        name: item.name,
        config,
      }
      return collReq
    }
  })
}

function parseUrl(url: unknown): string {
  if (!url) return ''
  if (typeof url === 'string') return url
  const u = url as { raw?: string }
  return u.raw || ''
}

function parseQueryParams(url: unknown): KeyValuePair[] {
  if (!url || typeof url === 'string') return []
  const u = url as { query?: Array<{ key: string; value: string; disabled?: boolean }> }
  if (!u.query) return []
  return u.query.map((q) => ({
    id: nanoid(),
    key: q.key,
    value: q.value,
    enabled: !q.disabled,
  }))
}

function parseHeaders(
  headers: Array<{ key: string; value: string; disabled?: boolean }>
): KeyValuePair[] {
  return headers.map((h) => ({
    id: nanoid(),
    key: h.key,
    value: h.value,
    enabled: !h.disabled,
  }))
}
