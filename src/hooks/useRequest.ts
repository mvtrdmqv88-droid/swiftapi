import { useState, useCallback } from 'react'
import type { RequestConfig, ResponseData } from '../lib/types'
import { executeRequest } from '../lib/http-client'
import { nanoid } from '../lib/utils'

interface RequestState {
  loading: boolean
  response: ResponseData | null
  error: string | null
}

export function useRequest(
  config: RequestConfig,
  envVars: Array<{ key: string; value: string }>,
  onComplete?: (config: RequestConfig, response: ResponseData) => void
) {
  const [state, setState] = useState<RequestState>({
    loading: false,
    response: null,
    error: null,
  })

  const send = useCallback(async () => {
    setState({ loading: true, response: null, error: null })
    try {
      const response = await executeRequest(config, envVars)
      setState({ loading: false, response, error: null })
      onComplete?.(config, response)
    } catch (err) {
      setState({
        loading: false,
        response: null,
        error: (err as Error).message,
      })
    }
  }, [config, envVars, onComplete])

  return { ...state, send }
}

// 預設請求設定
export function defaultRequestConfig(): RequestConfig {
  return {
    method: 'GET',
    url: '',
    headers: [{ id: nanoid(), key: '', value: '', enabled: true }],
    queryParams: [{ id: nanoid(), key: '', value: '', enabled: true }],
    bodyMode: 'none',
    bodyRaw: '{\n  \n}',
    bodyFormData: [{ id: nanoid(), key: '', value: '', enabled: true }],
    bodyUrlEncoded: [{ id: nanoid(), key: '', value: '', enabled: true }],
    timeout: 30000,
  }
}
