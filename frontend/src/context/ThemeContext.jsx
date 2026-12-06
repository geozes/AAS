import { useCallback, useEffect, useMemo, useState } from 'react'

import { ThemeContext } from './theme'
import { DARK_THEME, LIGHT_THEME, THEMES, isDarkTheme } from './themes'

const STORAGE_KEY = 'aas_theme'

function readStored() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored && THEMES.some((theme) => theme.id === stored)) {
      return stored
    }
  } catch {
    // Private browsing or a blocked storage partition. Falling back to the
    // default is better than failing to render the app.
  }

  return DARK_THEME
}

function apply(themeId) {
  const dark = isDarkTheme(themeId)

  document.documentElement.setAttribute(
    'data-theme',
    dark ? DARK_THEME : LIGHT_THEME,
  )

  return dark
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStored)

  useEffect(() => {
    apply(theme)
  }, [theme])

  // Only meaningful for `system`: track the device changing its mind while
  // the tab is open.
  useEffect(() => {
    if (theme !== 'system') return undefined

    const query = window.matchMedia('(prefers-color-scheme: light)')

    if (!query?.addEventListener) return undefined

    const onChange = () => apply('system')

    query.addEventListener('change', onChange)

    return () => query.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback((next) => {
    if (!THEMES.some((option) => option.id === next)) return

    setThemeState(next)

    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // A preference that cannot be persisted still applies for the
      // session, which is better than refusing the change.
    }
  }, [])

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme: isDarkTheme(theme) ? DARK_THEME : LIGHT_THEME,
      themes: THEMES,
      setTheme,
    }),
    [theme, setTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export default ThemeProvider