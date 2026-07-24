import fc26Data from '../../data/fc26-data.json'

const { costTiers, skillMoveCosts, weakFootCosts } = fc26Data

// AP cost of raising an attribute by one level, at `level`, given its tier's cost bands.
// Bands are evaluated first-match (see SPEC.md section 2 / data.costTiers).
function bandCost(tier, level) {
  const bands = costTiers[String(tier)].bands
  for (const [upToLevel, costPerLevel] of bands) {
    if (level <= upToLevel) return costPerLevel
  }
  throw new Error(`no cost band covers tier ${tier} level ${level}`)
}

export function apCostForAttribute(tier, start, target) {
  let total = 0
  for (let level = start + 1; level <= target; level++) {
    total += bandCost(tier, level)
  }
  return total
}

// Skill moves / weak foot: incremental per-star cost, cumulative from the archetype's
// start value. A star below 3 costs nothing (see OPEN_QUESTIONS.md #1).
function starCost(costTable, start, target) {
  let total = 0
  for (let star = start + 1; star <= target; star++) {
    total += costTable[String(star)] ?? 0
  }
  return total
}

export function apCostForSkillMoves(start, target) {
  return starCost(skillMoveCosts, start, target)
}

export function apCostForWeakFoot(start, target) {
  return starCost(weakFootCosts, start, target)
}

// Full AP breakdown for a build against its archetype. `build.attributes` maps
// attributeId -> absolute value; `archetype.attributes` maps attributeId -> { start, tier }.
export function totalAP(build, archetype) {
  let attributes = 0
  for (const [attributeId, value] of Object.entries(build.attributes)) {
    const { start, tier } = archetype.attributes[attributeId]
    attributes += apCostForAttribute(tier, start, value)
  }

  const skillMoves = apCostForSkillMoves(archetype.skillMoves.start, build.skillMoves)
  const weakFoot = apCostForWeakFoot(archetype.weakFoot.start, build.weakFoot)

  return {
    attributes,
    skillMoves,
    weakFoot,
    total: attributes + skillMoves + weakFoot,
  }
}
