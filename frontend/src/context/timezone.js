import { createContext, useContext } from 'react'

export const TimezoneContext = createContext(null)

export function useTimezone() {
  const context = useContext(TimezoneContext)

  if (!context) {
    throw new Error('useTimezone must be used inside a TimezoneProvider.')
  }

  return context
}