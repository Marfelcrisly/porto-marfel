import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus } from '../../components/ui/Icons'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { useFinePointer, useIsDesktop, useReducedMotion } from '../../hooks/useMediaQuery'
import { works, type Work } from '../../content/projects'
import { gsap, MQ, useGSAP } from '../../lib/gsap'
import { AccuracyChart } from './AccuracyChart'
import { MotifArt } from './MotifArt'

/**
 * Chapter 03 — selected works as an index. Rows expand in place (accessible disclosure
 * buttons); on desktop a preview card with each project's motif follows the pointer.
 */
export function Works() {
  const root = useRef<HTMLElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set([works[0]?.id ?? '']))
  const [hovered, setHovered] = useState<string | null>(null)
  const fine = useFinePointer()
  const desktop = useIsDesktop()
  const reduced = useReducedMotion()
  const canPreview = fine && desktop && !reduced

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-work-row]', {
          opacity: 0,
          y: 40,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.07,
          scrollTrigger: { trigger: '[data-work-list]', start: 'top 82%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // The floating preview follows the pointer while it is over the list.
  useGSAP(
    () => {
      const card = preview.current
      const list = root.current?.querySelector<HTMLElement>('[data-work-list]')
      if (!canPreview || !card || !list) return
      gsap.set(card, { xPercent: -50, yPercent: -115, autoAlpha: 0, scale: 0.86 })
      const xTo = gsap.quickTo(card, 'x', { duration: 0.65, ease: 'power3' })
      const yTo = gsap.quickTo(card, 'y', { duration: 0.65, ease: 'power3' })
      const move = (event: PointerEvent) => {
        xTo(event.clientX)
        yTo(event.clientY)
      }
      list.addEventListener('pointermove', move)
      return () => list.removeEventListener('pointermove', move)
    },
    { scope: root, dependencies: [canPreview] },
  )

  useEffect(() => {
    const card = preview.current
    if (!canPreview || !card) return
    gsap.to(card, {
      autoAlpha: hovered ? 1 : 0,
      scale: hovered ? 1 : 0.86,
      rotation: hovered ? -3 : 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }, [hovered, canPreview])

  return (
    <section ref={root} id="works" aria-labelledby="works-title" className="relative py-28 md:py-40">
      <div className="container-frontier">
        <SectionHeading
          index="03"
          kicker="Selected works"
          titleId="works-title"
          title={
            <>
              Other <span className="font-serif font-normal italic">frontiers</span>
            </>
          }
          aside={
            <p>
              From machine-learning pipelines to payment front-ends and LLM experiments — each one public on GitHub.
            </p>
          }
        />

        <ul data-work-list="" className="mt-16 border-b border-white/[0.08] md:mt-24">
          {works.map((work, i) => (
            <WorkRow
              key={work.id}
              work={work}
              index={i}
              open={open.has(work.id)}
              onToggle={() => toggle(work.id)}
              onHover={canPreview ? setHovered : undefined}
            />
          ))}
        </ul>
      </div>

      {canPreview ? (
        <div
          ref={preview}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 aspect-[16/10] w-[min(24rem,28vw)] overflow-hidden rounded-2xl border border-white/10 opacity-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]"
        >
          {works.map((work) => (
            <MotifArt
              key={work.id}
              motif={work.motif}
              className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
                hovered === work.id ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}

function WorkRow({
  work,
  index,
  open,
  onToggle,
  onHover,
}: {
  work: Work
  index: number
  open: boolean
  onToggle: () => void
  onHover?: (id: string | null) => void
}) {
  const buttonId = `work-${work.id}-button`
  const panelId = `work-${work.id}-panel`

  return (
    <li data-work-row="" className="border-t border-white/[0.08]">
      <h3>
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          onPointerEnter={() => onHover?.(open ? null : work.id)}
          onPointerLeave={() => onHover?.(null)}
          data-cursor={open ? 'Close' : 'Open'}
          className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-1 py-6 text-left md:grid-cols-[3.5rem_1fr_16rem_4rem_3rem] md:py-8"
        >
          <span className="label-mono text-fog">{String(index + 1).padStart(2, '0')}</span>
          <span className="font-display text-[clamp(1.35rem,3vw,2.6rem)] leading-[1.05] font-semibold tracking-[-0.025em] transition-[font-stretch,color,translate] duration-500 ease-out-expo [font-stretch:100%] group-hover:translate-x-2 group-hover:text-electric-text md:group-hover:[font-stretch:112%]">
            {work.title}
          </span>
          <span className="col-start-2 row-start-2 text-sm text-fog md:col-start-auto md:row-start-auto">
            {work.kind}
          </span>
          <span className="label-mono hidden text-fog md:block">{work.year}</span>
          <span
            aria-hidden="true"
            className={`col-start-3 row-start-1 flex h-10 w-10 items-center justify-center justify-self-end rounded-full border border-white/15 text-lg transition-[rotate,background-color,border-color] duration-500 ease-out-expo md:col-start-auto md:row-start-auto ${
              open ? 'rotate-45 border-electric bg-electric text-white' : 'group-hover:border-white/40'
            }`}
          >
            <Plus />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        inert={!open}
        className="grid transition-[grid-template-rows] duration-700 ease-out-expo"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="grid gap-8 pb-12 md:grid-cols-12 md:gap-10 md:pl-[3.5rem]">
            <div className="md:col-span-5">
              {work.figure ? (
                <figure>
                  <img
                    src={work.figure.src}
                    width={work.figure.width}
                    height={work.figure.height}
                    alt={work.figure.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-2xl border border-white/10 bg-white"
                  />
                  <figcaption className="mt-3 text-xs text-fog">{work.figure.caption}</figcaption>
                </figure>
              ) : (
                <MotifArt
                  motif={work.motif}
                  className="aspect-[16/10] h-auto w-full rounded-2xl border border-white/10"
                />
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-6 md:col-span-7">
              <p className="text-lg text-snow">{work.summary}</p>
              <ul className="space-y-2.5 text-mist">
                {work.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.6rem] h-px w-3 shrink-0 bg-electric-text" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-2" aria-label="Stack">
                {work.stack.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
              {work.metrics ? <AccuracyChart metrics={work.metrics} /> : null}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href={work.repo} target="_blank" rel="noreferrer" className="btn btn-ghost" data-cursor="Code">
                  Repository <ArrowUpRight />
                  <span className="sr-only"> — {work.title}</span>
                </a>
                {work.note ? <p className="text-sm text-fog">{work.note}</p> : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}
