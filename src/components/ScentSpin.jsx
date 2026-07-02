import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'
import { SCENTS } from '../data/scents.js'
import { BottleScene } from '../three/BottleScene.js'
import { setAccent } from '../lib/accent.js'

// Pinned scent morph: the crystal bottle spins on its axis with scroll —
// one full rotation per scent transition — while liquid, label, caustics,
// backdrop and typography crossfade noir → blanc → rouge → azur.
export default function ScentSpin() {
  const root = useRef(null)
  const stage = useRef(null)
  const canvasRef = useRef(null)
  const tintRef = useRef(null)
  const [idx, setIdx] = useState(0)
  const scent = SCENTS[idx]

  useEffect(() => {
    const scene = new BottleScene(canvasRef.current, {
      scents: SCENTS,
      onScent: (i) => {
        setIdx(i)
        setAccent(SCENTS[i].accent, SCENTS[i].id)
      },
    })
    window.__lumiere.bottle = scene

    const size = () => {
      const r = stage.current.getBoundingClientRect()
      scene.setSize(r.width, r.height)
    }
    size()
    window.addEventListener('resize', size)

    const onMove = (e) =>
      scene.setMouse((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    window.addEventListener('mousemove', onMove, { passive: true })

    const io = new IntersectionObserver(([e]) => scene.setActive(e.isIntersecting), {
      rootMargin: '120px',
    })
    io.observe(root.current)

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: '+=400%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          scene.setProgress(self.progress)
          window.__lumiere.spin = self.progress
        },
      })
    }, root)

    return () => {
      ctx.revert()
      io.disconnect()
      window.removeEventListener('resize', size)
      window.removeEventListener('mousemove', onMove)
      scene.dispose()
      delete window.__lumiere.bottle
    }
  }, [])

  // backdrop tint follows the active scent
  useEffect(() => {
    if (!tintRef.current) return
    gsap.to(tintRef.current, {
      background: `radial-gradient(ellipse 90% 70% at 50% 55%, ${scent.glow}40 0%, rgba(10,9,8,0) 62%)`,
      duration: 1.1,
      ease: 'power2.out',
    })
  }, [scent])

  return (
    <section id="essences" ref={root} className="relative h-screen overflow-hidden">
      <div ref={tintRef} className="absolute inset-0" />

      {/* giant scent name behind the bottle */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={scent.id}
            className="display select-none text-[clamp(7rem,24vw,24rem)] uppercase leading-none"
            style={{ color: scent.accent, opacity: 0.16 }}
            initial={{ opacity: 0, y: 60, filter: 'blur(10px)' }}
            animate={{ opacity: 0.16, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -60, filter: 'blur(10px)' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {scent.name}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* the bottle */}
      <div ref={stage} className="absolute inset-x-0 bottom-0 top-0 mx-auto max-w-[1100px]">
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>

      {/* left rail — index + notes */}
      <div className="absolute left-6 top-1/2 z-10 hidden -translate-y-1/2 md:left-12 lg:block">
        <p className="eyebrow mb-4 text-[10px]">Essence</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={scent.id}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -22 }}
            transition={{ duration: 0.45 }}
          >
            <p className="display text-6xl" style={{ color: scent.accentSoft }}>
              {scent.number}
            </p>
            <ul className="mt-6 space-y-2">
              {scent.notes.map((n) => (
                <li key={n} className="text-[11px] uppercase tracking-[0.24em] text-[color:var(--color-mist)]">
                  {n}
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* right rail — name + description */}
      <div className="absolute right-6 top-1/2 z-10 hidden w-72 -translate-y-1/2 text-right md:right-12 lg:block">
        <AnimatePresence mode="wait">
          <motion.div
            key={scent.id}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -22 }}
            transition={{ duration: 0.45 }}
          >
            <h3 className="display text-5xl" style={{ color: scent.accentSoft }}>
              {scent.name}
            </h3>
            <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-[color:var(--color-mist)]">
              {scent.tagline}
            </p>
            <p className="mt-6 text-sm leading-relaxed text-[color:var(--color-mist)]">{scent.description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* header + progress dots */}
      <div className="absolute inset-x-0 top-24 z-10 text-center md:top-28">
        <p className="eyebrow">Les Essences — tournez</p>
      </div>
      <div className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 gap-3">
        {SCENTS.map((s, i) => (
          <span
            key={s.id}
            className="h-[6px] w-[6px] rounded-full transition-all duration-500"
            style={{
              background: i === idx ? s.accent : 'rgba(242,235,221,0.2)',
              transform: i === idx ? 'scale(1.5)' : 'scale(1)',
            }}
          />
        ))}
      </div>
    </section>
  )
}
