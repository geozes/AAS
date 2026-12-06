/**
 * Feeds the pointer position into a card's `--mx` / `--my` custom
 * properties so the CSS bloom in `.aas-card-hover::before` can track the
 * cursor. Kept outside React state on purpose: it fires on every mousemove,
 * and writing straight to the style attribute avoids a re-render per pixel.
 */
export function trackSpotlight(event) {
  const element = event.currentTarget
  const rect = element.getBoundingClientRect()

  element.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  element.style.setProperty('--my', `${event.clientY - rect.top}px`)
}
