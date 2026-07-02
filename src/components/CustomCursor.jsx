import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

// Gold dot that sticks to the pointer + a lazy trailing ring. The ring grows
// over links and becomes a "Voir" badge over [data-cursor="view"] targets.
export default function CustomCursor() {
  const [enabled] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [variant, setVariant] = useState('default')

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const dotX = useSpring(x, { stiffness: 1000, damping: 65, mass: 0.3 })
  const dotY = useSpring(y, { stiffness: 1000, damping: 65, mass: 0.3 })
  const ringX = useSpring(x, { stiffness: 190, damping: 22 })
  const ringY = useSpring(y, { stiffness: 190, damping: 22 })

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-custom-cursor')
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    const over = (e) => {
      const tagged = e.target.closest?.('[data-cursor]')
      if (tagged) setVariant(tagged.dataset.cursor)
      else if (e.target.closest?.('a, button, input, textarea, [role="button"]')) setVariant('link')
      else setVariant('default')
    }
    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mouseover', over, { passive: true })
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseover', over)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const ringScale = variant === 'view' ? 2.4 : variant === 'link' ? 1.55 : 1

  return (
    <>
      <motion.div
        className="cursor-dot"
        style={{ x: dotX, y: dotY }}
        animate={{ scale: variant === 'view' ? 0 : 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className="cursor-ring"
        style={{ x: ringX, y: ringY, backgroundColor: variant === 'view' ? 'rgba(10,9,8,0.55)' : 'rgba(10,9,8,0)' }}
        animate={{ scale: ringScale }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      >
        <span className="cursor-label" style={{ opacity: variant === 'view' ? 1 : 0 }}>
          Voir
        </span>
      </motion.div>
    </>
  )
}
