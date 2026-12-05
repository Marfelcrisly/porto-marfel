import { ArrowUpRight } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { KineticTitle } from '../../components/ui/KineticTitle'
import { RevealText } from '../../components/ui/RevealText'
import { sispak } from '../../content/projects'
import { CbrCycle } from './CbrCycle'
import { EngineDemo } from './EngineDemo'
import { LaptopReveal } from './LaptopReveal'
import { Roles } from './Roles'
import { ScreenGallery } from './ScreenGallery'
import { SimilarityExplainer } from './SimilarityExplainer'
import { UnderTheHood } from './UnderTheHood'

const meta = [
  { label: 'Stack', value: 'Laravel 10 · MySQL · Blade' },
  { label: 'Method', value: 'Case-Based Reasoning (4R)' },
  { label: 'Context', value: sispak.context },
]

/**
 * Chapter 02 — the featured project, told in acts: reveal, problem, reasoning cycle,
 * similarity maths, a live engine, roles, screens and the stack. Each act is a sibling, so
 * pinned scenes are created in page order.
 */
export function Featured() {
  return (
    <section id="featured" aria-labelledby="featured-title" className="relative">
      <header className="container-frontier pt-28 md:pt-40">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Kicker index="02">Featured project</Kicker>
          <p className="label-mono text-fog">
            {sispak.year} · {sispak.context}
          </p>
        </div>
        <KineticTitle
          as="h2"
          id="featured-title"
          text={sispak.name}
          className="mt-8 font-display text-[clamp(3.25rem,11.5vw,12rem)] leading-[0.84] font-bold tracking-[-0.03em] uppercase"
        />
        <p className="mt-5 font-serif text-[clamp(1.6rem,3vw,2.75rem)] leading-tight text-mist italic">
          {sispak.subtitle}
        </p>

        <div className="mt-14 grid gap-10 md:mt-20 md:grid-cols-12">
          <RevealText
            as="p"
            className="text-[clamp(1.25rem,2vw,1.75rem)] leading-snug text-snow md:col-span-7"
          >
            {sispak.lede}
          </RevealText>
          <div className="md:col-span-4 md:col-start-9">
            <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {meta.map((row) => (
                <div key={row.label} className="flex justify-between gap-6 py-3 text-sm">
                  <dt className="label-mono pt-0.5 text-fog">{row.label}</dt>
                  <dd className="text-right text-snow">{row.value}</dd>
                </div>
              ))}
            </dl>
            <a
              href={sispak.repo}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm text-mist hover:text-snow"
            >
              Source on GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
      </header>

      <LaptopReveal />

      <div className="container-frontier grid gap-14 py-24 md:grid-cols-2 md:gap-20 md:py-32">
        <article>
          <Kicker index="02.1" as="h3">
            The problem
          </Kicker>
          <RevealText
            as="p"
            className="mt-6 font-display text-[clamp(1.5rem,2.6vw,2.35rem)] leading-[1.15] tracking-[-0.015em]"
          >
            {sispak.problem}
          </RevealText>
        </article>
        <article>
          <p className="label-mono flex items-center gap-3 text-fog">
            <span className="text-violet-text">→</span>
            <span aria-hidden="true" className="h-px w-8 bg-white/20" />
            The approach
          </p>
          <RevealText
            as="p"
            className="mt-6 font-display text-[clamp(1.5rem,2.6vw,2.35rem)] leading-[1.15] tracking-[-0.015em]"
          >
            {sispak.approach}
          </RevealText>
        </article>
      </div>

      <CbrCycle />
      <SimilarityExplainer />
      <EngineDemo />
      <Roles />
      <ScreenGallery />
      <UnderTheHood />
    </section>
  )
}
