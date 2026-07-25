import { useEffect, useMemo, useState } from 'react'
import fc26Data from '../../data/fc26-data.json'
import { totalAP } from '../lib/apCost'
import { isPlaystyleAvailable } from '../lib/playstyleRules'

const STORAGE_KEY = 'fc26-build-planner:build'
const DEFAULT_ARCHETYPE_ID = 'progressor'
const DEFAULT_WEIGHT_LB = 165

const archetypesById = Object.fromEntries(fc26Data.archetypes.map((a) => [a.id, a]))
const playstylesById = Object.fromEntries(fc26Data.playstyles.map((p) => [p.id, p]))

// Personalities default to the archetype's favorites so the playstyle panel is useful
// immediately. When only one favorite is recorded, the second slot doesn't matter (per the
// owner) — any other personality is picked deterministically to fill it.
function defaultPersonalities(archetype) {
  const [first, second] = archetype.favorablePersonalities
  if (first && second) return [first, second]
  if (first) return [first, fc26Data.personalities.find((p) => p !== first)]
  return [fc26Data.personalities[0], fc26Data.personalities[1]]
}

function createBuildForArchetype(archetypeId) {
  const archetype = archetypesById[archetypeId]
  const attributes = Object.fromEntries(
    Object.entries(archetype.attributes).map(([id, { start }]) => [id, start])
  )
  const [personality50, personality25] = defaultPersonalities(archetype)

  return {
    archetypeId,
    personality50,
    personality25,
    attributes,
    heightIn: archetype.height.min,
    weightLb: DEFAULT_WEIGHT_LB,
    skillMoves: archetype.skillMoves.start,
    weakFoot: archetype.weakFoot.start,
    playstyleIds: [],
    specialistId: null,
  }
}

function loadBuild() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!archetypesById[parsed.archetypeId]) return null
    return parsed
  } catch {
    return null
  }
}

// Shareable links: the build is JSON-encoded straight into the URL hash, no compression.
// It's a few hundred characters for a typical build — well within what hash fragments allow,
// and simple enough to not be worth a shorter encoding scheme for a v1.
function loadBuildFromHash() {
  if (!window.location.hash || window.location.hash.length <= 1) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(window.location.hash.slice(1)))
    if (!archetypesById[parsed.archetypeId]) return null
    return parsed
  } catch {
    return null
  }
}

export function useBuild() {
  const [build, setBuild] = useState(
    () => loadBuildFromHash() ?? loadBuild() ?? createBuildForArchetype(DEFAULT_ARCHETYPE_ID)
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(build))
    window.history.replaceState(null, '', `#${encodeURIComponent(JSON.stringify(build))}`)
  }, [build])

  const archetype = archetypesById[build.archetypeId]

  function setArchetype(archetypeId) {
    if (!archetypesById[archetypeId]) return
    setBuild(createBuildForArchetype(archetypeId))
  }

  // Same reset as changing archetype, but for the current one — clears all spent AP and
  // selections back to the archetype's starting point.
  function resetBuild() {
    setBuild((prev) => createBuildForArchetype(prev.archetypeId))
  }

  function setAttribute(attributeId, rawValue) {
    setBuild((prev) => {
      const { start } = archetypesById[prev.archetypeId].attributes[attributeId]
      const clamped = Math.min(fc26Data.meta.attributeMax, Math.max(start, Math.round(rawValue)))
      if (clamped === prev.attributes[attributeId]) return prev
      return { ...prev, attributes: { ...prev.attributes, [attributeId]: clamped } }
    })
  }

  // Setting one slot to a personality already held by the other slot clears the other
  // (SPEC.md 4.2 mutual exclusion). A now-unavailable selected playstyle is silently dropped
  // (SPEC.md 4.5).
  function setPersonality(slot, value) {
    setBuild((prev) => {
      let personality50 = prev.personality50
      let personality25 = prev.personality25
      if (slot === '50') {
        personality50 = value
        if (value && personality25 === value) personality25 = null
      } else {
        personality25 = value
        if (value && personality50 === value) personality50 = null
      }

      const section = archetypesById[prev.archetypeId].section
      const playstyleIds = prev.playstyleIds.filter((id) =>
        isPlaystyleAvailable(playstylesById[id].availability[section], personality50, personality25)
      )

      return { ...prev, personality50, personality25, playstyleIds }
    })
  }

  function togglePlaystyle(playstyleId) {
    setBuild((prev) => {
      const isSelected = prev.playstyleIds.includes(playstyleId)
      if (isSelected) {
        return { ...prev, playstyleIds: prev.playstyleIds.filter((id) => id !== playstyleId) }
      }
      if (prev.playstyleIds.length >= fc26Data.maxPlaystyles) return prev
      return { ...prev, playstyleIds: [...prev.playstyleIds, playstyleId] }
    })
  }

  // At most one specialist; clicking the selected card again deselects it.
  function setSpecialist(specialistId) {
    setBuild((prev) => ({
      ...prev,
      specialistId: prev.specialistId === specialistId ? null : specialistId,
    }))
  }

  // Height/weight cost no AP and have no mechanical effect yet (CLAUDE.md rule 4 / SPEC.md 4.4).
  function adjustHeight(delta) {
    setBuild((prev) => {
      const { min, max } = archetypesById[prev.archetypeId].height
      const clamped = Math.min(max, Math.max(min, prev.heightIn + delta))
      return clamped === prev.heightIn ? prev : { ...prev, heightIn: clamped }
    })
  }

  function adjustWeight(delta) {
    setBuild((prev) => {
      const { min, max } = archetypesById[prev.archetypeId].weight
      const clamped = Math.min(max, Math.max(min, prev.weightLb + delta))
      return clamped === prev.weightLb ? prev : { ...prev, weightLb: clamped }
    })
  }

  function adjustSkillMoves(delta) {
    setBuild((prev) => {
      const { start, cap } = archetypesById[prev.archetypeId].skillMoves
      const clamped = Math.min(cap, Math.max(start, prev.skillMoves + delta))
      return clamped === prev.skillMoves ? prev : { ...prev, skillMoves: clamped }
    })
  }

  function adjustWeakFoot(delta) {
    setBuild((prev) => {
      const { start, cap } = archetypesById[prev.archetypeId].weakFoot
      const clamped = Math.min(cap, Math.max(start, prev.weakFoot + delta))
      return clamped === prev.weakFoot ? prev : { ...prev, weakFoot: clamped }
    })
  }

  // Raises exactly the unmet attributes in `requirements` to their required values.
  // Never lowers anything — an already-met requirement is left untouched.
  function meetRequirements(requirements) {
    setBuild((prev) => {
      const attributes = { ...prev.attributes }
      let changed = false
      for (const { attribute, value } of requirements) {
        if (attributes[attribute] < value) {
          attributes[attribute] = value
          changed = true
        }
      }
      return changed ? { ...prev, attributes } : prev
    })
  }

  const apBreakdown = useMemo(() => totalAP(build, archetype), [build, archetype])

  return {
    build,
    archetype,
    setArchetype,
    resetBuild,
    setAttribute,
    setPersonality,
    togglePlaystyle,
    setSpecialist,
    meetRequirements,
    adjustHeight,
    adjustWeight,
    adjustSkillMoves,
    adjustWeakFoot,
    apBreakdown,
  }
}
