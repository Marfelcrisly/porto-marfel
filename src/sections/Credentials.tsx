import { useRef } from 'react'
import { ArrowUpRight } from '../components/ui/Icons'
import { SectionHeading } from '../components/ui/SectionHeading'
import { credentials } from '../content/credentials'
import { gsap, MQ, useGSAP } from '../lib/gsap'

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`))

const sorted = [...credentials].sort((a, b) => a.date.localeCompare(b.date))

/**
 * Chapter 05 — credentials as a timeline. The line draws itself while scrolling; every entry
 * links to the issuer's public verification page.
 */
export function Credentials() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(
          '[data-timeline-line]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: { trigger: '[data-timeline]', start: 'top 70%', end: 'bottom 70%', scrub: true },
          },
        )
        gsap.utils.toArray<HTMLElement>('[data-credential]').forEach((item) => {
          gsap.from(item, {
            opacity: 0,
            x: 30,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: item, start: 'top 85%', once: true },
          })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="credentials" aria-labelledby="credentials-title" className="relative py-28 md:py-40">
      <div aria-hidden="true" className="frontier-glow pointer-events-none absolute inset-0 opacity-40" />
      <div className="container-frontier relative">
        <SectionHeading
          index="05"
          kicker="Credentials"
          titleId="credentials-title"
          title={
            <>
              Learning, <span className="font-serif font-normal italic">on the record</span>
            </>
          }
          aside={
            <p>
              {credentials.length} certificates in data, AI and programming — each one verifiable with its issuer.
            </p>
          }
        />

        <div data-timeline="" className="relative mt-16 md:mt-24">
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-[0.3rem] w-px bg-white/10 md:left-[11.3rem]" />
          <span
            aria-hidden="true"
            data-timeline-line=""
            className="absolute top-0 bottom-0 left-[0.3rem] w-px bg-gradient-to-b from-electric to-violet md:left-[11.3rem]"
          />
          <ol className="space-y-4">
            {sorted.map((credential) => (
              <li
                key={credential.id}
                data-credential=""
                className="relative grid gap-3 pl-8 md:grid-cols-[10rem_1fr] md:gap-12 md:pl-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-[1.65rem] left-0 h-[0.65rem] w-[0.65rem] rounded-full border border-electric-text bg-void md:left-[11rem]"
                />
                <time dateTime={credential.date} className="label-mono pt-6 text-fog md:text-right">
                  {formatDate(credential.date)}
                </time>
                <div className="rounded-2xl border border-white/[0.08] bg-ink-900/60 p-5 transition-colors hover:border-white/20 md:ml-6 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-semibold md:text-xl">{credential.title}</h3>
                      {credential.originalTitle ? (
                        <p className="mt-1 font-serif text-mist italic" lang="id">
                          {credential.originalTitle}
                        </p>
                      ) : null}
                      <p className="mt-3 text-sm text-fog">
                        {credential.issuer} <span className="text-white/20">·</span>{' '}
                        <span className="text-mist">{credential.area}</span>
                      </p>
                    </div>
                    <a
                      href={credential.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-sm text-mist transition-colors hover:border-white/40 hover:text-snow"
                    >
                      Verify <ArrowUpRight />
                      <span className="sr-only"> — {credential.title}</span>
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
