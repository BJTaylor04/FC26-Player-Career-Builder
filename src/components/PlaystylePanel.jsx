import fc26Data from '../../data/fc26-data.json'
import { isPlaystyleAvailable } from '../lib/playstyleRules'

const GROUP_ORDER = ['All', 'Heartbeat', 'Maverick', 'Virtuoso', 'Not Available with this Archetype']

// Bucketed by the archetype's section rule, not by the currently-selected personalities —
// the grouping itself is stable; only which pills are greyed out changes as personalities change.
function bucketForRule(rule) {
  if (rule === 'All') return 'All'
  if (rule.startsWith('Heartbeat')) return 'Heartbeat'
  if (rule.startsWith('Maverick')) return 'Maverick'
  if (rule.startsWith('Virtuoso')) return 'Virtuoso'
  return 'Not Available with this Archetype'
}

export default function PlaystylePanel({ archetype, personality50, personality25, selectedIds, onToggle }) {
  const byGroup = new Map(GROUP_ORDER.map((group) => [group, []]))
  for (const playstyle of fc26Data.playstyles) {
    const rule = playstyle.availability[archetype.section]
    byGroup.get(bucketForRule(rule)).push({ ...playstyle, rule })
  }

  const atMax = selectedIds.length >= fc26Data.maxPlaystyles

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium text-neutral-400">
        {selectedIds.length} / {fc26Data.maxPlaystyles} selected
      </p>
      {GROUP_ORDER.filter((group) => byGroup.get(group).length > 0).map((group) => (
        <div key={group}>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-neutral-500">{group}</h4>
          <div className="flex flex-wrap gap-2">
            {byGroup.get(group).map((playstyle) => {
              const isSelected = selectedIds.includes(playstyle.id)
              const isAvailable = isPlaystyleAvailable(playstyle.rule, personality50, personality25)
              const disabled = !isAvailable || (!isSelected && atMax)
              const title = isAvailable
                ? playstyle.description
                : `${playstyle.description} — requires ${playstyle.rule === 'None' ? 'an archetype this isn’t available for' : playstyle.rule}`

              return (
                <button
                  key={playstyle.id}
                  type="button"
                  title={title}
                  disabled={disabled}
                  onClick={() => onToggle(playstyle.id)}
                  aria-pressed={isSelected}
                  className={`rounded-full border px-3 py-1 text-xs font-medium disabled:opacity-40 ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : 'border-neutral-700 bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {playstyle.name}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
