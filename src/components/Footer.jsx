import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, AnimatePresence } from 'framer-motion'

export default function Footer() {
  const root = useRef(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-cta] > *', {
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
        y: 44,
        opacity: 0,
        duration: 1.3,
        stagger: 0.13,
        ease: 'power3.out',
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <footer id="acquire" ref={root} className="relative overflow-clip border-t border-white/5">
      <div className="absolute inset-0 -z-[1]">
        <img src="media/smokebg.webp" alt="" className="h-full w-full object-cover object-bottom opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0908] via-[#0a0908]/60 to-[#0a0908]" />
      </div>

      <div data-cta className="mx-auto max-w-2xl px-6 pb-28 pt-36 text-center md:pt-44">
        <p className="eyebrow mb-6">Réservation privée</p>
        <h2 className="display text-5xl text-[color:var(--color-cream)] md:text-7xl">
          Découvrez <em className="text-[color:var(--color-mist)]">votre lumière</em>
        </h2>
        <p className="mx-auto mt-8 max-w-md leading-relaxed text-[color:var(--color-mist)]">
          Each extrait is released in numbered allocation. Leave your address and the maison
          will write when your number comes up.
        </p>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.p
              key="ok"
              className="display mt-14 text-2xl italic text-[color:var(--color-gold-soft)]"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              Votre invitation suivra. — Paris, avec lumière.
            </motion.p>
          ) : (
            <motion.form
              key="form"
              onSubmit={submit}
              className="mx-auto mt-14 flex max-w-md flex-col gap-6 sm:flex-row sm:items-end"
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4 }}
            >
              <input
                type="email"
                required
                placeholder="votre@adresse.com"
                aria-label="Email address"
                className="field flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">
                Réserver
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-6 border-t border-white/5 px-6 py-10 text-[10px] uppercase tracking-[0.25em] text-[color:var(--color-mist)]/70 md:flex-row md:px-12">
        <span className="display text-base normal-case tracking-[0.3em] text-[color:var(--color-cream)]">
          LUMIÈRE
        </span>
        <span>© 2026 Maison Lumière — Paris · Une maison fictive</span>
        <span>Imagery &amp; film — Higgsfield · Seedance 2.0</span>
      </div>
    </footer>
  )
}
