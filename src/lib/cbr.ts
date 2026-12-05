/**
 * Case-Based Reasoning "Retrieve" step — a faithful TypeScript port of the similarity scoring in
 * Sispak CBR (Laravel). The live diagnosis flow (`DiagnosaController`) and
 * `App\Services\CbrService::calculate()` implement the same formula:
 *
 *   caseScore  = Σ weight(matched symptoms) / Σ weight(all case symptoms)
 *   userScore  = matched symptom count / selected symptom count
 *   similarity = round((caseScore × 0.7 + userScore × 0.3) × 100, 2)
 *
 * Mirrors the PHP semantics exactly:
 *  - selected codes are de-duplicated before scoring;
 *  - cases without symptoms are skipped;
 *  - similarity is rounded *before* ranking, and ranking is stable
 *    (PHP 8 `usort` is stable), so ties keep case order;
 *  - the top three cases are returned.
 */
import type { KbCase } from '../content/sispak-kb'

/** 70% of the score: how much of the case's weighted profile the input covers. */
export const CASE_WEIGHT = 0.7
/** 30% of the score: how much of the user's input the case explains. */
export const USER_WEIGHT = 0.3
export const TOP_N = 3

export interface CaseMatch {
  readonly caseCode: string
  readonly faultCode: string
  /** Hybrid similarity in percent, rounded to 2 decimals (0–100). */
  readonly similarity: number
  readonly caseScore: number
  readonly userScore: number
  readonly matchWeight: number
  readonly totalWeight: number
  /** Codes of the case symptoms that were selected, in case order. */
  readonly matched: readonly string[]
  readonly selectedCount: number
}

/** PHP-compatible `round($value, 2)` for the non-negative values produced here. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function scoreCase(kbCase: KbCase, selected: ReadonlySet<string>): CaseMatch {
  let matchWeight = 0
  let totalWeight = 0
  const matched: string[] = []

  for (const [code, weight] of kbCase.symptoms) {
    totalWeight += weight
    if (selected.has(code)) {
      matchWeight += weight
      matched.push(code)
    }
  }

  const caseScore = totalWeight > 0 ? matchWeight / totalWeight : 0
  const userScore = selected.size > 0 ? matched.length / selected.size : 0

  return {
    caseCode: kbCase.code,
    faultCode: kbCase.fault,
    similarity: round2((caseScore * CASE_WEIGHT + userScore * USER_WEIGHT) * 100),
    caseScore,
    userScore,
    matchWeight: round2(matchWeight),
    totalWeight: round2(totalWeight),
    matched,
    selectedCount: selected.size,
  }
}

/** Ranks every case against the selected symptom codes and returns the closest `limit` cases. */
export function retrieve(
  selectedCodes: Iterable<string>,
  caseBase: readonly KbCase[],
  limit: number = TOP_N,
): CaseMatch[] {
  const selected = new Set(selectedCodes)
  const results: CaseMatch[] = []

  for (const kbCase of caseBase) {
    if (kbCase.symptoms.length === 0) continue
    results.push(scoreCase(kbCase, selected))
  }

  // Array.prototype.sort is stable, matching PHP 8's stable usort.
  results.sort((a, b) => b.similarity - a.similarity)
  return results.slice(0, limit)
}

export type Verdict = 'confident' | 'needs-review'

/**
 * Mirrors DiagnosaController: `$needsReview = $bestSimilarity < $threshold`.
 * A below-threshold diagnosis becomes a pending case in the retain queue.
 */
export function verdictFor(bestSimilarity: number, threshold: number): Verdict {
  return bestSimilarity < threshold ? 'needs-review' : 'confident'
}
