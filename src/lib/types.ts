// 核心型別定義

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export type BodyMode = 'none' | 'raw-json' | 'form-data' | 'x-www-form-urlencoded'

export interface KeyValuePair {
  id: string
  key: string
  value: string
  enabled: boolean
}

export interface RequestConfig {
  method: HttpMethod
  url: string
  headers: KeyValuePair[]
  queryParams: KeyValuePair[]
  bodyMode: BodyMode
  bodyRaw: string
  bodyFormData: KeyValuePair[]
  bodyUrlEncoded: KeyValuePair[]
  timeout: number // ms
}

export interface ResponseData {
  status: number
  statusText: string
  headers: Record<string, string>
  body: string
  bodyTruncated: boolean
  time: number // ms
  size: number // bytes
}

// Collection 相關型別
export interface CollectionRequest {
  id: string
  name: string
  config: RequestConfig
}

export interface CollectionFolder {
  id: string
  name: string
  items: (CollectionFolder | CollectionRequest)[]
}

export interface Collection {
  id: string
  name: string
  items: (CollectionFolder | CollectionRequest)[]
}

// 環境變數型別
export interface EnvVariable {
  id: string
  key: string
  value: string
}

export interface Environment {
  id: string
  name: string
  variables: EnvVariable[]
}

// 歷史記錄型別
export interface HistoryEntry {
  id: string
  timestamp: number
  request: RequestConfig
  response: ResponseData
}

// Postman v2.1 型別（匯入/匯出用）
export interface PostmanCollection {
  info: {
    name: string
    schema: string
    _postman_id?: string
  }
  item: PostmanItem[]
}

export interface PostmanItem {
  id?: string
  name: string
  item?: PostmanItem[] // folder
  request?: PostmanRequest
}

export interface PostmanRequest {
  method: string
  header: PostmanHeader[]
  url: PostmanUrl | string
  body?: PostmanBody
}

export interface PostmanHeader {
  key: string
  value: string
  disabled?: boolean
}

export interface PostmanUrl {
  raw: string
  host?: string[]
  path?: string[]
  query?: PostmanQueryParam[]
}

export interface PostmanQueryParam {
  key: string
  value: string
  disabled?: boolean
}

export interface PostmanBody {
  mode: string
  raw?: string
  urlencoded?: PostmanHeader[]
  formdata?: PostmanHeader[]
}
