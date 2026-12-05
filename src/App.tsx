import { useCallback, useEffect, useRef, useState } from 'react'
import { ChapterRail } from './components/layout/ChapterRail'
import { Cursor } from './components/layout/Cursor'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { MenuOverlay } from './components/layout/MenuOverlay'
import { Preloader } from './components/layout/Preloader'
import { IntroContext } from './components/motion/Intro'
import { SmoothScroll } from './components/motion/SmoothScroll'
import { ScrollTrigger } from './lib/gsap'
import { useLenis, useScrollTo } from './lib/lenis'
import { Capabilities } from './sections/Capabilities'
import { Contact } from './sections/Contact'
import { Credentials } from './sections/Credentials'
import { Featured } from './sections/featured/Featured'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Works } from './sections/works/Works'

export default function App() {
  return (
    <SmoothScroll>
      <Experience />
    </SmoothScroll>
  )
}

function Experience() {
  const [introDone, setIntroDone] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lenis = useLenis()
  const scrollTo = useScrollTo()
  const deepLinkHandled = useRef(false)

  const reveal = useCallback(() => setIntroDone(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), [])

  // Hold the page still while the gate is closed or the menu is open.
  useEffect(() => {
    if (!lenis) return
    if (introDone && !menuOpen) lenis.start()
    else lenis.stop()
  }, [lenis, introDone, menuOpen])

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen)
  }, [menuOpen])

  // Always start from the top: pinned chapters change the page height, so a restored offset
  // would land somewhere arbitrary. Deep links are handled below instead.
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])

  // Re-measure every trigger once web fonts and images have settled.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    ScrollTrigger.sort()
    refresh()
    void document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  // Deep links (e.g. /#works): jump once the stage has been revealed.
  useEffect(() => {
    if (!introDone || deepLinkHandled.current) return
    deepLinkHandled.current = true
    const id = decodeURIComponent(window.location.hash.slice(1))
    const target = id && id !== 'top' ? document.getElementById(id) : null
    if (target) requestAnimationFrame(() => scrollTo(target, { immediate: true }))
  }, [introDone, scrollTo])

  return (
    <IntroContext value={introDone}>
      {/* overflow-x: clip stops entrance offsets from widening the page, without creating
          a scroll container (sticky elements and pins keep the viewport as their scroller). */}
      <div className="grain overflow-x-clip">
        <a
          href="#main"
          onClick={(event) => {
            event.preventDefault()
            scrollTo('#main', { immediate: true })
          }}
          className="sr-only-focusable btn btn-primary fixed top-3 left-3 z-[120]"
        >
          Skip to content
        </a>

        <Preloader onReveal={reveal} />

        <div inert={menuOpen}>
          <Header menuOpen={menuOpen} onToggleMenu={toggleMenu} />
          <ChapterRail />
          <main id="main">
            <Hero />
            <Manifesto />
            <Featured />
            <Works />
            <Capabilities />
            <Credentials />
            <Contact />
          </main>
          <Footer />
        </div>

        <MenuOverlay open={menuOpen} onClose={closeMenu} />
        <Cursor />
      </div>
    </IntroContext>
  )
}
