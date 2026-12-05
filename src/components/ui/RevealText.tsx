import { useRef, type ReactNode, type Ref } from 'react'
import { gsap, MQ, SplitText, useGSAP } from '../../lib/gsap'

type Tag = 'p' | 'h2' | 'h3' | 'div' | 'blockquote'

interface RevealTextProps {
  as?: Tag
  children: ReactNode
  className?: string
  id?: string
  /** ScrollTrigger start. */
  start?: string
  delay?: number
}

/**
 * Masked line-by-line reveal (GSAP SplitText). Lines are re-split automatically when the
 * layout changes. Screen readers get an untouched copy of the text: an aria-label on a <p> is
 * not allowed, so the split copy is aria-hidden instead of relying on SplitText's labelling.
 * With reduced motion the text simply renders — nothing is ever hidden without JS motion.
 */
export function RevealText({ as = 'p', children, className, id, start = 'top 85%', delay = 0 }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null)
  const visual = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      const target = visual.current
      if (!el || !target) return
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        const split = SplitText.create(target, {
          type: 'lines',
          mask: 'lines',
          tag: 'span',
          linesClass: 'reveal-line',
          autoSplit: true,
          aria: 'none',
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 115,
              duration: 1.15,
              ease: 'expo.out',
              stagger: 0.075,
              delay,
              scrollTrigger: { trigger: el, start, once: true },
            }),
        })
        return () => split.revert()
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const Component = as as 'p'
  return (
    <Component ref={ref as Ref<HTMLParagraphElement>} id={id} className={className}>
      <span className="sr-only">{children}</span>
      <span ref={visual} aria-hidden="true" className="block">
        {children}
      </span>
    </Component>
  )
}
