import { useCallback, useMemo, useState } from 'react'

import { TimezoneContext } from './timezone'
import {
  DEFAULT_TIMEZONE,
  TIMEZONES,
  formatInZone,
} from './timezones'

const STORAGE_KEY = 'aas_timezone'

function readStored() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored && TIMEZONES.some((zone) => zone.id === stored)) {
      return stored
    }
  } catch {
    // Blocked storage; the default is correct anyway.
  }

  return DEFAULT_TIMEZONE
}

export function TimezoneProvider({ children }) {
  const [timezone, setTimezoneState] = useState(readStored)

  const setTimezone = useCallback((next) => {
    if (!TIMEZONES.some((zone) => zone.id === next)) return

    setTimezoneState(next)

    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Applies for the session regardless.
    }
  }, [])

  const zone = useMemo(
    () => TIMEZONES.find((entry) => entry.id === timezone) || TIMEZONES[0],
    [timezone],
  )

  // Attendance records arrive as bare "HH:MM" wall-clock strings, which are
  // already the office's local time. Re-interpreting them through a zone
  // would shift the very numbers the staff member recorded, so those are
  // passed through untouched and only genuine timestamps are converted.
  const value = useMemo(
    () => ({
      timezone,
      zone,
      timezones: TIMEZONES,
      setTimezone,
      formatTime: (input, options) => formatInZone(input, timezone, options),
      formatWallClock: (input) => (input ? String(input) : ''),
    }),
    [timezone, zone, setTimezone],
  )

  return (
    <TimezoneContext.Provider value={value}>
      {children}
    </TimezoneContext.Provider>
  )
}

export default TimezoneProvider