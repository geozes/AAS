import { useEffect, useState } from 'react'

/** Debounce a rapidly-changing value so typing does not fire a request per keystroke. */
export function useDebounced(value, delay = 350) {
  const [settled, setSettled] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return settled
}
