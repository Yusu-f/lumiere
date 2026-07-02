// Tiny event bus for the site-wide accent color. Sections announce the scent
// currently in view; the smoke background, nav dot, etc. listen and lerp.
export const ACCENT_EVENT = 'lumiere:accent'

export function setAccent(hex, id = '') {
  window.dispatchEvent(new CustomEvent(ACCENT_EVENT, { detail: { hex, id } }))
}

export function onAccent(fn) {
  const handler = (e) => fn(e.detail)
  window.addEventListener(ACCENT_EVENT, handler)
  return () => window.removeEventListener(ACCENT_EVENT, handler)
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
