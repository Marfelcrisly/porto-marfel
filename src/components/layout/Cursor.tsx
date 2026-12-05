import { useRef } from 'react'
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery'
import { gsap, useGSAP } from '../../lib/gsap'

/**
 * A trailing ring that complements — never replaces — the native cursor. It swells over
 * interactive elements and shows a short verb from `data-cursor`. Fine pointers only.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const enabled = fine && !reduced
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ring.current
      const text = label.current
      if (!enabled || !el || !text) return

      gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 })
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
      let visible = false

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return
        if (!visible) {
          visible = true
          gsap.set(el, { x: event.clientX, y: event.clientY })
          gsap.to(el, { autoAlpha: 1, duration: 0.3 })
        }
        xTo(event.clientX)
        yTo(event.clientY)
      }

      const onOver = (event: PointerEvent) => {
        const target = (event.target as Element | null)?.closest<HTMLElement>(
          '[data-cursor], a, button, [role="button"], input, label',
        )
        const verb = target?.dataset.cursor ?? ''
        text.textContent = verb
        gsap.to(el, {
          scale: verb ? 2.6 : target ? 1.55 : 1,
          backgroundColor: target ? 'rgba(242,244,248,0.08)' : 'rgba(242,244,248,0)',
          duration: 0.4,
          ease: 'power3.out',
        })
        gsap.to(text, { autoAlpha: verb ? 1 : 0, duration: 0.25 })
      }

      const onLeave = () => {
        visible = false
        gsap.to(el, { autoAlpha: 0, duration: 0.3 })
      }

      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerover', onOver, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave)
      return () => {
        window.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerover', onOver)
        document.documentElement.removeEventListener('pointerleave', onLeave)
      }
    },
    { dependencies: [enabled] },
  )

  if (!enabled) return null

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] flex h-8 w-8 items-center justify-center rounded-full border border-snow/60 mix-blend-difference"
    >
      <span ref={label} className="label-mono scale-[0.38] text-[0.95rem] whitespace-nowrap text-snow opacity-0" />
    </div>
  )
}
