import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { apCostForAttribute, apCostForSkillMoves, apCostForWeakFoot, totalAP } from './apCost'
import fc26Data from '../../data/fc26-data.json'

function parseCsv(path) {
  const text = readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf-8').trim()
  const [header, ...rows] = text.split(/\r?\n/)
  const columns = header.split(',')
  return rows.map((row) => {
    const cells = row.split(',')
    return Object.fromEntries(columns.map((col, i) => [col, cells[i]]))
  })
}

describe('apCostForAttribute', () => {
  it('reproduces the AP-to-99 reference sheet for all 11 archetypes x 29 attributes', () => {
    const tidyRows = parseCsv('../../data/attribute_costs_tidy.csv')
    expect(tidyRows).toHaveLength(319)

    for (const row of tidyRows) {
      const tier = Number(row.Tier)
      const start = Number(row.Start)
      const expectedAP = Number(row['AP to 99'])
      const got = apCostForAttribute(tier, start, 99)
      expect(
        got,
        `${row.Archetype}/${row.Attribute}: apCostForAttribute(${tier}, ${start}, 99)`
      ).toBe(expectedAP)
    }
  })

  it('costs nothing when start equals target', () => {
    expect(apCostForAttribute(1, 70, 70)).toBe(0)
  })

  it('matches the tier 1 band table from SPEC.md section 2', () => {
    // 1-74 -> 1/level, 75-79 -> 1/level, 80-89 -> 1/level, 90-99 -> 2/level
    expect(apCostForAttribute(1, 73, 74)).toBe(1)
    expect(apCostForAttribute(1, 78, 79)).toBe(1)
    expect(apCostForAttribute(1, 88, 89)).toBe(1)
    expect(apCostForAttribute(1, 89, 90)).toBe(2)
  })

  it('matches the tier 3 band table from SPEC.md section 2', () => {
    expect(apCostForAttribute(3, 73, 74)).toBe(1)
    expect(apCostForAttribute(3, 74, 75)).toBe(2)
    expect(apCostForAttribute(3, 79, 80)).toBe(3)
    expect(apCostForAttribute(3, 89, 90)).toBe(4)
  })
})

describe('apCostForSkillMoves / apCostForWeakFoot', () => {
  it('sums incremental star costs cumulatively (SPEC.md example: 2 -> 5 = 65 AP)', () => {
    expect(apCostForSkillMoves(2, 5)).toBe(65)
  })

  it('skips the payment for a star already held at the archetype start', () => {
    // OPEN_QUESTIONS.md #1: 3 -> 5 weak foot = 30 + 40 = 70 AP
    expect(apCostForWeakFoot(3, 5)).toBe(70)
  })

  it('costs nothing when start equals target', () => {
    expect(apCostForSkillMoves(4, 4)).toBe(0)
    expect(apCostForWeakFoot(3, 3)).toBe(0)
  })
})

describe('totalAP', () => {
  it('returns zero across the board for an unmodified build', () => {
    const archetype = fc26Data.archetypes.find((a) => a.id === 'progressor')
    const build = {
      attributes: Object.fromEntries(
        Object.entries(archetype.attributes).map(([id, { start }]) => [id, start])
      ),
      skillMoves: archetype.skillMoves.start,
      weakFoot: archetype.weakFoot.start,
    }

    const result = totalAP(build, archetype)
    expect(result).toEqual({ attributes: 0, skillMoves: 0, weakFoot: 0, total: 0 })
  })

  it('sums attributes, skill moves and weak foot into a total', () => {
    const archetype = fc26Data.archetypes.find((a) => a.id === 'progressor')
    const build = {
      attributes: Object.fromEntries(
        Object.entries(archetype.attributes).map(([id, { start }]) => [id, start])
      ),
      skillMoves: archetype.skillMoves.start,
      weakFoot: archetype.weakFoot.start,
    }
    build.attributes.composure = 99 // tier 1, start 65

    const expectedAttributeAP = apCostForAttribute(1, 65, 99)
    const result = totalAP(build, archetype)
    expect(result.attributes).toBe(expectedAttributeAP)
    expect(result.total).toBe(expectedAttributeAP)
  })
})
