/**
 * Landing-page image placeholders.
 *
 * Images are discovered by naming convention: drop a file named
 * `landing-{slot}.{png|jpg|jpeg|webp}` into `src/assets/landing/` and it is
 * picked up automatically — no import path to update, no metadata to edit.
 *
 * `import.meta.glob` returns Vite-processed URLs that work correctly in both
 * dev and production builds. Without it, a bare string path like
 * `./assets/landing/landing-hero` (no extension) would 404 because Vite never
 * serves raw `src/` files via plain `<img src>` URLs.
 *
 * Slots used:
 *   landing-hero            – hero background / visual
 *   landing-about           – About Us illustration
 *   landing-how             – How It Works diagram
 *   landing-contact         – Contact / office photo
 *   landing-og              – social-share preview (1200×630)
 */

const LANDING_DIR = './landing/'
const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp']

const SLOT_LABELS = {
  hero: 'Hero visual',
  about: 'About us',
  how: 'How it works',
  contact: 'Contact',
  og: 'Social preview',
}

const GLOB = import.meta.glob('./landing/landing-*', {
  eager: true,
  as: 'url',
})

function findImage(slot) {
  for (const ext of IMAGE_EXTS) {
    const key = `${LANDING_DIR}landing-${slot}.${ext}`
    const mod = GLOB[key]
    if (mod) {
      return typeof mod === 'string' ? mod : mod.default || mod.src || null
    }
  }
  return null
}

function placeholder(slot) {
  return {
    slot,
    label: SLOT_LABELS[slot] || slot,
    src: findImage(slot),
    fallback: true,
  }
}

export const LANDING_IMAGES = {
  hero: placeholder('hero'),
  about: placeholder('about'),
  how: placeholder('how'),
  contact: placeholder('contact'),
  og: placeholder('og'),
}

export function resolveLandingImage(slot) {
  return LANDING_IMAGES[slot] || placeholder(slot)
}
