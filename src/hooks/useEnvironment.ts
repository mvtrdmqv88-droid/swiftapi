import { useState, useEffect, useCallback, useRef } from 'react'
import type { Environment, EnvVariable } from '../lib/types'
import { nanoid } from '../lib/utils'

const ENVS_KEY = 'swiftapi_environments'
const ACTIVE_ENV_KEY = 'swiftapi_active_env'

function loadEnvironments(): Environment[] {
  try {
    const raw = localStorage.getItem(ENVS_KEY)
    if (raw) return JSON.parse(raw) as Environment[]
  } catch {
    // ignore
  }
  // 預設建立三個環境
  return [
    { id: nanoid(), name: 'Development', variables: [] },
    { id: nanoid(), name: 'Staging', variables: [] },
    { id: nanoid(), name: 'Production', variables: [] },
  ]
}

function loadActiveEnvId(envs: Environment[]): string | null {
  const saved = localStorage.getItem(ACTIVE_ENV_KEY)
  if (saved && envs.find((e) => e.id === saved)) return saved
  return envs[0]?.id ?? null
}

export function useEnvironment() {
  // 使用 useRef 確保初始化只執行一次，避免兩次 loadEnvironments() 產生不同 nanoid ID
  const initRef = useRef<{ envs: Environment[]; activeId: string | null } | null>(null)
  if (!initRef.current) {
    const envs = loadEnvironments()
    initRef.current = { envs, activeId: loadActiveEnvId(envs) }
  }

  const [environments, setEnvironments] = useState<Environment[]>(initRef.current.envs)
  const [activeEnvId, setActiveEnvId] = useState<string | null>(initRef.current.activeId)

  useEffect(() => {
    localStorage.setItem(ENVS_KEY, JSON.stringify(environments))
  }, [environments])

  useEffect(() => {
    if (activeEnvId) localStorage.setItem(ACTIVE_ENV_KEY, activeEnvId)
  }, [activeEnvId])

  const activeEnvironment = environments.find((e) => e.id === activeEnvId) ?? null

  // 取得當前環境的 variables（供 http-client 使用）
  const activeVars: EnvVariable[] = activeEnvironment?.variables ?? []

  const createEnvironment = useCallback((name: string): Environment => {
    const env: Environment = { id: nanoid(), name, variables: [] }
    setEnvironments((prev) => [...prev, env])
    return env
  }, [])

  const deleteEnvironment = useCallback((id: string) => {
    setEnvironments((prev) => {
      const remaining = prev.filter((e) => e.id !== id)
      // 在 updater 內同步更新 activeEnvId，避免 stale closure 問題
      setActiveEnvId((currentId) => {
        if (currentId === id) return remaining[0]?.id ?? null
        return currentId
      })
      return remaining
    })
  }, [])

  const updateVariable = useCallback(
    (envId: string, variable: EnvVariable) => {
      setEnvironments((prev) =>
        prev.map((e) => {
          if (e.id !== envId) return e
          const idx = e.variables.findIndex((v) => v.id === variable.id)
          if (idx === -1) return { ...e, variables: [...e.variables, variable] }
          const vars = [...e.variables]
          vars[idx] = variable
          return { ...e, variables: vars }
        })
      )
    },
    []
  )

  const addVariable = useCallback((envId: string): EnvVariable => {
    const v: EnvVariable = { id: nanoid(), key: '', value: '' }
    setEnvironments((prev) =>
      prev.map((e) =>
        e.id === envId ? { ...e, variables: [...e.variables, v] } : e
      )
    )
    return v
  }, [])

  const deleteVariable = useCallback((envId: string, varId: string) => {
    setEnvironments((prev) =>
      prev.map((e) =>
        e.id === envId
          ? { ...e, variables: e.variables.filter((v) => v.id !== varId) }
          : e
      )
    )
  }, [])

  const renameEnvironment = useCallback((envId: string, name: string) => {
    setEnvironments((prev) =>
      prev.map((e) => (e.id === envId ? { ...e, name } : e))
    )
  }, [])

  return {
    environments,
    activeEnvId,
    activeEnvironment,
    activeVars,
    setActiveEnvId,
    createEnvironment,
    deleteEnvironment,
    renameEnvironment,
    updateVariable,
    addVariable,
    deleteVariable,
  }
}
