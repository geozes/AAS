import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Fetch a resource on mount, with a manual refresh entry point.
 *
 * `reload()` re-runs the fetch. When a caller has changed something that
 * affects the query (a search box, a status filter), it passes a freshly
 * built fetcher to `reload(newFetcher)`. That is deliberate: reading the
 * latest params from a ref instead would still see the previous render's
 * values, because the ref is only updated after the current event
 * handler finishes.
 *
 * Two guards matter here:
 *   - responses from a superseded request are ignored, so a slow early
 *     request cannot overwrite a fast later one
 *   - nothing is written after unmount
 */
export function useApiResource(initialFetcher) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const requestId = useRef(0)
  const mounted = useRef(false)
  const fetcherRef = useRef(initialFetcher)

  // Synced after render so the ref is never written during render. The
  // fetch effect is declared below, so it reads an up-to-date fetcher.
  useEffect(() => {
    fetcherRef.current = initialFetcher
  })

  /**
   * Runs a request and commits its result.
   *
   * Every state update here happens after an await, which is what lets
   * the mount effect call it without triggering a synchronous
   * set-state-during-render cascade.
   */
  const execute = useCallback(async (fetcher) => {
    const current = ++requestId.current

    try {
      const payload = await fetcher()

      if (!mounted.current || current !== requestId.current) return null

      setData(payload)
      setError('')

      return payload
    } catch (err) {
      if (mounted.current && current === requestId.current) {
        setError(err?.message || 'Something went wrong.')
      }

      return null
    } finally {
      if (mounted.current && current === requestId.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    mounted.current = true

    execute(fetcherRef.current)

    return () => {
      mounted.current = false
    }
  }, [execute])

  const reload = useCallback(
    (override) => {
      setLoading(true)
      setError('')

      return execute(override || fetcherRef.current)
    },
    [execute],
  )

  return { data, setData, loading, error, setError, reload }
}
