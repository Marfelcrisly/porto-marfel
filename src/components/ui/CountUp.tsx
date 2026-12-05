import { useRef } from 'react'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

/**
 * A number that counts up from zero the first time it scrolls into view. The final value is
 * rendered from the start (and announced via a visually hidden copy), so nothing depends on
 * the animation running.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const counter = { value: 0 }
        el.textContent = '0'
        gsap.to(counter, {
          value,
          duration: 1.8,
          ease: 'power3.out',
          snap: { value: 1 },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = String(counter.value)
          },
        })
        return () => {
          el.textContent = String(value)
        }
      })
      return () => mm.revert()
    },
    { dependencies: [value] },
  )

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
