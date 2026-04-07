import type { RequestConfig, ResponseData } from './types'

const MAX_BODY_SIZE = 1024 * 1024 // 1MB

/**
 * 替換字串中的環境變數 {{variable_name}}
 */
export function replaceEnvVars(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return vars[key] !== undefined ? vars[key] : match
  })
}

/**
 * 將 KeyValuePair 陣列轉為 Record，方便查找
 */
function buildEnvRecord(vars: Array<{ key: string; value: string }>): Record<string, string> {
  const record: Record<string, string> = {}
  for (const v of vars) {
    if (v.key) record[v.key] = v.value
  }
  return record
}

/**
 * 執行 HTTP 請求，回傳 ResponseData
 */
export async function executeRequest(
  config: RequestConfig,
  envVars: Array<{ key: string; value: string }>
): Promise<ResponseData> {
  const env = buildEnvRecord(envVars)

  // 解析 URL + Query Params
  let rawUrl = replaceEnvVars(config.url.trim(), env)
  if (!rawUrl) throw new Error('URL is required')

  // 加上 protocol 若缺少
  if (!/^https?:\/\//i.test(rawUrl)) {
    rawUrl = 'https://' + rawUrl
  }

  const urlObj = new URL(rawUrl)

  // 附加啟用的 query params
  for (const p of config.queryParams) {
    if (p.enabled && p.key) {
      urlObj.searchParams.append(
        replaceEnvVars(p.key, env),
        replaceEnvVars(p.value, env)
      )
    }
  }

  // 建立 Headers
  const headers = new Headers()
  for (const h of config.headers) {
    if (h.enabled && h.key) {
      headers.set(
        replaceEnvVars(h.key, env),
        replaceEnvVars(h.value, env)
      )
    }
  }

  // 建立 body
  let body: BodyInit | null = null

  if (config.method !== 'GET' && config.method !== 'HEAD') {
    switch (config.bodyMode) {
      case 'raw-json':
        if (config.bodyRaw.trim()) {
          body = replaceEnvVars(config.bodyRaw, env)
          if (!headers.has('Content-Type')) {
            headers.set('Content-Type', 'application/json')
          }
        }
        break

      case 'x-www-form-urlencoded': {
        const params = new URLSearchParams()
        for (const p of config.bodyUrlEncoded) {
          if (p.enabled && p.key) {
            params.append(replaceEnvVars(p.key, env), replaceEnvVars(p.value, env))
          }
        }
        body = params
        if (!headers.has('Content-Type')) {
          headers.set('Content-Type', 'application/x-www-form-urlencoded')
        }
        break
      }

      case 'form-data': {
        const formData = new FormData()
        for (const p of config.bodyFormData) {
          if (p.enabled && p.key) {
            formData.append(replaceEnvVars(p.key, env), replaceEnvVars(p.value, env))
          }
        }
        body = formData
        // FormData 會自動設定 Content-Type with boundary，不需要手動設定
        break
      }

      case 'none':
      default:
        break
    }
  }

  // 建立 AbortController 實現超時
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), config.timeout || 30000)

  const startTime = performance.now()

  try {
    const response = await fetch(urlObj.toString(), {
      method: config.method,
      headers,
      body,
      signal: controller.signal,
    })

    const endTime = performance.now()
    const elapsed = Math.round(endTime - startTime)

    // 讀取回應 headers
    const responseHeaders: Record<string, string> = {}
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value
    })

    // 讀取回應 body
    const buffer = await response.arrayBuffer()
    const size = buffer.byteLength
    const truncated = size > MAX_BODY_SIZE

    const textDecoder = new TextDecoder()
    const bodyText = textDecoder.decode(
      truncated ? buffer.slice(0, MAX_BODY_SIZE) : buffer
    )

    return {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: bodyText,
      bodyTruncated: truncated,
      time: elapsed,
      size,
    }
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error(`Request timed out after ${config.timeout || 30000}ms`)
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
}
