import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import FloatingItem from './FloatingItem.jsx'

const LETTERS = ['L', 'U', 'M', 'I', 'È', 'R', 'E']

const letterAnim = {
  hidden: { y: '110%', opacity: 0 },
  show: (i) => ({
    y: '0%',
    opacity: 1,
    transition: { delay: 0.55 + i * 0.075, duration: 1.1, ease: [0.16, 1, 0.3, 1] },
  }),
}

export default function Hero() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Mouse parallax — every [data-depth] layer drifts toward the cursor.
      const layers = root.current.querySelectorAll('[data-depth]')
      const movers = [...layers].map((el) => ({
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
        d: parseFloat(el.dataset.depth),
      }))
      const onMove = (e) => {
        const nx = e.clientX / innerWidth - 0.5
        const ny = e.clientY / innerHeight - 0.5
        for (const m of movers) {
          m.x(nx * 100 * m.d)
          m.y(ny * 60 * m.d)
        }
      }
      window.addEventListener('mousemove', onMove, { passive: true })

      // Scroll-out: type lifts and fades, bottle sinks slower (depth), haze parts.
      gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      })
        .to('[data-hero-type]', { yPercent: -38, opacity: 0, ease: 'none' }, 0)
        .to('[data-hero-img]', { yPercent: 14, scale: 1.06, ease: 'none' }, 0)
        .to('[data-hero-veil]', { opacity: 0.9, ease: 'none' }, 0)

      return () => window.removeEventListener('mousemove', onMove)
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="hero" ref={root} className="relative h-[135vh]">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        {/* atmosphere */}
        <div data-depth="0.03" className="absolute inset-[-4%]">
          <img src="media/smokebg.webp" alt="" className="h-full w-full object-cover opacity-50" />
        </div>
        <img
          data-depth="0.06"
          src="media/gold.webp"
          alt=""
          className="absolute inset-x-[-2%] bottom-0 h-2/3 w-[104%] object-cover opacity-20 mix-blend-screen md:opacity-40"
        />

        {/* the bottle */}
        <div data-depth="0.09" data-hero-img className="absolute inset-x-[-3%] bottom-[-6%] top-auto">
          <motion.img
            src="media/hero.webp"
            alt="LUMIÈRE crystal flacon in dramatic light"
            className="mx-auto w-full max-w-[1700px] object-cover [mask-image:linear-gradient(to_top,black_72%,transparent_100%)]"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          />
        </div>

        {/* floating objects */}
        <FloatingItem
          src="media/wisp.webp"
          blend="screen"
          className="absolute left-[4%] top-[16%] w-[14vw] max-w-[220px]"
          imgClassName="opacity-70"
          drift={22}
          dur={9}
        />
        <FloatingItem
          src="media/petals.png"
          className="absolute right-[7%] top-[20%] w-[10vw] max-w-[170px]"
          drift={18}
          dur={7.5}
          delay={0.6}
        />
        <FloatingItem
          src="media/ribbon.png"
          className="absolute left-[12%] bottom-[24%] w-[16vw] max-w-[260px] opacity-90"
          drift={14}
          dur={11}
          delay={1.2}
        />

        {/* type */}
        <div data-depth="0.14" data-hero-type className="relative z-10 -mt-[16vh] text-center">
          <motion.p
            className="eyebrow mb-7"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 1 }}
          >
            Maison de haute parfumerie — Paris
          </motion.p>
          <h1 className="display flex justify-center overflow-hidden text-[clamp(4.2rem,15.5vw,15rem)] tracking-[0.06em] text-[color:var(--color-cream)]">
            {LETTERS.map((ch, i) => (
              <motion.span key={i} custom={i} variants={letterAnim} initial="hidden" animate="show" className="inline-block">
                {ch}
              </motion.span>
            ))}
          </h1>
          <motion.p
            className="display mx-auto mt-6 max-w-xl text-xl italic text-[color:var(--color-mist)] md:text-2xl"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 1.2 }}
          >
            Four expressions of light, bottled in crystal.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.9, duration: 1 }}
            className="mt-11"
          >
            <button
              className="btn-primary"
              data-cursor="link"
              onClick={() => window.__lumiere?.lenis?.scrollTo('#collection', { duration: 1.6 })}
            >
              Découvrir la collection
            </button>
          </motion.div>
        </div>

        {/* darkening veil for scroll-out */}
        <div data-hero-veil className="pointer-events-none absolute inset-0 bg-[#0a0908] opacity-0" />

        {/* scroll cue */}
        <motion.div
          className="absolute bottom-9 left-1/2 z-10 -translate-x-1/2 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.4, duration: 1 }}
        >
          <span className="eyebrow block text-[9px]">Défiler</span>
          <motion.span
            className="mx-auto mt-3 block h-10 w-px bg-gradient-to-b from-[rgba(201,162,39,0.9)] to-transparent"
            animate={{ scaleY: [0.2, 1, 0.2], transformOrigin: 'top' }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </div>
    </section>
  )
}
