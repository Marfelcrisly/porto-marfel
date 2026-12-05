import { useRef, type CSSProperties } from 'react'
import { ArrowUpRight, Github, Mail } from '../components/ui/Icons'
import { Kicker } from '../components/ui/Kicker'
import { KineticTitle } from '../components/ui/KineticTitle'
import { profile } from '../content/profile'
import { gsap, MQ, useGSAP } from '../lib/gsap'

const WORDMARK_STYLE = { fontStretch: 'calc(var(--wm, 125) * 1%)' } as CSSProperties

/**
 * Chapter 06 — contact. A closing horizon mirrors the opening one; the name returns as a
 * wordmark that stretches out to full width as it rises into view.
 */
export function Contact() {
  const root = useRef<HTMLElement>(null)
  const { github, email, linkedin } = profile.links

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-wordmark]',
          { '--wm': 62, letterSpacing: '0.12em', yPercent: 40 },
          {
            '--wm': 125,
            letterSpacing: '-0.02em',
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: '[data-wordmark]', start: 'top bottom', end: 'bottom bottom', scrub: true },
          },
        )
        gsap.from('[data-contact-in]', {
          opacity: 0,
          y: 30,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.1,
          scrollTrigger: { trigger: '[data-contact-actions]', start: 'top 90%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden pt-28 md:pt-40">
      {/* The closing horizon. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(60%_55%_at_50%_100%,rgb(59_123_255/0.22),rgb(139_92_246/0.08)_45%,transparent_75%)]"
      />

      <div className="container-frontier relative">
        <Kicker index="06" className="mb-8">
          Contact
        </Kicker>
        <KineticTitle
          as="h2"
          id="contact-title"
          text="Let’s build the next frontier."
          className="max-w-[14ch] font-display text-[clamp(2.75rem,8vw,8rem)] leading-[0.9] font-bold tracking-[-0.035em]"
        />

        <div data-contact-actions="" className="mt-12 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
          <p data-contact-in="" className="max-w-md text-lg text-mist">
            Questions, ideas or collaborations — the frontier is better explored together. My work, and the way to
            reach me, live on GitHub.
          </p>
          <div data-contact-in="" className="flex flex-wrap gap-3">
            <a href={github} target="_blank" rel="noreferrer" className="btn btn-primary" data-cursor="Say hi">
              <Github /> GitHub <ArrowUpRight />
            </a>
            {email ? (
              <a href={`mailto:${email}`} className="btn btn-ghost">
                <Mail /> {email}
              </a>
            ) : null}
            {linkedin ? (
              <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost">
                LinkedIn <ArrowUpRight />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative mt-24 md:mt-32">
        {/* The horizon line runs behind the name, where its fill fades out. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[62%] h-px bg-[linear-gradient(90deg,transparent,rgb(160_190_255/0.55),transparent)]"
        />
        <p
          data-wordmark=""
          aria-hidden="true"
          style={WORDMARK_STYLE}
          className="relative text-center font-display text-[clamp(2.4rem,9.4vw,10rem)] leading-[0.8] font-bold whitespace-nowrap uppercase select-none"
        >
          <span className="bg-[linear-gradient(180deg,#f2f4f8_20%,rgb(242_244_248/0.15)_100%)] bg-clip-text text-transparent">
            {profile.name}
          </span>
        </p>
      </div>
    </section>
  )
}
