/**
 * Artwork is theme-specific: the dark screens are composed around a deep-black
 * login plate and a high-contrast watermark, which read as nothing at all on a
 * white background. Each theme therefore carries its own plate and watermark
 * rather than one being filtered into the other.
 *
 * `width`/`height` are the intrinsic pixel size of each file. The frame and
 * watermark rules size the element from CSS, but the attributes let the
 * browser reserve the correct aspect ratio before the bitmap decodes, which
 * is what stops the login plate from reflowing as it loads.
 */
import loginVisualDark from './login-visual.png'
import watermarkDark from './watermark.png'
import loginVisualLight from './white_theme2.jpg'
import watermarkLight from './white_theme.jpg'

import { DARK_THEME, LIGHT_THEME } from '../context/themes'

export const LOGIN_ARTWORK = {
  [DARK_THEME]: { src: loginVisualDark, width: 1500, height: 1049 },
  [LIGHT_THEME]: { src: loginVisualLight, width: 612, height: 408 },
}

export const WATERMARK_ARTWORK = {
  [DARK_THEME]: { src: watermarkDark, width: 1478, height: 1064 },
  [LIGHT_THEME]: { src: watermarkLight, width: 612, height: 612 },
}

/**
 * Resolve a plate for the active theme, falling back to the dark artwork.
 * A missing entry must never leave an <img> with no source.
 */
export function artworkFor(registry, resolvedTheme) {
  return registry[resolvedTheme] ?? registry[DARK_THEME]
}