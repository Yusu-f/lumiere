import { useEffect, useRef, useState } from 'react'
import { onAccent } from '../lib/accent.js'

const LINKS = [
  ['Collection', '#collection'],
  ['Le Film', '#film'],
  ['Notes', '#notes'],
  ['Maison', '#maison'],
  ['Essences', '#essences'],
]

export default function Nav() {
  const [solid, setSolid] = useState(false)
  const dotRef = useRef(null)

  useEffect(() => {
    // own rAF gate — never share one flag across scroll handlers
    let ticking = false
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        setSolid(window.scrollY > 60)
        ticking = false
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const offAccent = onAccent(({ hex }) => {
      if (dotRef.current) dotRef.current.style.background = hex
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      offAccent()
    }
  }, [])

  const go = (e, href) => {
    e.preventDefault()
    const lenis = window.__lumiere?.lenis
    const target = document.querySelector(href)
    if (lenis && target) lenis.scrollTo(target, { duration: 1.6 })
    else target?.scrollIntoView()
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
        solid ? 'bg-[#0a0908]/70 backdrop-blur-md border-b border-white/5 py-4' : 'bg-transparent py-7'
      }`}
    >
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between px-6 md:px-12">
        <a
          href="#top"
          onClick={(e) => go(e, '#hero')}
          className="display flex items-baseline gap-3 text-xl tracking-[0.35em] text-[color:var(--color-cream)]"
        >
          LUMIÈRE
          <span
            ref={dotRef}
            className="inline-block h-[7px] w-[7px] rounded-full transition-colors duration-700"
            style={{ background: '#C9A227' }}
          />
        </a>
        <div className="hidden items-center gap-9 md:flex">
          {LINKS.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={(e) => go(e, href)}
              className="group relative text-[11px] font-normal uppercase tracking-[0.28em] text-[color:var(--color-mist)] transition-colors duration-300 hover:text-[color:var(--color-cream)]"
            >
              {label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-[color:var(--color-gold)] transition-all duration-500 group-hover:w-full" />
            </a>
          ))}
        </div>
        <a
          href="#acquire"
          onClick={(e) => go(e, '#acquire')}
          className="hidden border border-[rgba(201,162,39,0.4)] px-5 py-2.5 text-[10px] uppercase tracking-[0.3em] text-[color:var(--color-gold-soft)] transition-colors duration-500 hover:bg-[rgba(201,162,39,0.12)] sm:block"
        >
          Acquérir
        </a>
      </nav>
    </header>
  )
}
