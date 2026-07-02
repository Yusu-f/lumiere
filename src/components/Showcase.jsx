import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useMotionTemplate } from 'framer-motion'
import { SCENTS } from '../data/scents.js'
import useTilt from '../hooks/useTilt.js'
import { setAccent } from '../lib/accent.js'

function ScentCard({ scent, index }) {
  const { rotateX, rotateY, glareX, glareY, onMouseMove, onMouseLeave } = useTilt({ max: 9 })
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(242,235,221,0.14), transparent 60%)`

  return (
    <motion.article
      data-card
      data-cursor="view"
      className="group relative border border-white/8 bg-[#14110e]/60 p-3 backdrop-blur-[2px] will-change-transform"
      style={{ rotateX, rotateY, transformPerspective: 1000, transformStyle: 'preserve-3d' }}
      onMouseMove={(e) => {
        onMouseMove(e)
        setAccent(scent.accent, scent.id)
      }}
      onMouseLeave={onMouseLeave}
      whileHover={{ boxShadow: `0 30px 90px -20px ${scent.accent}55`, borderColor: `${scent.accent}66` }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative aspect-[3/4] overflow-hidden" style={{ transform: 'translateZ(30px)' }}>
        <img
          src={scent.image}
          alt={`${scent.name} — ${scent.tagline}`}
          loading="lazy"
          className="h-full w-full scale-[1.02] object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.09]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/85 via-transparent to-transparent" />
        {/* moving glare follows the cursor */}
        <motion.div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glare }}
        />
        <span className="display absolute left-4 top-3 text-sm italic text-[color:var(--color-mist)]">
          {scent.number}
        </span>
      </div>
      <div className="px-3 pb-4 pt-6" style={{ transform: 'translateZ(45px)' }}>
        <h3 className="display text-4xl text-[color:var(--color-cream)]">
          {scent.name}
          <span className="ml-3 align-middle text-sm not-italic tracking-[0.3em] uppercase" style={{ color: scent.accent }}>
            {scent.tagline}
          </span>
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-mist)]">{scent.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {scent.notes.map((n) => (
            <span key={n} className="border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-mist)]">
              {n}
            </span>
          ))}
        </div>
        <p className="mt-5 text-[10px] uppercase tracking-[0.3em] text-[color:var(--color-mist)]/70">
          Extrait de parfum · 100 ml
        </p>
      </div>
    </motion.article>
  )
}

export default function Showcase() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-showcase-head] > *', {
        scrollTrigger: { trigger: root.current, start: 'top 70%' },
        y: 46,
        opacity: 0,
        duration: 1.3,
        stagger: 0.12,
        ease: 'power3.out',
      })
      gsap.from('[data-card]', {
        scrollTrigger: { trigger: '[data-card-grid]', start: 'top 78%' },
        y: 90,
        opacity: 0,
        duration: 1.5,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity', // hand transforms back to framer's tilt
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="collection" ref={root} className="relative mx-auto max-w-[1500px] px-6 py-36 md:px-12 md:py-44">
      <div data-showcase-head className="mb-20 max-w-2xl">
        <p className="eyebrow mb-6">La Collection</p>
        <h2 className="display text-5xl text-[color:var(--color-cream)] md:text-7xl">
          Four expressions <em className="text-[color:var(--color-mist)]">of light</em>
        </h2>
        <div className="rule-gold mt-10 w-40" />
        <p className="mt-8 max-w-lg leading-relaxed text-[color:var(--color-mist)]">
          One flacon, cut from crystal. Four essences, each holding the light of a different hour —
          from black midnight amber to the blue of deep water.
        </p>
      </div>
      <div data-card-grid className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {SCENTS.map((s, i) => (
          <ScentCard key={s.id} scent={s} index={i} />
        ))}
      </div>
    </section>
  )
}
