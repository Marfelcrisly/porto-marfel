import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight, Close, Expand } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { sispakScreens } from '../../content/projects'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../../lib/gsap'
import { useLenis } from '../../lib/lenis'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Every screen of the app. On desktop a sticky stage holds while the page scrolls, and the
 * filmstrip travels sideways; small screens (and reduced motion) get a native swipe carousel.
 * Any screen opens in a lightbox.
 */
export function ScreenGallery() {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const lenis = useLenis()
  const ids = useId()
  const total = sispakScreens.length
  const screen = sispakScreens[index]

  // Latest Lenis instance for event handlers registered inside the GSAP context.
  const lenisRef = useRef(lenis)
  useEffect(() => {
    lenisRef.current = lenis
  }, [lenis])

  useGSAP(
    () => {
      const el = track.current
      const outer = root.current
      const scene = stage.current
      if (!el || !outer || !scene) return
      const mm = gsap.matchMedia()
      mm.add({ motion: MQ.motion, desktop: MQ.desktop }, (context) => {
        const { motion, desktop } = context.conditions ?? {}
        if (!motion || !desktop) return
        const distance = () => Math.max(0, el.scrollWidth - document.documentElement.clientWidth)
        // The track is as tall as the stage plus the strip's sideways travel; re-measured
        // before every ScrollTrigger refresh (resize, fonts, images).
        const fit = () => {
          outer.style.height = `${scene.offsetHeight + distance()}px`
        }
        fit()
        ScrollTrigger.addEventListener('refreshInit', fit)
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: outer,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (counter.current) counter.current.textContent = pad(Math.round(self.progress * (total - 1)) + 1)
            },
          },
        })
        pin.current = tween.scrollTrigger ?? null

        // Keyboard users: bring a focused card into view by scrolling the page to its spot.
        const onFocus = (event: FocusEvent) => {
          const trigger = pin.current
          const item = (event.target as HTMLElement | null)?.closest('li')
          const max = distance()
          if (!trigger || !item || max <= 0) return
          const inset = parseFloat(getComputedStyle(el).paddingLeft) || 0
          const x = Math.min(max, Math.max(0, item.offsetLeft - inset))
          const y = trigger.start + (x / max) * (trigger.end - trigger.start)
          const smooth = lenisRef.current
          if (smooth) smooth.scrollTo(y, { immediate: true })
          else window.scrollTo(0, y)
        }
        el.addEventListener('focusin', onFocus)
        return () => {
          el.removeEventListener('focusin', onFocus)
          ScrollTrigger.removeEventListener('refreshInit', fit)
          outer.style.height = ''
          pin.current = null
        }
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // Open / close the native modal dialog in step with state.
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
      lenis?.stop()
    } else if (!open && el.open) {
      el.close()
    }
  }, [open, lenis])

  const openAt = (i: number, from: HTMLElement) => {
    opener.current = from
    setIndex(i)
    setOpen(true)
  }
  const step = (delta: number) => setIndex((current) => (current + delta + total) % total)
  const onDialogKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  return (
    <div ref={root} className="relative">
      <div
        ref={stage}
        className="relative py-24 md:py-32 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:flex-col lg:motion-safe:justify-center lg:motion-safe:overflow-clip lg:motion-safe:py-0"
      >
        <div className="container-frontier flex items-end justify-between gap-6">
          <div>
            <Kicker index="02.6" as="h3" id="screens-title">
              Screens
            </Kicker>
            <RevealText
              as="p"
              className="mt-6 font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:108%]"
            >
              Inside Sispak CBR.
            </RevealText>
          </div>
          <p className="label-mono shrink-0 text-fog" aria-hidden="true">
            <span ref={counter}>01</span> / {pad(total)}
          </p>
        </div>

        <div className="mt-10 snap-x snap-mandatory overflow-x-auto pb-4 [scrollbar-width:thin] lg:motion-safe:snap-none lg:motion-safe:overflow-visible lg:motion-safe:pb-0">
          <ul
            ref={track}
            aria-labelledby="screens-title"
            className="flex w-max gap-4 px-[clamp(1.25rem,4vw,3.5rem)] md:gap-6"
          >
            {sispakScreens.map((item, i) => (
              <li key={item.slug} className="w-[84vw] shrink-0 snap-center sm:w-[62vw] lg:w-[min(40vw,46rem)]">
                <button
                  type="button"
                  onClick={(event) => openAt(i, event.currentTarget)}
                  aria-label={`${item.title} — open larger view`}
                  data-cursor="View"
                  className="group block w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-850 text-left transition-colors hover:border-white/25"
                >
                  <span aria-hidden="true" className="flex h-7 items-center gap-1.5 border-b border-white/[0.06] px-3">
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                    <Expand className="ml-auto text-xs text-fog opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="block overflow-hidden">
                    <img
                      src={item.image.src}
                      srcSet={item.image.srcSet}
                      sizes="(min-width: 1024px) 40vw, (min-width: 640px) 62vw, 84vw"
                      width={item.image.width}
                      height={item.image.height}
                      alt={item.image.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-full transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                    />
                  </span>
                </button>
                <div className="mt-4 flex gap-4">
                  <span className="label-mono pt-1 text-fog">{pad(i + 1)}</span>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm text-mist">{item.caption}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={`${ids}-title`}
        onKeyDown={onDialogKey}
        onClose={() => {
          setOpen(false)
          lenisRef.current?.start()
          opener.current?.focus({ preventScroll: true })
        }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-void/95 p-0 text-snow backdrop:bg-void/70 open:flex open:flex-col"
        data-lenis-prevent=""
      >
        {screen ? (
          <>
            <div className="flex h-16 shrink-0 items-center justify-between px-4 md:px-8">
              <p className="label-mono text-fog">
                {pad(index + 1)} / {pad(total)}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="label-mono flex items-center gap-2 rounded-full border border-white/15 py-2 pr-4 pl-3 hover:border-white/40"
              >
                <Close /> Close
              </button>
            </div>
            <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-4 md:px-16">
              <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                <img
                  key={screen.slug}
                  src={screen.image.src}
                  srcSet={screen.image.srcSet}
                  sizes="(min-width: 1024px) 85vw, 100vw"
                  width={screen.image.width}
                  height={screen.image.height}
                  alt={screen.image.alt}
                  className="max-h-full max-w-full rounded-xl border border-white/10 object-contain"
                />
              </div>
              <figcaption className="max-w-2xl text-center">
                <p id={`${ids}-title`} className="font-semibold">
                  {screen.title}
                </p>
                <p className="mt-1 text-sm text-mist">{screen.caption}</p>
              </figcaption>
            </figure>
            <div className="flex shrink-0 items-center justify-center gap-3 py-5">
              <button
                type="button"
                onClick={() => step(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-lg hover:border-white/40"
              >
                <ChevronLeft />
                <span className="sr-only">Previous screenshot</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-lg hover:border-white/40"
              >
                <ChevronRight />
                <span className="sr-only">Next screenshot</span>
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  )
}
