import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FloatingItem from './FloatingItem.jsx'

const STATS = [
  ['1892', 'Maison founded, Rue Saint-Honoré'],
  ['300 h', 'of maceration for every extrait'],
  ['4', 'essences in the Lumière collection'],
  ['1', 'atelier. No second address.'],
]

export default function Craft() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-craft-copy] > *', {
        scrollTrigger: { trigger: root.current, start: 'top 68%' },
        y: 44,
        opacity: 0,
        duration: 1.25,
        stagger: 0.12,
        ease: 'power3.out',
      })
      // image unveils via clip-path and drifts slower than the page
      gsap.fromTo(
        '[data-craft-img]',
        { clipPath: 'inset(12% 8% 12% 8%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: '[data-craft-img]', start: 'top 90%', end: 'top 30%', scrub: true },
        },
      )
      gsap.to('[data-craft-img] img', {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: '[data-craft-img]', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      // pull-quote reveals word by word
      const words = gsap.utils.toArray('[data-quote] span')
      gsap.from(words, {
        scrollTrigger: { trigger: '[data-quote]', start: 'top 80%' },
        opacity: 0.08,
        y: 10,
        stagger: 0.05,
        duration: 0.7,
        ease: 'power2.out',
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const quote = 'Perfume is light made patient — we only teach it to wait.'

  return (
    <section id="maison" ref={root} className="relative overflow-clip py-36 md:py-48">
      {/* silk backdrop */}
      <div className="absolute inset-0 -z-[1]">
        <img src="media/silk.webp" alt="" className="h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0908] via-[#0a0908]/35 to-[#0a0908]" />
      </div>

      <FloatingItem
        src="media/ribbon.png"
        className="absolute right-[3%] top-[8%] w-[20vw] max-w-[330px] opacity-80"
        drift={16}
        dur={12}
      />
      <FloatingItem
        src="media/jasmine.png"
        className="absolute left-[5%] bottom-[12%] w-[9vw] max-w-[150px]"
        drift={14}
        dur={8}
        delay={0.8}
      />

      <div className="mx-auto grid max-w-[1400px] items-center gap-16 px-6 md:grid-cols-2 md:px-12">
        <div data-craft-copy>
          <p className="eyebrow mb-6">La Maison</p>
          <h2 className="display text-5xl text-[color:var(--color-cream)] md:text-6xl">
            Craft, <em className="text-[color:var(--color-mist)]">kept slow</em>
          </h2>
          <div className="rule-gold mt-9 w-36" />
          <p className="mt-9 max-w-lg leading-relaxed text-[color:var(--color-mist)]">
            Since 1892 the maison has worked from a single atelier above the Rue Saint-Honoré,
            where every extrait still passes through hands, not lines. Oud is aged in darkness;
            jasmine is gathered an hour before dawn and cold-pressed the same morning.
          </p>
          <p className="mt-5 max-w-lg leading-relaxed text-[color:var(--color-mist)]">
            Each flacon is cut from full-lead crystal, weighted to sit low in the palm,
            and sealed by the same three gestures our founder used — wax, breath, silence.
          </p>
          <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-9 max-w-md">
            {STATS.map(([n, label]) => (
              <div key={label}>
                <dt className="display text-4xl text-[color:var(--color-gold-soft)]">{n}</dt>
                <dd className="mt-2 text-xs uppercase tracking-[0.18em] leading-relaxed text-[color:var(--color-mist)]">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-craft-img className="relative overflow-hidden">
          <img
            src="media/bottle-noir.webp"
            alt="Noir extrait in the atelier light"
            loading="lazy"
            className="h-[72vh] w-full scale-[1.15] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908]/55 via-transparent to-transparent" />
          <p className="eyebrow absolute bottom-5 left-5 text-[9px]">Atelier № 1 — Extrait Noir</p>
        </div>
      </div>

      <blockquote
        data-quote
        className="display mx-auto mt-32 max-w-4xl px-6 text-center text-3xl italic leading-snug text-[color:var(--color-cream)] md:text-5xl"
      >
        {quote.split(' ').map((w, i) => (
          <span key={i} className="inline-block">
            {w}&nbsp;
          </span>
        ))}
      </blockquote>
    </section>
  )
}
