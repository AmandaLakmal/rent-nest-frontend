import { useCallback, useEffect, useState } from 'react'
import { apiGet } from '../api/client'

/**
 * Loads data. Old requests are cancelled, so a slow old answer cannot replace a newer one.
 * With `keepPrevious`, the last data stays while a new address loads, for lists with filters.
 */
export function useApi(path, { keepPrevious = false } = {}) {
  const [version, setVersion] = useState(0)
  const key = `${path}|${version}`
  const [result, setResult] = useState({ key: null, path: null, data: null, error: null })

  useEffect(() => {
    if (!path) return
    const controller = new AbortController()
    const save = (part) => {
      if (!controller.signal.aborted) setResult({ key, path, data: null, error: null, ...part })
    }
    apiGet(path, { signal: controller.signal })
      .then((data) => save({ data }))
      .catch((error) => save({ error }))
    return () => controller.abort()
  }, [path, key])

  const refetch = useCallback(() => setVersion((v) => v + 1), [])
  const current = result.path === path
  return {
    data: current || keepPrevious ? result.data : null,
    error: current ? result.error : null,
    loading: Boolean(path) && result.key !== key,
    refetch,
  }
}
