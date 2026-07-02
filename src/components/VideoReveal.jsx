import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Pinned mid-scroll centerpiece: the Seedance film starts as a small framed
// element, scrubs up to full-bleed while the flanking headline parts, holds
// full-frame while the film plays, then releases the pin.
export default function VideoReveal() {
  const root = useRef(null)
  const videoRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const video = videoRef.current
      const play = () => video?.play?.().catch(() => {})
      const pause = () => video?.pause?.()

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=260%',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            window.__lumiere.video = self.progress
            // self-heal: teleport scrolls can skip onEnter — if we're inside
            // the pin and paused, play (muted autoplay is always allowed)
            if (self.isActive && video?.paused) play()
          },
          onEnter: play,
          onEnterBack: play,
          onLeave: pause,
          onLeaveBack: pause,
        },
      })

      tl.fromTo(
        '[data-frame]',
        { width: '46vw', height: '25.9vw', borderRadius: 6 },
        { width: '100vw', height: '100vh', borderRadius: 0, ease: 'power2.inOut', duration: 0.55 },
        0,
      )
        .fromTo('[data-frame] video', { scale: 1.18 }, { scale: 1, ease: 'power2.out', duration: 0.55 }, 0)
        .to('[data-film-line-a]', { xPercent: -60, opacity: 0, ease: 'power2.in', duration: 0.4 }, 0.05)
        .to('[data-film-line-b]', { xPercent: 60, opacity: 0, ease: 'power2.in', duration: 0.4 }, 0.05)
        .fromTo(
          '[data-film-caption]',
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 },
          0.6,
        )
        .to({}, { duration: 0.42 }) // hold full-bleed while the film plays
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="film" ref={root} className="relative h-screen overflow-hidden">
      <div className="flex h-full items-center justify-center">
        {/* flanking headline — parts as the frame grows */}
        <h2
          data-film-line-a
          className="display pointer-events-none absolute left-[6vw] top-[18vh] z-10 text-[clamp(2.4rem,6vw,5.5rem)] italic text-[color:var(--color-cream)] mix-blend-difference"
        >
          Le moment
        </h2>
        <h2
          data-film-line-b
          className="display pointer-events-none absolute bottom-[16vh] right-[6vw] z-10 text-[clamp(2.4rem,6vw,5.5rem)] italic text-[color:var(--color-cream)] mix-blend-difference"
        >
          de lumière
        </h2>

        <div
          data-frame
          className="relative overflow-hidden border border-[rgba(201,162,39,0.25)] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
          style={{ width: '46vw', height: '25.9vw' }}
        >
          <video
            ref={videoRef}
            src="media/film.mp4"
            poster="media/film-poster.jpg"
            muted
            loop
            playsInline
            preload="auto"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0908]/45 via-transparent to-transparent" />
        </div>

        <div data-film-caption className="absolute bottom-10 left-6 z-10 opacity-0 md:left-12">
          <p className="eyebrow mb-2 text-[10px]">Le film</p>
          <p className="display max-w-sm text-2xl italic text-[color:var(--color-cream)]">
            Mist blooming in slow light — the first breath of Noir.
          </p>
        </div>
      </div>
    </section>
  )
}
