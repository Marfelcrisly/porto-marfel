import { CountUp } from '../../components/ui/CountUp'
import { ArrowUpRight } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { sispak, sispakLineage, sispakSpecs } from '../../content/projects'
import { cases, faults, symptoms } from '../../content/sispak-kb'

const hardware = faults.filter((fault) => fault.category === 'hardware').length
const software = faults.length - hardware

/** Counts come straight from the seeded knowledge base that the demo above runs on. */
const kpis = [
  { value: symptoms.length, label: 'Symptoms', detail: 'Coded G01–G30' },
  { value: faults.length, label: 'Faults', detail: `${hardware} hardware · ${software} software` },
  { value: cases.length, label: 'Weighted cases', detail: 'Symptom weights 2–5' },
]

/** Stack, seeded knowledge and lineage — plus the way to the source. */
export function UnderTheHood() {
  return (
    <div className="container-frontier py-24 md:py-32">
      <Kicker index="02.7" as="h3" id="hood-title">
        Under the hood
      </Kicker>
      <RevealText
        as="p"
        className="mt-6 max-w-4xl font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:108%]"
      >
        Laravel on the outside. A growing case base within.
      </RevealText>

      <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
        {kpis.map((kpi) => (
          <li key={kpi.label} className="bg-void p-6 md:p-8">
            <p className="label-mono text-fog">Seeded · {kpi.label}</p>
            <CountUp
              value={kpi.value}
              className="mt-4 block font-display text-[clamp(4rem,9vw,7.5rem)] leading-none font-bold tracking-[-0.04em] [font-stretch:118%]"
            />
            <p className="mt-3 text-sm text-mist">{kpi.detail}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 grid gap-14 lg:grid-cols-12">
        <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07] lg:col-span-7">
          {sispakSpecs.map((spec) => (
            <div key={spec.label} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="label-mono pt-1 text-fog">{spec.label}</dt>
              <dd className="text-snow">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <div className="lg:col-span-4 lg:col-start-9">
          <p className="label-mono text-fog">Lineage</p>
          <ol className="relative mt-6 space-y-8 border-l border-white/10 pl-6">
            {sispakLineage.map((step, i) => (
              <li key={step.name} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 -left-[1.85rem] h-3 w-3 rounded-full border ${
                    i === sispakLineage.length - 1 ? 'border-electric-text bg-electric' : 'border-white/30 bg-void'
                  }`}
                />
                <p className="label-mono text-electric-text">
                  {step.year} · {step.stack}
                </p>
                <p className="mt-1.5 text-lg font-semibold">{step.name}</p>
                <p className="mt-1 text-sm text-mist">{step.method}</p>
              </li>
            ))}
          </ol>

          <a href={sispak.repo} target="_blank" rel="noreferrer" className="btn btn-primary mt-12" data-cursor="Code">
            View the source on GitHub <ArrowUpRight />
          </a>
          <p className="mt-4 text-sm text-fog">{sispak.context} · {sispak.year}</p>
        </div>
      </div>
    </div>
  )
}
