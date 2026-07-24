import { forwardRef } from 'react'
import fc26Data from '../../data/fc26-data.json'
import SummaryBox from './SummaryBox'

const attributesByGroup = fc26Data.attributeGroups.map((group) => ({
  group,
  attributes: fc26Data.attributes
    .filter((a) => a.group === group)
    .sort((a, b) => a.orderInGroup - b.orderInGroup),
}))

function feetInches(heightIn) {
  const feet = Math.floor(heightIn / 12)
  const inches = heightIn % 12
  return `${feet}'${inches}"`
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
      className="fixed left-0 top-0 -z-10 w-[820px] space-y-6 bg-slate-50 p-8 text-slate-900 pointer-events-none"
    >
      <div>
        <h1 className="text-2xl font-bold">FC 26 Clubs Build Planner</h1>
        <p className="mt-1 text-sm text-slate-600">
          {archetype.name} ({archetype.section}) · Personality 1 (50%): {build.personality50 ?? 'None'} ·
          Personality 2 (25%): {build.personality25 ?? 'None'}
        </p>
        <p className="text-sm text-slate-600">
          Height: {build.heightIn} in ({feetInches(build.heightIn)}) · Weight: {build.weightLb} lb ·
          Skill moves: {build.skillMoves}★ · Weak foot: {build.weakFoot}★
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-4">
        {attributesByGroup.map(({ group, attributes }) => (
          <div key={group}>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{group}</h3>
            <ul>
              {attributes.map((attribute) => (
                <li
                  key={attribute.id}
                  className="flex justify-between border-b border-slate-100 py-0.5 text-sm text-slate-700"
                >
                  <span>{attribute.name}</span>
                  <span className="font-medium">{build.attributes[attribute.id]}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <SummaryBox build={build} archetype={archetype} apBreakdown={apBreakdown} />
    </div>
  )
})

export default ExportView
