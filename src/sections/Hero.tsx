import { useEffect, useRef, type CSSProperties } from 'react'
import { FrontierField, type FrontierFieldHandle } from '../components/canvas/FrontierField'
import { useIntroDone } from '../components/motion/Intro'
import { useScrollTo } from '../lib/lenis'
import { ArrowRight } from '../components/ui/Icons'
import { LiveClock } from '../components/ui/LiveClock'
import { CURRENT_YEAR, profile } from '../content/profile'
import { gsap, MQ, useGSAP } from '../lib/gsap'

const NAME_LINES = [profile.firstName, profile.lastName] as const

/** Letter width follows the intro's `--wl` (62 = condensed … 125 = extended). */
const LETTER_STYLE: CSSProperties = { fontStretch: 'calc(var(--wl, 125) * 1%)' }

const CORNERS = [
  'top-0 left-0 border-t border-l',
  'top-0 right-0 border-t border-r',
  'bottom-0 left-0 border-b border-l',
  'bottom-0 right-0 border-b border-r',
]

/**
 * Chapter 00 — the frontier. A dotted terrain flies toward a glowing horizon that splits the
 * name in two. Scrolling "dives" the camera into the field while the name condenses away.
 */
export function Hero() {
  const section = useRef<HTMLElement>(null)
  const field = useRef<FrontierFieldHandle>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)
  const introDone = useIntroDone()
  const introDoneRef = useRef(introDone)
  const scrollTo = useScrollTo()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (context) => {
        const { motion, desktop } = context.conditions ?? {}
        if (!motion) {
          field.current?.setIntro(1)
          return
        }

        // The entrance is staged now (behind the preloader gate) and played when it opens.
        const glow = { value: 0 }
        const tl = gsap.timeline({ paused: true })
        tl.fromTo(
          glow,
          { value: 0 },
          {
            value: 1,
            duration: 2.8,
            ease: 'power2.out',
            onUpdate: () => field.current?.setIntro(glow.value),
          },
          0,
        )
          .fromTo(
            '[data-hero-letter]',
            { yPercent: 108, '--wl': 62 },
            { yPercent: 0, '--wl': 125, duration: 1.6, ease: 'expo.out', stagger: 0.055 },
            0.1,
          )
          .fromTo('[data-hero-hud]', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.08 }, 0.3)
          .fromTo(
            '[data-hero-fade]',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08 },
            0.35,
          )
        intro.current = tl
        // A breakpoint change after the intro rebuilds this block: jump straight to the end.
        if (introDoneRef.current) tl.progress(1)

        // The dive: scroll flies the camera into the field while the name condenses away.
        const dive = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section.current,
            start: 'top top',
            // Desktop: the section is a 190svh track with a sticky stage, so the dive plays over
            // the extra 90svh. CSS sticky instead of a ScrollTrigger pin: no position swap at the
            // pin edges, so no layout-shift entries, and the compositor keeps it perfectly still.
            end: desktop ? 'bottom bottom' : 'bottom top',
            scrub: true,
            onUpdate: (self) => field.current?.setProgress(self.progress),
          },
        })
        dive
          .to('[data-dive="meta"]', { opacity: 0, y: -40, duration: 0.4 }, 0)
          .to('[data-dive="hud"]', { opacity: 0, duration: 0.3 }, 0)
          // Each glyph condenses in place, opening the gaps between letters. A transform rather
          // than font-stretch, so scrolling never re-lays-out the line (no layout shift).
          .to('[data-hero-letter]', { scaleX: 0.62, duration: 1 }, 0)
          .to('[data-dive="name"]', { yPercent: -10, duration: 1 }, 0)
          .to('[data-dive="name"]', { opacity: 0, duration: 0.35 }, 0.65)

        return () => {
          intro.current = null
          field.current?.setProgress(0)
        }
      })
      return () => mm.revert()
    },
    { scope: section },
  )

  useEffect(() => {
    introDoneRef.current = introDone
    if (introDone) intro.current?.play()
  }, [introDone])

  return (
    <section ref={section} id="top" aria-labelledby="hero-title" className="relative lg:motion-safe:h-[190svh]">
      <div className="relative h-svh min-h-[36rem] overflow-clip lg:motion-safe:sticky lg:motion-safe:top-0">
        {/* CSS glow behind the canvas, so the scene still reads if canvas is unavailable. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(70%_42%_at_50%_52%,rgb(59_123_255/0.14),transparent_70%)]"
        />
        <FrontierField ref={field} className="absolute inset-0 h-full w-full" />
        {/* Vignette that keeps type legible over the field. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(125%_85%_at_50%_45%,transparent_45%,rgb(3_3_5/0.9)_100%)]"
        />

        {/* Viewfinder corners. */}
        <div
          aria-hidden="true"
          data-dive="hud"
          className="pointer-events-none absolute inset-x-3 top-[4.6rem] bottom-3 md:inset-x-5 md:top-[5.25rem] md:bottom-5"
        >
          {CORNERS.map((corner) => (
            <span key={corner} data-hero-hud="" className={`absolute h-4 w-4 border-white/30 ${corner}`} />
          ))}
        </div>

        <div className="container-frontier relative flex h-full flex-col pt-24 pb-7 md:pt-28 md:pb-9">
          <div data-dive="hud" className="label-mono flex items-start justify-between gap-6 text-fog">
            <p data-hero-hud="">
              <span className="text-electric-text">00</span> / Frontier
            </p>
            <p data-hero-hud="" className="text-right">
              {profile.location} · <LiveClock timeZone={profile.timeZone} />{' '}
              <span className="hidden sm:inline">{profile.timeZoneLabel}</span>
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-center py-6">
            <h1
              id="hero-title"
              data-dive="name"
              className="font-display text-[clamp(3.25rem,min(17vw,29svh),16.5rem)] leading-[0.8] font-bold tracking-[-0.025em] uppercase"
            >
              <span className="sr-only">
                {profile.name} — {profile.siteTitle}
              </span>
              {NAME_LINES.map((line, i) => (
                <span
                  key={line}
                  aria-hidden="true"
                  className={`block [clip-path:inset(-40%_-6%_0_-6%)] ${i === 1 ? 'text-right' : ''}`}
                >
                  {Array.from(line).map((char, j) => (
                    <span key={j} data-hero-letter="" className="inline-block" style={LETTER_STYLE}>
                      {char}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div data-dive="meta" className="grid gap-6 md:grid-cols-12 md:items-end md:gap-8">
            <div className="md:col-span-5">
              <p data-hero-fade="" className="font-serif text-[clamp(1.9rem,3.4vw,3.1rem)] leading-none italic">
                <span className="text-gradient-frontier pr-[0.12em]">the digital frontier</span>
              </p>
              <p data-hero-fade="" className="label-mono mt-4 text-mist">
                {profile.role} <span className="text-white/25">·</span> {profile.focus}
              </p>
            </div>
            <p data-hero-fade="" className="max-w-md text-base text-mist md:col-span-4 md:text-lg">
              {profile.headline}
            </p>
            <div data-hero-fade="" className="md:col-span-3 md:flex md:justify-end">
              <a
                href="#featured"
                className="btn btn-primary"
                data-cursor="Dive"
                onClick={(event) => {
                  event.preventDefault()
                  scrollTo('#featured')
                }}
              >
                Explore the work <ArrowRight />
              </a>
            </div>
          </div>

          <div data-dive="meta" className="label-mono mt-8 flex items-end justify-between text-fog md:mt-10">
            <a
              href="#about"
              data-hero-fade=""
              className="group flex items-center gap-3 hover:text-snow"
              onClick={(event) => {
                event.preventDefault()
                scrollTo('#about')
              }}
            >
              <span aria-hidden="true" className="relative h-10 w-px overflow-hidden bg-white/15">
                <span className="scroll-cue-line absolute inset-0 bg-snow" />
              </span>
              Scroll to dive
            </a>
            <p data-hero-fade="">Portfolio ©{CURRENT_YEAR}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
