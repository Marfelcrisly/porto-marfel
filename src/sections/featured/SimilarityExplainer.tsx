import { useRef, type ReactNode } from 'react'
import { Alert, Check } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { productionReplay } from '../../content/projects'
import { cases, DEFAULT_THRESHOLD, getFault, getSymptom } from '../../content/sispak-kb'
import { CASE_WEIGHT, round2, scoreCase, USER_WEIGHT, verdictFor } from '../../lib/cbr'
import { gsap, MQ, useGSAP } from '../../lib/gsap'

/* The production record behind the "Retain #22" screenshot, recomputed by this page's engine. */
const replayCase = cases.find((kbCase) => kbCase.code === productionReplay.bestCase)
const replay = replayCase ? scoreCase(replayCase, new Set(productionReplay.selected)) : null
const caseTerm = replay ? round2(replay.caseScore * CASE_WEIGHT * 100) : 0
const userTerm = replay ? round2(replay.userScore * USER_WEIGHT * 100) : 0
const replayFault = replayCase ? getFault(replayCase.fault) : undefined
const productionOnly: Readonly<Record<string, string>> = productionReplay.productionOnly

const fmt = (value: number) => value.toFixed(2)

function Fraction({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return (
    <span className="inline-flex flex-col items-center px-1 text-center align-middle leading-tight">
      <span className="px-1 pb-1">{top}</span>
      <span className="w-full border-t border-white/40 px-1 pt-1">{bottom}</span>
    </span>
  )
}

/**
 * The hybrid similarity, explained — then proven on a real record: the production diagnosis
 * "Retain #22" is recomputed live with the in-browser engine and lands on the same 38.82%.
 */
export function SimilarityExplainer() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from('[data-grow]', {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-replay]', start: 'top 75%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  if (!replay || !replayCase) return null
  const verdict = verdictFor(replay.similarity, DEFAULT_THRESHOLD)
  const matched = new Set(replay.matched)

  return (
    <div ref={root} className="container-frontier py-24 md:py-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Kicker index="02.3" as="h3" id="similarity-title">
            Weighted hybrid similarity
          </Kicker>
          <RevealText
            as="p"
            className="mt-6 font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.03] font-semibold tracking-[-0.03em] [font-stretch:108%]"
          >
            How similar is similar?
          </RevealText>
          <p className="mt-6 max-w-md text-lg text-mist">
            Every case gets one score from two views of the same match — how much of the case’s weighted profile
            the symptoms cover, and how much of the user’s input the case explains.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-7">
          <div className="rounded-3xl border border-white/[0.08] bg-ink-900/70 p-6 md:p-8">
            <p className="label-mono text-fog">The formula</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-4 font-mono text-[clamp(0.8rem,1.35vw,1.05rem)] text-snow">
              <span className="text-electric-text">similarity</span>
              <span className="text-fog">=</span>
              <span>(</span>
              <span>0.7 ×</span>
              <Fraction top="Σ weight · matched" bottom="Σ weight · case" />
              <span className="text-fog">+</span>
              <span>0.3 ×</span>
              <Fraction top="matched" bottom="selected" />
              <span>) × 100</span>
            </p>
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/[0.08] p-6">
              <dt className="flex items-center gap-2.5 font-semibold">
                <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-electric" />
                Case coverage · 70%
              </dt>
              <dd className="mt-2 text-mist">
                Weighted share of the case’s symptoms that were selected. Strong symptoms (weight 5) count more than
                weak ones (weight 2).
              </dd>
            </div>
            <div className="rounded-3xl border border-white/[0.08] p-6">
              <dt className="flex items-center gap-2.5 font-semibold">
                <span aria-hidden="true" className="h-3 w-3 rounded-[3px] bg-violet" />
                Input coverage · 30%
              </dt>
              <dd className="mt-2 text-mist">
                Share of the selected symptoms the case explains — it keeps a case from winning on a lucky match
                when most of the input points elsewhere.
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Replay */}
      <figure
        data-replay=""
        aria-labelledby="replay-caption"
        className="mt-16 rounded-3xl border border-white/[0.08] bg-[linear-gradient(160deg,rgb(18_18_28/0.9),rgb(8_8_13/0.9))] p-6 md:mt-24 md:p-10"
      >
        <figcaption id="replay-caption">
          <p className="label-mono text-fog">Replay · production record</p>
          <p className="mt-3 font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em]">
            {productionReplay.label}: six symptoms, best match {replay.caseCode} — {replayFault?.name.en}
          </p>
        </figcaption>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Selected symptoms */}
          <div>
            <p className="label-mono text-fog">
              Selected · {replay.selectedCount} symptoms · {replay.matched.length} in {replay.caseCode}
            </p>
            <ul className="mt-4 space-y-2">
              {productionReplay.selected.map((code) => {
                const hit = matched.has(code)
                const name = getSymptom(code)?.name.en ?? productionOnly[code] ?? code
                return (
                  <li
                    key={code}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                      hit ? 'border-violet/60 bg-violet/[0.1] text-snow' : 'border-white/[0.07] text-mist'
                    }`}
                  >
                    <span className="label-mono mt-0.5 w-9 shrink-0 text-fog">{code}</span>
                    <span className="flex-1">
                      {name}
                      {code in productionOnly ? (
                        <span className="mt-0.5 block text-xs text-fog">Added in production after seeding</span>
                      ) : null}
                    </span>
                    {hit ? (
                      <span className="flex shrink-0 items-center gap-1 text-xs text-snow">
                        <Check aria-hidden="true" /> match
                      </span>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>

          {/* The arithmetic */}
          <div className="flex flex-col gap-8">
            <div>
              <p className="label-mono text-fog">
                Case {replay.caseCode} · symptom weights · {replay.matchWeight} of {replay.totalWeight} matched
              </p>
              <ul className="mt-4 flex h-12 gap-[2px]" aria-label={`Weights of case ${replay.caseCode}`}>
                {replayCase.symptoms.map(([code, weight]) => {
                  const hit = matched.has(code)
                  return (
                    <li
                      key={code}
                      style={{ flexGrow: weight }}
                      className={`flex basis-0 items-center justify-center rounded-[4px] border text-xs ${
                        hit ? 'border-electric bg-electric/90 text-white' : 'border-white/15 text-fog'
                      }`}
                    >
                      {code} · {weight}
                      <span className="sr-only">{hit ? ', matched' : ', not selected'}</span>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-3 text-sm text-mist">
                Case coverage = {replay.matchWeight} ÷ {replay.totalWeight} = {fmt(replay.caseScore * 100)}% → ×{' '}
                {CASE_WEIGHT} = <span className="font-semibold text-snow">{fmt(caseTerm)}</span>
              </p>
            </div>

            <div>
              <p className="label-mono text-fog">
                Input coverage · {replay.matched.length} of {replay.selectedCount} selected explained
              </p>
              <p className="mt-3 text-sm text-mist">
                Input coverage = {replay.matched.length} ÷ {replay.selectedCount} = {fmt(replay.userScore * 100)}% → ×{' '}
                {USER_WEIGHT} = <span className="font-semibold text-snow">{fmt(userTerm)}</span>
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="label-mono text-fog">Similarity</p>
                <p className="font-display text-4xl font-bold tracking-[-0.03em] [font-stretch:112%] sm:text-5xl">
                  {fmt(replay.similarity)}%
                </p>
              </div>
              <div aria-hidden="true" className="relative mt-4 h-6 rounded-r-[4px] bg-white/[0.06]">
                <div className="absolute inset-y-0 left-0 flex gap-[2px]" style={{ width: `${replay.similarity}%` }}>
                  <span data-grow="" className="h-full bg-electric" style={{ flexGrow: caseTerm }} />
                  <span data-grow="" className="h-full rounded-r-[4px] bg-violet" style={{ flexGrow: userTerm }} />
                </div>
                <span
                  className="absolute -top-2 -bottom-2 w-px bg-snow"
                  style={{ left: `${DEFAULT_THRESHOLD}%` }}
                />
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-fog">
                <span aria-hidden="true" className="h-3 w-px bg-snow" />
                {DEFAULT_THRESHOLD}% review threshold (the app’s default)
              </p>
              <p className="mt-3 text-sm text-mist">
                {fmt(caseTerm)} + {fmt(userTerm)} = {fmt(replay.similarity)} — below the {DEFAULT_THRESHOLD}%
                threshold.
              </p>
              {verdict === 'needs-review' ? (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-warn/40 bg-warn/[0.08] px-3.5 py-1.5 text-sm text-warn">
                  <Alert aria-hidden="true" /> Needs review — queued for an expert (Revise → Retain)
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-white/[0.07] pt-6 text-sm text-fog">
          Computed live on this page by a TypeScript port of the app’s scoring — it lands on the{' '}
          {fmt(productionReplay.similarity)}% stored in the production record. {Object.keys(productionOnly).join(', ')}{' '}
          exists only in the production database, so the seeded demo below can’t select it.
        </p>
      </figure>
    </div>
  )
}
