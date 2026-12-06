/**
 * Themes offered in the picker.
 *
 * Obsidian is the product's own design and the default. Light is the
 * light-blue/white counterpart: it carries its own login plate and watermark
 * rather than recolouring the dark ones, re-maps the inverted Tailwind scale
 * back to a readable blue palette, and re-casts the glow and sheen effects in
 * blue so they still read against white.
 *
 * `system` follows prefers-color-scheme and is not itself a theme.
 */
export const THEMES = [
  { id: 'obsidian', label: 'Obsidian', hint: 'Dark' },
  { id: 'light', label: 'Light', hint: 'Light blue' },
  { id: 'system', label: 'Match system', hint: 'Follows device' },
]

export const DARK_THEME = 'obsidian'
export const LIGHT_THEME = 'light'

export function isDarkTheme(themeId) {
  if (themeId === DARK_THEME) return true
  if (themeId === LIGHT_THEME) return false

  return !window.matchMedia?.('(prefers-color-scheme: light)').matches
}