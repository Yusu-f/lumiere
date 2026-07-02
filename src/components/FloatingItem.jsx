import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

// A floating cutout (petal, ribbon, wisp, botanical...) that idles on a slow
// sine drift and is pushed away when the pointer comes near, springing back
// once it leaves. Pure transform work — cheap enough for one mousemove
// listener per item.
export default function FloatingItem({
  src,
  className = '',
  imgClassName = '',
  drift = 16,
  dur = 7,
  push = 80,
  blend,
  delay = 0,
  style,
}) {
  const ref = useRef(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const rot = useMotionValue(0)
  const sx = useSpring(px, { stiffness: 55, damping: 11 })
  const sy = useSpring(py, { stiffness: 55, damping: 11 })
  const srot = useSpring(rot, { stiffness: 45, damping: 13 })

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    const onMove = (e) => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (r.bottom < -100 || r.top > innerHeight + 100) return // offscreen — skip math
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const d = Math.hypot(dx, dy) || 1
      const radius = Math.max(r.width, r.height) * 0.6 + push
      if (d < radius) {
        const f = (1 - d / radius) * push
        px.set((-dx / d) * f)
        py.set((-dy / d) * f)
        rot.set((-dx / d) * f * 0.22)
      } else {
        px.set(0)
        py.set(0)
        rot.set(0)
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [push, px, py, rot])

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ x: sx, y: sy, rotate: srot, ...style }}
    >
      <motion.img
        src={src}
        alt=""
        draggable="false"
        className={imgClassName}
        style={blend ? { mixBlendMode: blend } : undefined}
        animate={{ y: [0, -drift, 0], rotate: [0, drift * 0.16, 0] }}
        transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay }}
      />
    </motion.div>
  )
}
