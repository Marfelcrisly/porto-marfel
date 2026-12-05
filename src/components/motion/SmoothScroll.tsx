import Lenis from 'lenis'
import { useEffect, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, ScrollTrigger } from '../../lib/gsap'
import { lenisStore } from '../../lib/lenis'

/**
 * Inertial smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger and Lenis share
 * one frame loop. Disabled entirely for users who prefer reduced motion. Touch devices keep
 * native scrolling (Lenis does not smooth touch by default).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const instance = new Lenis({ autoRaf: false, lerp: 0.11, smoothWheel: true, wheelMultiplier: 1 })
    instance.on('scroll', ScrollTrigger.update)

    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenisStore.set(instance)

    return () => {
      lenisStore.set(null)
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      instance.destroy()
    }
  }, [reduced])

  return children
}
