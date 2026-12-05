/**
 * Single place where GSAP plugins are registered. Import gsap from here, never from 'gsap'
 * directly, so plugin registration is guaranteed before any component animates.
 */
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// Mobile browsers resize the viewport when the address bar shows/hides; recalculating every
// trigger on that resize causes visible jumps in pinned sections.
ScrollTrigger.config({ ignoreMobileResize: true })

gsap.defaults({ ease: 'power3.out', duration: 1 })

/** Media conditions shared by every gsap.matchMedia() block. */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023.98px)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const

export { gsap, ScrollTrigger, SplitText, useGSAP }
