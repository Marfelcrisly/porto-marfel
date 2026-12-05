import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Alert, ArrowDown, Check, Close, Search } from '../../components/ui/Icons'
import { Kicker } from '../../components/ui/Kicker'
import { RevealText } from '../../components/ui/RevealText'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { sispak } from '../../content/projects'
import { cases, DEFAULT_THRESHOLD, getFault, symptoms, type Lang } from '../../content/sispak-kb'
import { CASE_WEIGHT, retrieve, round2, USER_WEIGHT, verdictFor, type CaseMatch } from '../../lib/cbr'
import { useScrollTo } from '../../lib/lenis'

interface Preset {
  readonly id: string
  readonly label: string
  readonly codes: readonly string[]
}

/** Starting points. The last one is deliberately vague, to show the Revise path. */
const PRESETS: readonly Preset[] = [
  { id: 'battery', label: 'Battery won’t charge', codes: ['G11', 'G12', 'G13'] },
  { id: 'heat', label: 'Overheating', codes: ['G19', 'G20', 'G21'] },
  { id: 'boot', label: 'Boot failure', codes: ['G01', 'G02'] },
  { id: 'wifi', label: 'Wi-Fi trouble', codes: ['G27', 'G28'] },
  { id: 'vague', label: 'Something vague', codes: ['G03', 'G10'] },
]

const LANGS: ReadonlyArray<{ id: Lang; short: string; long: string }> = [
  { id: 'en', short: 'EN', long: 'English' },
  { id: 'id', short: 'ID', long: 'Bahasa Indonesia' },
]

const fmt = (value: number) => value.toFixed(2)
const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((code) => b.includes(code))

function categoryLabel(match: CaseMatch) {
  return getFault(match.faultCode)?.category === 'software' ? 'Software' : 'Hardware'
}

/**
 * The engine, live: pick symptoms and the Retrieve step ranks all 20 seeded cases with the
 * app's weighted hybrid similarity. Reuse shows the best case's solution; Revise flags a result
 * below the (adjustable) threshold for expert review.
 */
export function EngineDemo() {
  const [selected, setSelected] = useState<readonly string[]>(PRESETS[0]?.codes ?? [])
  const [query, setQuery] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [barVisible, setBarVisible] = useState(false)

  const pickerRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const ids = useId()
  const isDesktop = useIsDesktop()
  const scrollTo = useScrollTo()

  const results = useMemo(() => (selected.length > 0 ? retrieve(selected, cases) : []), [selected])
  const best = results[0]
  const bestFault = best ? getFault(best.faultCode) : undefined
  const verdict = best ? verdictFor(best.similarity, threshold) : null
  const activePreset = PRESETS.find((preset) => sameSet(preset.codes, selected))?.id

  const needle = query.trim().toLowerCase()
  const visibleSymptoms = needle
    ? symptoms.filter(
        (symptom) =>
          symptom.code.toLowerCase().includes(needle) ||
          symptom.name.en.toLowerCase().includes(needle) ||
          symptom.name.id.toLowerCase().includes(needle),
      )
    : symptoms

  const toggle = (code: string) =>
    setSelected((current) => (current.includes(code) ? current.filter((c) => c !== code) : [...current, code]))

  const announcement = best
    ? `${selected.length} symptom${selected.length === 1 ? '' : 's'} selected. Best match ${best.caseCode}, ${
        bestFault?.name.en ?? best.faultCode
      }, ${fmt(best.similarity)} percent — ${verdict === 'confident' ? 'confident match' : 'needs review'}.`
    : 'No symptoms selected.'

  // Small screens: while choosing symptoms, keep the verdict in a bar at the bottom.
  useEffect(() => {
    const picker = pickerRef.current
    const panel = resultsRef.current
    if (!picker || !panel) return
    let pickerInView = false
    let panelInView = false
    const update = () => setBarVisible(pickerInView && !panelInView)
    const pickerObserver = new IntersectionObserver(
      ([entry]) => {
        pickerInView = Boolean(entry?.isIntersecting)
        update()
      },
      { rootMargin: '-15% 0px -15% 0px' },
    )
    const panelObserver = new IntersectionObserver(([entry]) => {
      panelInView = Boolean(entry?.isIntersecting)
      update()
    })
    pickerObserver.observe(picker)
    panelObserver.observe(panel)
    return () => {
      pickerObserver.disconnect()
      panelObserver.disconnect()
    }
  }, [])

  const showBar = !isDesktop && barVisible && best !== undefined

  return (
    <div className="container-frontier py-24 md:py-32">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Kicker index="02.4" as="h3" id="engine-title">
            Try the engine
          </Kicker>
          <RevealText
            as="p"
            className="mt-6 font-display text-[clamp(2rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:108%]"
          >
            Run a diagnosis — right here.
          </RevealText>
        </div>
        <p className="text-mist lg:col-span-5">
          Pick the symptoms a laptop shows. The Retrieve step scores them against all {cases.length} seeded cases with
          the app’s weighted hybrid similarity — computed live in your browser.
        </p>
      </div>

      <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Picker */}
        <div
          ref={pickerRef}
          className="min-w-0 rounded-3xl border border-white/[0.08] bg-ink-900/70 p-4 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-0 flex-1 basis-56">
              <label htmlFor={`${ids}-search`} className="sr-only">
                Filter symptoms
              </label>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-fog" />
              <input
                id={`${ids}-search`}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter: battery, wifi, G12…"
                autoComplete="off"
                className="w-full rounded-full border border-white/10 bg-void/60 py-2.5 pr-10 pl-10 text-sm text-snow placeholder:text-fog focus:border-electric-text focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-fog hover:text-snow"
                >
                  <Close />
                  <span className="sr-only">Clear filter</span>
                </button>
              ) : null}
            </div>
            <fieldset className="flex min-w-0 rounded-full border border-white/10 p-1">
              <legend className="sr-only">Symptom language</legend>
              {LANGS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={lang === option.id}
                  onClick={() => setLang(option.id)}
                  className={`label-mono rounded-full px-3 py-1.5 transition-colors ${
                    lang === option.id ? 'bg-snow text-void' : 'text-mist hover:text-snow'
                  }`}
                >
                  {option.short}
                  <span className="sr-only"> ({option.long})</span>
                </button>
              ))}
            </fieldset>
          </div>

          <fieldset className="mt-5 min-w-0">
            <legend className="label-mono text-fog">Start from a scenario</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={activePreset === preset.id}
                  onClick={() => setSelected(preset.codes)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                    activePreset === preset.id
                      ? 'border-electric-text bg-electric/15 text-snow'
                      : 'border-white/12 text-mist hover:border-white/30 hover:text-snow'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
            <p className="label-mono text-fog" aria-live="polite">
              {selected.length} of {symptoms.length} selected
            </p>
            <button
              type="button"
              onClick={() => setSelected([])}
              disabled={selected.length === 0}
              className="label-mono text-mist hover:text-snow disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear all
            </button>
          </div>

          {visibleSymptoms.length > 0 ? (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="Symptoms">
              {visibleSymptoms.map((symptom) => {
                const on = selected.includes(symptom.code)
                return (
                  <li key={symptom.code}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(symptom.code)}
                      className={`flex h-full w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-colors ${
                        on
                          ? 'border-electric-text/70 bg-electric/[0.13] text-snow'
                          : 'border-white/[0.08] text-mist hover:border-white/25 hover:text-snow'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border text-[0.7rem] ${
                          on ? 'border-electric bg-electric text-white' : 'border-white/25'
                        }`}
                      >
                        {on ? <Check /> : null}
                      </span>
                      <span className="flex-1" lang={lang}>
                        {symptom.name[lang]}
                      </span>
                      <span className="label-mono mt-0.5 text-[0.625rem] text-fog">{symptom.code}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-mist">
              No symptom matches “{query}”.
            </p>
          )}
        </div>

        {/* Results */}
        <div
          ref={resultsRef}
          id="engine-results"
          className="min-w-0 scroll-mt-24 rounded-3xl border border-white/[0.08] bg-ink-900/70 p-5 sm:p-7 lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
        >
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label-mono text-fog">Retrieve · top 3 of {cases.length} cases</p>
              <h4 className="mt-2 text-xl font-semibold">Closest cases</h4>
            </div>
            <fieldset className="flex shrink-0 rounded-full border border-white/10 p-1">
              <legend className="sr-only">Result view</legend>
              {(['chart', 'table'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={view === option}
                  onClick={() => setView(option)}
                  className={`label-mono rounded-full px-3 py-1.5 capitalize transition-colors ${
                    view === option ? 'bg-snow text-void' : 'text-mist hover:text-snow'
                  }`}
                >
                  {option}
                </button>
              ))}
            </fieldset>
          </div>

          <div className="mt-5">
            {!best ? (
              <p className="chip">Waiting for symptoms</p>
            ) : verdict === 'confident' ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-good/40 bg-good/[0.1] px-3.5 py-1.5 text-sm text-good-text">
                <Check /> Confident match — at or above {threshold}%
              </p>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-warn/40 bg-warn/[0.08] px-3.5 py-1.5 text-sm text-warn">
                <Alert /> Needs review — below {threshold}%, queued for an expert
              </p>
            )}
          </div>

          {!best ? (
            <p className="mt-8 rounded-2xl border border-dashed border-white/10 p-6 text-sm text-mist">
              Select symptoms — or start from a scenario — to run the Retrieve step.
            </p>
          ) : view === 'chart' ? (
            <>
              <p className="mt-6 flex items-center gap-2 text-xs text-fog">
                <span aria-hidden="true" className="h-3 w-px bg-snow" />
                {threshold}% review threshold · best match highlighted
              </p>
              <ol className="mt-4 space-y-5">
                {results.map((match, rank) => (
                  <ResultRow key={match.caseCode} match={match} rank={rank} lang={lang} threshold={threshold} />
                ))}
              </ol>
            </>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[22rem] text-left text-sm">
                <caption className="sr-only">Top 3 cases ranked by hybrid similarity</caption>
                <thead className="label-mono text-fog">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Case
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Fault
                    </th>
                    <th scope="col" className="py-2 pr-3 text-right font-normal">
                      Case cov.
                    </th>
                    <th scope="col" className="py-2 pr-3 text-right font-normal">
                      Input cov.
                    </th>
                    <th scope="col" className="py-2 text-right font-normal">
                      Similarity
                    </th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {results.map((match) => (
                    <tr key={match.caseCode} className="border-t border-white/[0.07] align-top">
                      <th scope="row" className="py-2.5 pr-3 font-normal text-fog">
                        {match.caseCode}
                      </th>
                      <td className="py-2.5 pr-3" lang={lang}>
                        {getFault(match.faultCode)?.name[lang]}
                      </td>
                      <td className="py-2.5 pr-3 text-right text-mist">{fmt(match.caseScore * 100)}%</td>
                      <td className="py-2.5 pr-3 text-right text-mist">{fmt(match.userScore * 100)}%</td>
                      <td className="py-2.5 text-right font-semibold">{fmt(match.similarity)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {best && bestFault ? (
            <div className="mt-7 rounded-2xl bg-white/[0.035] p-5">
              <p className="label-mono text-fog">Reuse · recommended solution</p>
              <p className="mt-2 font-semibold" lang={lang}>
                {bestFault.name[lang]}
              </p>
              <p className="mt-2 text-sm text-mist" lang={lang}>
                {bestFault.solution[lang]}
              </p>
            </div>
          ) : null}

          <div className="mt-7 border-t border-white/[0.07] pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor={`${ids}-threshold`} className="text-sm font-semibold">
                Revise threshold
              </label>
              <output htmlFor={`${ids}-threshold`} className="font-semibold tabular-nums">
                {threshold}%
              </output>
            </div>
            <input
              id={`${ids}-threshold`}
              type="range"
              min={30}
              max={100}
              step={1}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="mt-3 w-full accent-electric"
            />
            <p className="mt-2 text-xs text-fog">
              Below this, a diagnosis is queued for review. Admins set it in the app; the default is{' '}
              {DEFAULT_THRESHOLD}%.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-sm text-fog">
        This demo scores every seeded case at once. {sispak.scoping} Symptom and fault names are English translations
        of the original Indonesian — switch to ID to see the originals.
      </p>

      {/* Sticky verdict for small screens. */}
      {showBar && best ? (
        <div className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-800/95 p-3 pl-4 shadow-2xl backdrop-blur-md">
          <span className={verdict === 'confident' ? 'text-good-text' : 'text-warn'}>
            {verdict === 'confident' ? <Check /> : <Alert />}
          </span>
          <p className="min-w-0 flex-1 truncate text-sm">
            <span className="text-fog">{best.caseCode}</span>{' '}
            <span lang={lang}>{bestFault?.name[lang]}</span>
          </p>
          <span className="text-sm font-semibold tabular-nums">{fmt(best.similarity)}%</span>
          <button
            type="button"
            onClick={() => scrollTo('#engine-results')}
            className="flex items-center gap-1.5 rounded-full bg-snow px-3 py-1.5 text-xs font-semibold text-void"
          >
            Results <ArrowDown />
          </button>
        </div>
      ) : null}
    </div>
  )
}

function ResultRow({
  match,
  rank,
  lang,
  threshold,
}: {
  match: CaseMatch
  rank: number
  lang: Lang
  threshold: number
}) {
  const fault = getFault(match.faultCode)
  const caseTerm = round2(match.caseScore * CASE_WEIGHT * 100)
  const userTerm = round2(match.userScore * USER_WEIGHT * 100)

  return (
    <li>
      <div className="flex items-baseline justify-between gap-4">
        <p className="min-w-0 text-sm">
          <span className="label-mono mr-2 text-fog">
            #{rank + 1} {match.caseCode}
          </span>
          <span className="text-snow" lang={lang}>
            {fault?.name[lang]}
          </span>
          <span className="ml-2 text-xs text-fog">{categoryLabel(match)}</span>
        </p>
        <p className="shrink-0 font-semibold tabular-nums">{fmt(match.similarity)}%</p>
      </div>
      <div aria-hidden="true" className="relative mt-2.5 h-2.5 rounded-r-[4px] bg-white/[0.06]">
        <div
          className={`h-full rounded-r-[4px] transition-[width] duration-700 ease-out-expo ${
            rank === 0 ? 'bg-electric' : 'bg-white/30'
          }`}
          style={{ width: `${match.similarity}%` }}
        />
        <span className="absolute -top-1.5 -bottom-1.5 w-px bg-snow/80" style={{ left: `${threshold}%` }} />
      </div>
      <details className="group mt-2 text-sm">
        <summary className="label-mono cursor-pointer list-none text-fog hover:text-snow [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">+ Show the math</span>
          <span className="hidden group-open:inline">− Hide the math</span>
        </summary>
        <div className="mt-2 space-y-1 rounded-xl bg-white/[0.03] p-3 text-mist tabular-nums">
          <p>
            Case coverage {match.matchWeight} ÷ {match.totalWeight} = {fmt(match.caseScore * 100)}% × {CASE_WEIGHT} ={' '}
            {fmt(caseTerm)}
          </p>
          <p>
            Input coverage {match.matched.length} ÷ {match.selectedCount} = {fmt(match.userScore * 100)}% ×{' '}
            {USER_WEIGHT} = {fmt(userTerm)}
          </p>
          <p className="text-fog">Matched: {match.matched.length > 0 ? match.matched.join(', ') : 'none'}</p>
        </div>
      </details>
    </li>
  )
}
