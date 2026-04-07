import type {
  Collection,
  CollectionFolder,
  CollectionRequest,
  PostmanCollection,
  PostmanItem,
} from './types'

/**
 * 將內部 Collection 匯出為 Postman v2.1 格式
 */
export function exportPostmanCollection(collection: Collection): PostmanCollection {
  return {
    info: {
      name: collection.name,
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      _postman_id: collection.id,
    },
    item: exportItems(collection.items),
  }
}

function exportItems(
  items: (CollectionFolder | CollectionRequest)[]
): PostmanItem[] {
  return items.map((item) => {
    if ('items' in item) {
      // folder
      return {
        id: item.id,
        name: item.name,
        item: exportItems(item.items),
      }
    } else {
      // request
      const req = item as CollectionRequest
      const config = req.config

      const pmItem: PostmanItem = {
        id: req.id,
        name: req.name,
        request: {
          method: config.method,
          header: config.headers
            .filter((h) => h.key)
            .map((h) => ({
              key: h.key,
              value: h.value,
              disabled: !h.enabled,
            })),
          url: {
            raw: config.url,
            query: config.queryParams
              .filter((p) => p.key)
              .map((p) => ({
                key: p.key,
                value: p.value,
                disabled: !p.enabled,
              })),
          },
        },
      }

      // body
      if (config.bodyMode !== 'none' && pmItem.request) {
        switch (config.bodyMode) {
          case 'raw-json':
            pmItem.request.body = {
              mode: 'raw',
              raw: config.bodyRaw,
            }
            break
          case 'x-www-form-urlencoded':
            pmItem.request.body = {
              mode: 'urlencoded',
              urlencoded: config.bodyUrlEncoded
                .filter((p) => p.key)
                .map((p) => ({
                  key: p.key,
                  value: p.value,
                  disabled: !p.enabled,
                })),
            }
            break
          case 'form-data':
            pmItem.request.body = {
              mode: 'formdata',
              formdata: config.bodyFormData
                .filter((p) => p.key)
                .map((p) => ({
                  key: p.key,
                  value: p.value,
                  disabled: !p.enabled,
                })),
            }
            break
        }
      }

      return pmItem
    }
  })
}
