import { Fragment, useRef } from 'react'
import { manifesto, profile } from '../content/profile'
import { gsap, MQ, useGSAP } from '../lib/gsap'

const facts = [
  { label: 'Role', value: profile.role },
  { label: 'Foundation', value: 'React · PHP & Laravel' },
  { label: 'Practice', value: 'Data analytics & AI' },
  { label: 'Based in', value: `${profile.location} · WIB` },
]

/**
 * Chapter 01 — the manifesto. Words light up as they scroll through the viewport; the four
 * ideas the work is built on are set in a gradient serif.
 */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-word]',
          { opacity: 0.14 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: '[data-manifesto]', start: 'top 80%', end: 'bottom 50%', scrub: true },
          },
        )
        gsap.from('[data-fact]', {
          opacity: 0,
          y: 28,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-facts]', start: 'top 88%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="relative overflow-hidden py-28 md:py-44">
      <div aria-hidden="true" className="frontier-glow pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-frontier relative">
        <h2 id="about-title" className="label-mono mb-10 flex items-center gap-3 text-fog md:mb-14">
          <span className="text-electric-text">01</span>
          <span aria-hidden="true" className="h-px w-8 bg-white/20" />
          Manifesto
        </h2>

        <p
          data-manifesto=""
          className="max-w-[22ch] font-display text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.06] font-medium tracking-[-0.03em] [font-stretch:104%] sm:max-w-[26ch] lg:max-w-[30ch]"
        >
          {manifesto.map((segment, i) => {
            const words = segment.text.split(' ')
            const content = words.map((word, j) => (
              <Fragment key={j}>
                <span
                  data-word=""
                  className={
                    segment.em
                      ? 'text-gradient-frontier pr-[0.08em] font-serif text-[1.08em] font-normal tracking-[-0.01em] italic'
                      : undefined
                  }
                >
                  {word}
                </span>
                {j < words.length - 1 ? ' ' : null}
              </Fragment>
            ))
            return (
              <Fragment key={i}>
                {segment.em ? <em className="not-italic">{content}</em> : content}
                {i < manifesto.length - 1 ? ' ' : null}
              </Fragment>
            )
          })}
        </p>

        <dl
          data-facts=""
          className="mt-20 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07] xs:grid-cols-2 md:mt-28 lg:grid-cols-4"
        >
          {facts.map((fact, i) => (
            <div key={fact.label} data-fact="" className="bg-void p-5 md:p-7">
              <dt className="label-mono text-fog">
                {String(i + 1).padStart(2, '0')} — {fact.label}
              </dt>
              <dd className="mt-3 text-lg text-snow md:text-xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
