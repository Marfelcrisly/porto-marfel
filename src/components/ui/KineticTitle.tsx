import { Fragment, useRef, type CSSProperties, type Ref } from 'react'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

type Tag = 'h2' | 'h3' | 'p'

/** Letters read their width from `--wl` (62 = condensed … 125 = extended). */
const KINETIC_LETTER_STYLE: CSSProperties = { fontStretch: 'calc(var(--wl, 125) * 1%)' }
const WORD_SPACER_STYLE: CSSProperties = { fontStretch: '125%' }

/**
 * Display type whose letters rise out of a mask while stretching from condensed to extended —
 * the site's kinetic signature. The readable string stays in the accessibility tree; each word
 * clips its own letters, so wrapped titles animate cleanly too.
 */
export function KineticTitle({
  text,
  as = 'h2',
  id,
  className = '',
  start = 'top 85%',
}: {
  text: string
  as?: Tag
  id?: string
  className?: string
  start?: string
}) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-k-letter]',
          { yPercent: 105, '--wl': 62 },
          {
            yPercent: 0,
            '--wl': 125,
            duration: 1.4,
            ease: 'expo.out',
            stagger: 0.04,
            scrollTrigger: { trigger: ref.current, start, once: true },
          },
        )
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const Component = as as 'h2'
  const words = text.split(' ')

  return (
    <Component ref={ref as Ref<HTMLHeadingElement>} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            <span className="relative inline-block whitespace-nowrap [clip-path:inset(-35%_-8%_0_-8%)]">
              {/* Reserves the word's final, extended width (same per-letter boxes, so the same
                  metrics), so lines never re-wrap while the letters stretch. */}
              <span className="invisible" style={WORD_SPACER_STYLE}>
                {Array.from(word).map((char, j) => (
                  <span key={j} className="inline-block">
                    {char}
                  </span>
                ))}
              </span>
              <span className="absolute inset-y-0 left-0">
                {Array.from(word).map((char, j) => (
                  <span key={j} data-k-letter="" className="inline-block" style={KINETIC_LETTER_STYLE}>
                    {char}
                  </span>
                ))}
              </span>
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </Component>
  )
}
