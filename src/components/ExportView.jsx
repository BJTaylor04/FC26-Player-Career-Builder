import { forwardRef } from 'react'
import fc26Data from '../../data/fc26-data.json'
import SummaryBox from './SummaryBox'

const attributesByGroup = fc26Data.attributeGroups.map((group) => ({
  group,
  attributes: fc26Data.attributes
    .filter((a) => a.group === group)
    .sort((a, b) => a.orderInGroup - b.orderInGroup),
}))

// Same tier treatment as AttributeRow.jsx: colour + text badge for tier, single neutral bar
// colour representing the attribute's value (not its tier) — kept in sync by hand since this
// is a plain, static render rather than a shared component.
const TIER_TEXT = { 1: 'text-emerald-400', 2: 'text-amber-400', 3: 'text-rose-400' }
const TIER_BADGE = {
  1: 'border-emerald-500 text-emerald-400',
  2: 'border-amber-500 text-amber-400',
  3: 'border-rose-500 text-rose-400',
}
const BAR_COLOR = 'bg-neutral-400'
const ATTRIBUTE_MAX = fc26Data.meta.attributeMax

function feetInches(heightIn) {
  const feet = Math.floor(heightIn / 12)
  const inches = heightIn % 12
  return `${feet}'${inches}"`
}

function Stars({ value, cap }) {
  return (
    <span className="text-sm leading-none tracking-tight">
      {Array.from({ length: cap }, (_, i) => (
        <span key={i} className={i < value ? 'text-amber-400' : 'text-neutral-700'}>
          ★
        </span>
      ))}
    </span>
  )
}

// Static, read-only rendering of the whole build for PNG export (SPEC.md 6). No interactive
// chrome to hide since nothing here is a control — kept permanently in the DOM, ready to
// capture on demand. Positioned on-screen (not shoved far off-viewport) because Chromium skips
// painting position:fixed content placed thousands of pixels outside the viewport, which made
// html-to-image capture a blank canvas. Instead it sits behind the opaque app content via
// negative z-index, so it's still fully painted but never visible to the user.
const ExportView = forwardRef(function ExportView({ build, archetype, apBreakdown }, ref) {
  return (
    <div
      ref={ref}
      className="fixed left-0 top-0 -z-10 w-[820px] space-y-6 bg-neutral-950 p-8 text-neutral-100 pointer-events-none"
    >
      <div>
        <h1 className="text-2xl font-bold text-white">FC 26 Player Career Build Planner</h1>
        <p className="mt-1 text-sm text-neutral-400">
          {archetype.name} ({archetype.section}) · Personality 1 (50%): {build.personality50 ?? 'None'} ·
          Personality 2 (25%): {build.personality25 ?? 'None'}
        </p>
        <p className="text-sm text-neutral-400">
          Height: {build.heightIn} in ({feetInches(build.heightIn)}) · Weight: {build.weightLb} lb
        </p>
        <p className="mt-1 flex items-center gap-4 text-sm text-neutral-400">
          <span className="flex items-center gap-1.5">
            Skill moves <Stars value={build.skillMoves} cap={archetype.skillMoves.cap} />
          </span>
          <span className="flex items-center gap-1.5">
            Weak foot <Stars value={build.weakFoot} cap={archetype.weakFoot.cap} />
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-4">
        {attributesByGroup.map(({ group, attributes }) => (
          <div key={group}>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">{group}</h3>
            <ul className="space-y-1">
              {attributes.map((attribute) => {
                const { tier } = archetype.attributes[attribute.id]
                const value = build.attributes[attribute.id]
                const barPct = Math.max(4, Math.round((value / ATTRIBUTE_MAX) * 100))
                return (
                  <li key={attribute.id}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={`shrink-0 rounded border bg-neutral-950 px-1 text-[9px] font-bold leading-4 ${TIER_BADGE[tier]}`}
                        >
                          T{tier}
                        </span>
                        <span className={`truncate ${TIER_TEXT[tier]}`}>{attribute.name}</span>
                      </span>
                      <span className="font-medium text-neutral-100">{value}</span>
                    </div>
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-800">
                      <div className={`h-full rounded-full ${BAR_COLOR}`} style={{ width: `${barPct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      <SummaryBox build={build} archetype={archetype} apBreakdown={apBreakdown} />
    </div>
  )
})

export default ExportView
