import { useEffect, useState } from 'react'
import { apCostForAttribute } from '../lib/apCost'

export default function SpecialistCard({ specialist, archetype, attributeNameById, attributes, isSelected, onSelect, onMeetRequirements }) {
  const [apAdded, setApAdded] = useState(null)

  useEffect(() => {
    if (!isSelected) setApAdded(null)
  }, [isSelected])

  const requirementStatuses = specialist.requirements.map((req) => ({
    ...req,
    current: attributes[req.attribute],
    met: attributes[req.attribute] >= req.value,
  }))
  const allMet = requirementStatuses.every((r) => r.met)

  function handleMeetRequirements() {
    const added = requirementStatuses
      .filter((r) => !r.met)
      .reduce((sum, r) => {
        const { tier } = archetype.attributes[r.attribute]
        return sum + apCostForAttribute(tier, r.current, r.value)
      }, 0)
    onMeetRequirements(specialist.requirements)
    setApAdded(added)
  }

  return (
    <div
      className={`rounded border bg-white p-3 ${
        isSelected ? 'border-blue-400 ring-2 ring-blue-200' : 'border-slate-200'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(specialist.id)}
        className="w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        aria-pressed={isSelected}
        aria-label={`${isSelected ? 'Deselect' : 'Select'} specialist: ${specialist.name}, ${specialist.perk.name}`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="font-semibold text-slate-800">{specialist.name}</span>
          {isSelected && !allMet && (
            <span className="shrink-0 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-700">
              Requirements not met
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500">{specialist.playerExample}</p>
        <p className="mt-1.5 text-sm font-medium text-slate-800">{specialist.perk.name}</p>
        <p className="text-xs text-slate-600">{specialist.perk.description}</p>
      </button>

      <ul className="mt-2 space-y-0.5 text-xs">
        {requirementStatuses.map((r) => (
          <li key={r.attribute} className={r.met ? 'text-green-700' : 'text-red-600'}>
            {r.met ? '✓' : '✗'} {attributeNameById[r.attribute]}{' '}
            {r.met ? r.value : `${r.current} / ${r.value}`}
          </li>
        ))}
      </ul>

      {isSelected && !allMet && (
        <div className="mt-2">
          <button
            type="button"
            onClick={handleMeetRequirements}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700"
          >
            Set attributes to meet this
          </button>
        </div>
      )}
      {isSelected && apAdded != null && (
        <p className="mt-2 text-xs text-slate-500">Raised attributes to meet requirements (+{apAdded} AP)</p>
      )}
    </div>
  )
}
