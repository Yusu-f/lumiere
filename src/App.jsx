import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import Nav from './components/Nav.jsx'
import CustomCursor from './components/CustomCursor.jsx'
import SmokeBackground from './components/SmokeBackground.jsx'
import Hero from './components/Hero.jsx'
import Showcase from './components/Showcase.jsx'
import VideoReveal from './components/VideoReveal.jsx'
import NotesPyramid from './components/NotesPyramid.jsx'
import Craft from './components/Craft.jsx'
import ScentSpin from './components/ScentSpin.jsx'
import Footer from './components/Footer.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    window.__lumiere.lenis = lenis

    // Media (fonts, bottle imagery) shifts layout — recalc pin positions.
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)

    return () => {
      window.removeEventListener('load', onLoad)
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])

  return (
    <>
      <SmokeBackground />
      <CustomCursor />
      <Nav />
      <main className="relative">
        <Hero />
        <Showcase />
        <VideoReveal />
        <NotesPyramid />
        <Craft />
        <ScentSpin />
        <Footer />
      </main>
      <div className="grain-layer" aria-hidden="true" />
    </>
  )
}
