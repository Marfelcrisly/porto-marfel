import { describe, expect, it } from 'vitest'
import { cases, DEFAULT_THRESHOLD, faults, getFault, getSymptom, symptoms } from '../content/sispak-kb'
import { retrieve, round2, scoreCase, verdictFor } from './cbr'

const summary = (codes: string[]) => retrieve(codes, cases).map((m) => [m.caseCode, m.similarity])

describe('retrieve (port of CbrService::calculate)', () => {
  it('reproduces the production result shown on the "Detail Retain #22" screen', () => {
    // Symptoms selected in production: G10, G12, G14, G22, G26 and G33.
    // G33 only exists in the production database — it still counts as a selected symptom.
    const [best] = retrieve(['G10', 'G12', 'G14', 'G22', 'G26', 'G33'], cases)

    expect(best?.caseCode).toBe('C001')
    expect(best?.faultCode).toBe('H1')
    expect(best?.matchWeight).toBe(7)
    expect(best?.totalWeight).toBe(17)
    expect(best?.matched).toEqual(['G12', 'G10'])
    expect(best?.similarity).toBe(38.82)
    expect(verdictFor(best?.similarity ?? 0, DEFAULT_THRESHOLD)).toBe('needs-review')
  })

  it('ranks battery symptoms by the 70/30 hybrid similarity', () => {
    expect(summary(['G11', 'G12', 'G13'])).toEqual([
      ['C001', 87.65],
      ['C002', 77.27],
      ['C009', 27.5],
    ])
  })

  it('de-duplicates selected symptoms like array_unique', () => {
    expect(summary(['G11', 'G11', 'G12', 'G13', 'G13'])).toEqual(summary(['G11', 'G12', 'G13']))
  })

  it('scores a perfect case match at 100%', () => {
    expect(summary(['G27', 'G28'])).toEqual([
      ['C017', 100],
      ['C020', 70.83],
      ['C012', 31.15],
    ])
  })

  it('keeps case order for ties, like PHP 8 stable usort', () => {
    // C013 and C016 both score 51.00; C013 comes first in the case base.
    expect(summary(['G05'])).toEqual([
      ['C018', 53.33],
      ['C013', 51],
      ['C016', 51],
    ])
  })

  it('returns zero similarity for an empty selection without dividing by zero', () => {
    const results = retrieve([], cases)
    expect(results).toHaveLength(3)
    expect(results.every((m) => m.similarity === 0)).toBe(true)
  })

  it('skips cases that have no symptoms', () => {
    const results = retrieve(['G01'], [{ code: 'X', fault: 'S1', symptoms: [] }, ...cases])
    expect(results.some((m) => m.caseCode === 'X')).toBe(false)
  })

  it('exposes the score components used by the worked example', () => {
    const c001 = cases.find((c) => c.code === 'C001')!
    const match = scoreCase(c001, new Set(['G10', 'G12', 'G14', 'G22', 'G26', 'G33']))
    expect(round2(match.caseScore * 100)).toBe(41.18)
    expect(round2(match.userScore * 100)).toBe(33.33)
  })
})

describe('verdictFor', () => {
  it('uses a strict "below threshold" comparison', () => {
    expect(verdictFor(70, 70)).toBe('confident')
    expect(verdictFor(69.99, 70)).toBe('needs-review')
  })
})

describe('knowledge base integrity', () => {
  it('matches the seeded counts: 30 symptoms, 16 faults (8 hardware · 8 software), 20 cases', () => {
    expect(symptoms).toHaveLength(30)
    expect(faults).toHaveLength(16)
    expect(faults.filter((f) => f.category === 'hardware')).toHaveLength(8)
    expect(faults.filter((f) => f.category === 'software')).toHaveLength(8)
    expect(cases).toHaveLength(20)
  })

  it('has unique codes and only references known faults and symptoms', () => {
    expect(new Set(symptoms.map((s) => s.code)).size).toBe(symptoms.length)
    expect(new Set(faults.map((f) => f.code)).size).toBe(faults.length)
    expect(new Set(cases.map((c) => c.code)).size).toBe(cases.length)

    for (const c of cases) {
      expect(getFault(c.fault), `${c.code} → ${c.fault}`).toBeDefined()
      for (const [code, weight] of c.symptoms) {
        expect(getSymptom(code), `${c.code} → ${code}`).toBeDefined()
        expect(weight).toBeGreaterThanOrEqual(2)
        expect(weight).toBeLessThanOrEqual(5)
      }
    }
  })
})
