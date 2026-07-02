import { useEffect, useRef } from 'react'
import { ACCENT_EVENT, hexToRgb } from '../lib/accent.js'

// Fixed full-viewport canvas: slow accent-tinted smoke blobs drifting over
// near-black. Reacts to mouse position (parallax) and scroll velocity (lift +
// swell), and lerps toward whichever scent accent was last announced.
export default function SmokeBackground() {
  const ref = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0
    let h = 0
    let raf = 0

    const accent = { cur: [201, 162, 39], target: [201, 162, 39] }
    const mouse = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4 }
    let scrollV = 0
    let lastY = window.scrollY

    const blobs = Array.from({ length: 7 }, (_, i) => ({
      ox: 0.12 + ((i * 0.61) % 0.76),
      oy: 0.15 + ((i * 0.37) % 0.7),
      r: 0.24 + ((i * 0.13) % 0.3),
      sp: 0.00005 + ((i * 0.000023) % 0.0001),
      ph: i * 1.7,
      amp: 0.1 + ((i * 0.045) % 0.18),
      a: i < 3 ? 0.11 : 0.055,
      depth: 0.2 + (i % 3) * 0.16,
    }))

    const resize = () => {
      w = canvas.width = Math.round(innerWidth * dpr)
      h = canvas.height = Math.round(innerHeight * dpr)
      canvas.style.width = innerWidth + 'px'
      canvas.style.height = innerHeight + 'px'
    }
    resize()

    const onAccent = (e) => {
      accent.target = hexToRgb(e.detail.hex)
    }
    const onMove = (e) => {
      mouse.tx = e.clientX / innerWidth
      mouse.ty = e.clientY / innerHeight
    }

    const draw = (t) => {
      const y = window.scrollY
      scrollV += (y - lastY - scrollV) * 0.07
      lastY = y
      mouse.x += (mouse.tx - mouse.x) * 0.035
      mouse.y += (mouse.ty - mouse.y) * 0.035
      for (let k = 0; k < 3; k++) accent.cur[k] += (accent.target[k] - accent.cur[k]) * 0.03

      ctx.fillStyle = '#0a0908'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      const [r, g, b] = accent.cur
      const swell = 1 + Math.min(Math.abs(scrollV) * 0.0009, 0.25)

      for (const bl of blobs) {
        const px = (bl.ox + Math.sin(t * bl.sp + bl.ph) * bl.amp + (mouse.x - 0.5) * 0.09 * bl.depth * 3) * w
        const py =
          (bl.oy + Math.cos(t * bl.sp * 1.31 + bl.ph) * bl.amp + (mouse.y - 0.5) * 0.06 * bl.depth * 3) * h -
          scrollV * dpr * bl.depth
        const rad = bl.r * Math.min(w, h) * swell
        const grad = ctx.createRadialGradient(px, py, 0, px, py, rad)
        grad.addColorStop(0, `rgba(${r | 0},${g | 0},${b | 0},${bl.a})`)
        grad.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(px, py, rad, 0, 7)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    // Hidden tabs pause rAF entirely; a static frame is fine there — but keep
    // one painted so screenshots/probes never see a blank canvas.
    draw(0)
    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      draw(t)
    }
    if (!reduced) raf = requestAnimationFrame(tick)

    window.addEventListener('resize', resize)
    window.addEventListener(ACCENT_EVENT, onAccent)
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener(ACCENT_EVENT, onAccent)
      window.removeEventListener('mousemove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="fixed inset-0 -z-10" aria-hidden="true" />
}
