import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { NOTE_TIERS } from '../data/scents.js'
import useTilt from '../hooks/useTilt.js'

function TierCard({ tier, width, imgBlend }) {
  const { rotateX, rotateY, onMouseMove, onMouseLeave } = useTilt({ max: 8 })
  return (
    <motion.div
      data-tier
      className="relative mx-auto border border-white/8 bg-[#14110e]/70 backdrop-blur-[2px]"
      style={{ rotateX, rotateY, transformPerspective: 1100, transformStyle: 'preserve-3d', width, maxWidth: '94vw' }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      whileHover={{ borderColor: `${tier.accent}55`, boxShadow: `0 26px 80px -30px ${tier.accent}44` }}
    >
      <div className="flex flex-col items-center gap-7 p-8 sm:flex-row md:p-10">
        <div className="w-32 shrink-0 sm:w-40" style={{ transform: 'translateZ(40px)' }}>
          <img
            src={tier.image}
            alt=""
            loading="lazy"
            className="w-full"
            style={imgBlend ? { mixBlendMode: imgBlend } : undefined}
          />
        </div>
        <div style={{ transform: 'translateZ(25px)' }}>
          <p className="eyebrow mb-3 text-[10px]" style={{ color: tier.accent }}>
            {tier.label}
          </p>
          <h3 className="display text-3xl text-[color:var(--color-cream)] md:text-4xl">{tier.title}</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[color:var(--color-mist)]">{tier.copy}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {tier.notes.map((n) => (
              <span
                key={n}
                className="border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-mist)]"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function NotesPyramid() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-notes-head] > *', {
        scrollTrigger: { trigger: root.current, start: 'top 72%' },
        y: 42,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        ease: 'power3.out',
      })
      // the pyramid builds downward, one tier at a time
      gsap.utils.toArray('[data-tier]').forEach((el, i) => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 85%' },
          y: 70,
          opacity: 0,
          duration: 1.3,
          delay: i * 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
      })
      // gold thread growing through the tiers as you scroll
      gsap.fromTo(
        '[data-thread]',
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top',
          ease: 'none',
          scrollTrigger: { trigger: '[data-tiers]', start: 'top 70%', end: 'bottom 60%', scrub: true },
        },
      )
    }, root)
    return () => ctx.revert()
  }, [])

  const widths = ['620px', '800px', '980px']
  const blends = [undefined, undefined, 'screen']

  return (
    <section id="notes" ref={root} className="relative px-6 py-36 md:py-44">
      <div data-notes-head className="mx-auto mb-24 max-w-2xl text-center">
        <p className="eyebrow mb-6">Anatomie d’un extrait</p>
        <h2 className="display text-5xl text-[color:var(--color-cream)] md:text-7xl">
          The pyramid <em className="text-[color:var(--color-mist)]">of notes</em>
        </h2>
        <p className="mx-auto mt-8 max-w-lg leading-relaxed text-[color:var(--color-mist)]">
          A perfume is read from top to bottom — a flare of first light, a burning heart,
          and the shadow it leaves on skin at midnight.
        </p>
      </div>

      <div data-tiers className="relative mx-auto max-w-[1050px]">
        <span
          data-thread
          className="absolute left-1/2 top-[-40px] hidden h-[calc(100%+80px)] w-px -translate-x-1/2 bg-gradient-to-b from-[rgba(201,162,39,0)] via-[rgba(201,162,39,0.5)] to-[rgba(201,162,39,0)] md:block"
        />
        <div className="relative flex flex-col gap-10">
          {NOTE_TIERS.map((tier, i) => (
            <TierCard key={tier.id} tier={tier} width={widths[i]} imgBlend={blends[i]} />
          ))}
        </div>
      </div>
    </section>
  )
}
