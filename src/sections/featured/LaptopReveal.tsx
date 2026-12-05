import { useRef, type CSSProperties } from 'react'
import { Logo } from '../../components/ui/Logo'
import { sispakScreens, type Screen } from '../../content/projects'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

const STORY = ['login', 'diagnosis', 'history', 'retain']
const story = STORY.map((slug) => sispakScreens.find((screen) => screen.slug === slug)).filter(
  (screen): screen is Screen => screen !== undefined,
)
const pad = (n: number) => String(n).padStart(2, '0')

/** How long (in viewport heights) the stage holds on desktop: the opening, then one beat per screen. */
const HOLD = 1.2 + story.length * 0.7
/** Desktop track: one screen of stage plus the hold, scrolled past a sticky stage. */
const TRACK_STYLE = { '--track': `${Math.round((1 + HOLD) * 100)}svh` } as CSSProperties

/**
 * The reveal: an original, CSS-3D laptop opens as you scroll and wakes up on the real app.
 * Desktop holds the stage (CSS sticky inside a tall track) and walks through four screens with
 * synced captions; small screens get a lighter scrubbed opening and a plain list. Purely
 * presentational — the list carries the content for assistive technology.
 */
export function LaptopReveal() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (context) => {
        const { motion, desktop } = context.conditions ?? {}
        if (!motion) return

        if (!desktop) {
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: '[data-laptop]', start: 'top 92%', end: 'center 55%', scrub: 0.5 },
            })
            .fromTo('[data-lid]', { rotationX: -86 }, { rotationX: 0, duration: 1, ease: 'power2.out' }, 0)
            .fromTo('[data-screen-off]', { opacity: 1 }, { opacity: 0, duration: 0.35 }, 0.55)
          return
        }

        const steps = story.length
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          // The track scrolls past a sticky stage; the timeline spans the whole hold.
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        })
        tl.fromTo('[data-laptop]', { scale: 0.8, yPercent: 12 }, { scale: 1, yPercent: 0, duration: 1, ease: 'power2.out' }, 0)
          .fromTo('[data-lid]', { rotationX: -86 }, { rotationX: 0, duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo('[data-screen-off]', { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.75)
          .fromTo('[data-laptop-glow]', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.75)
          .to('[data-laptop]', { xPercent: 17, scale: 0.9, duration: 0.7, ease: 'power2.inOut' }, 1.15)
          .fromTo('[data-captions]', { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power2.out' }, 1.4)
          .fromTo('[data-step-bar="0"]', { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, 1.4)

        for (let i = 1; i < steps; i++) {
          const at = 2 + (i - 1) * 0.9
          tl.fromTo(`[data-screen="${i}"]`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, at)
            .to(`[data-caption="${i - 1}"]`, { autoAlpha: 0, y: -14, duration: 0.22 }, at)
            .fromTo(`[data-caption="${i}"]`, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.25 }, at + 0.12)
            .fromTo(`[data-step-bar="${i}"]`, { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, at)
        }
        tl.to({}, { duration: 0.6 })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} style={TRACK_STYLE} className="relative lg:motion-safe:h-[var(--track)]">
      <div className="relative overflow-clip py-16 md:py-24 lg:flex lg:h-svh lg:items-center lg:py-0 lg:motion-safe:sticky lg:motion-safe:top-0">
        <div
          aria-hidden="true"
          data-laptop-glow=""
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-[radial-gradient(45%_55%_at_55%_75%,rgb(59_123_255/0.18),transparent_70%)]"
        />

        <div className="container-frontier relative w-full">
          {/* The laptop — decorative; its screens are described by the list below. */}
          <div
            data-laptop=""
            aria-hidden="true"
            className="relative mx-auto w-full max-w-[58rem] [perspective:2400px] [perspective-origin:50%_100%] lg:w-[min(62vw,58rem,108svh)]"
          >
            <div data-lid="" className="relative origin-bottom [transform-style:preserve-3d]">
              {/* Screen side */}
              <div className="relative rounded-t-[clamp(0.6rem,1.4vw,1.1rem)] border border-white/[0.09] bg-[#0b0b12] p-[1.6%] pb-[2.4%] [backface-visibility:hidden]">
                <span className="absolute top-[0.7%] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/15" />
                <div className="relative aspect-[16/9] overflow-hidden rounded-[0.3rem] bg-[#eef1f6]">
                  {story.map((screen, i) => (
                    <img
                      key={screen.slug}
                      data-screen={i}
                      src={screen.image.src}
                      srcSet={screen.image.srcSet}
                      sizes="(min-width: 1024px) 60vw, 92vw"
                      width={screen.image.width}
                      height={screen.image.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 h-full w-full object-contain object-top ${i === 0 ? '' : 'opacity-0'}`}
                    />
                  ))}
                  <div data-screen-off="" className="absolute inset-0 bg-[#05050a] opacity-0" />
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.08)_0%,transparent_36%)]" />
                </div>
              </div>
              {/* Back cover */}
              <div className="absolute inset-0 flex items-center justify-center rounded-t-[clamp(0.6rem,1.4vw,1.1rem)] border border-white/[0.08] bg-[linear-gradient(180deg,#1b1b29,#0c0c14)] [backface-visibility:hidden] [transform:rotateX(180deg)]">
                <Logo className="h-[14%] w-auto opacity-60" />
              </div>
            </div>
            {/* Base */}
            <div className="relative -mx-[5%] h-[clamp(0.6rem,1.5vw,1.1rem)] rounded-t-[2px] rounded-b-[clamp(0.6rem,1.4vw,1.1rem)] bg-[linear-gradient(180deg,#3b3b50_0%,#1c1c29_45%,#0b0b12_100%)] shadow-[0_34px_70px_-24px_rgb(59_123_255/0.45)]">
              <span className="absolute top-0 left-1/2 h-[40%] w-[14%] -translate-x-1/2 rounded-b-[0.4rem] bg-[#101018]" />
            </div>
            <div className="mx-auto mt-3 h-5 w-[78%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(59_123_255/0.28),transparent)] blur-md" />
          </div>

          {/* Readable walkthrough: visible on small screens / reduced motion, announced everywhere. */}
          <ol className="mx-auto mt-12 grid max-w-[58rem] gap-6 sm:grid-cols-2 lg:motion-safe:sr-only">
            {story.map((screen, i) => (
              <li key={screen.slug} className="border-t border-white/[0.08] pt-4">
                <p className="label-mono text-electric-text">
                  {pad(i + 1)} / {pad(story.length)}
                </p>
                <p className="mt-2 text-lg font-semibold">{screen.title}</p>
                <p className="mt-1 text-mist">{screen.caption}</p>
              </li>
            ))}
          </ol>

          {/* Pinned captions (desktop, motion): crossfade in step with the screens. */}
          <div
            data-captions=""
            aria-hidden="true"
            className="invisible absolute top-1/2 left-[clamp(1.25rem,4vw,3.5rem)] hidden w-[min(27vw,22rem)] -translate-y-1/2 lg:motion-safe:block"
          >
            <p className="label-mono text-fog">Inside the app</p>
            <div className="relative mt-6 h-52">
              {story.map((screen, i) => (
                <div key={screen.slug} data-caption={i} className="absolute inset-0">
                  <p className="label-mono text-electric-text">
                    {pad(i + 1)} / {pad(story.length)}
                  </p>
                  <p className="mt-3 font-display text-[clamp(1.6rem,2.4vw,2.4rem)] leading-tight font-semibold tracking-[-0.02em] [font-stretch:112%]">
                    {screen.title}
                  </p>
                  <p className="mt-3 text-mist">{screen.caption}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-1.5">
              {story.map((screen, i) => (
                <span key={screen.slug} className="h-[2px] flex-1 overflow-hidden bg-white/15">
                  <span data-step-bar={i} className="block h-full origin-left bg-electric" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
