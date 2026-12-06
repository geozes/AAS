import { useCallback, useEffect, useMemo, useState } from 'react'

import { api, getToken, setToken, setUnauthorizedHandler } from '../config/api'
import { AuthContext } from './auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  const signOut = useCallback(async ({ notifyServer = true } = {}) => {
    if (notifyServer && getToken()) {
      try {
        await api.auth.logout()
      } catch {
        // A dead server must not trap the user in a signed-in shell.
      }
    }

    setToken(null)
    setUser(null)
  }, [])

  // An expired or revoked token surfaces here rather than as a blank page.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setToken(null)
      setUser(null)
    })
  }, [])

  useEffect(() => {
    let cancelled = false

    async function resolveSession() {
      if (!getToken()) {
        setChecking(false)
        return
      }

      try {
        const profile = await api.auth.me()

        if (!cancelled) setUser(profile)
      } catch {
        if (!cancelled) {
          setToken(null)
          setUser(null)
        }
      } finally {
        if (!cancelled) setChecking(false)
      }
    }

    resolveSession()

    return () => {
      cancelled = true
    }
  }, [])

  const signIn = useCallback(async (username, password) => {
    const result = await api.auth.login(username, password)

    setToken(result.token)
    setUser(result.user)

    return result.user
  }, [])

  const value = useMemo(
    () => ({
      user,
      checking,
      isAuthenticated: Boolean(user),
      signIn,
      signOut,
      // Capabilities come from the server rather than being recomputed
      // from a role name here. A second copy of the hierarchy in the
      // client is one that quietly disagrees with the real one, and the
      // backend is the only place that decides what a role may do.
      can: (capability) => {
        const capabilities = user?.capabilities

        if (!capabilities) return false

        return Boolean(capabilities['*'] || capabilities[capability])
      },
    }),
    [user, checking, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
