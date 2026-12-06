/**
 * Timezones offered in the picker.
 *
 * Dar es Salaam leads because it is the deployment's home zone and the
 * default the attendance records are written against; the rest are the
 * major hubs the teams this system is used in actually sit in, so a person
 * reporting from another office sees their own local clock rather than
 * converting by hand.
 */
export const TIMEZONES = [
  {
    id: 'Africa/Dar_es_Salaam',
    label: 'Dar es Salaam',
    region: 'East Africa Time',
    offset: 'UTC+3',
  },
  {
    id: 'Africa/Nairobi',
    label: 'Nairobi',
    region: 'East Africa Time',
    offset: 'UTC+3',
  },
  {
    id: 'Africa/Lagos',
    label: 'Lagos',
    region: 'West Africa Time',
    offset: 'UTC+1',
  },
  {
    id: 'Europe/London',
    label: 'London',
    region: 'United Kingdom',
    offset: 'UTC+0/+1',
  },
  {
    id: 'Europe/Berlin',
    label: 'Berlin',
    region: 'Central European Time',
    offset: 'UTC+1/+2',
  },
  {
    id: 'Asia/Dubai',
    label: 'Dubai',
    region: 'Gulf Standard Time',
    offset: 'UTC+4',
  },
  {
    id: 'Asia/Kolkata',
    label: 'Kolkata',
    region: 'India Standard Time',
    offset: 'UTC+5:30',
  },
  {
    id: 'America/New_York',
    label: 'New York',
    region: 'Eastern Time',
    offset: 'UTC-5/-4',
  },
  {
    id: 'America/Chicago',
    label: 'Chicago',
    region: 'Central Time',
    offset: 'UTC-6/-5',
  },
]

export const DEFAULT_TIMEZONE = TIMEZONES[0].id

/**
 * Format a timestamp in the chosen zone.
 *
 * Kept next to the list rather than inside the provider because the choice
 * has to reach every screen that renders a clock, not only the menu.
 */
export function formatInZone(value, zone, options = {}) {
  if (!value) return ''

  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      ...options,
    }).format(date)
  } catch {
    // An unknown zone throws rather than degrading, which would take the
    // screen down over a preference. Fall back to the browser's zone.
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      ...options,
    }).format(date)
  }
}