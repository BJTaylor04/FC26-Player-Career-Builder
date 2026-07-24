import fc26Data from '../../data/fc26-data.json'
import { availablePlaystyles } from '../lib/playstyleRules'

const TYPE_ORDER = ['Ball Control', 'Defending', 'Finishing', 'Passing', 'Physical']

export default function PlaystylePanel({ archetype, personality50, personality25, selectedIds, onToggle }) {
  if (!personality50 || !personality25) {
    return (
      <p className="text-sm text-slate-500">Select both personalities to see available playstyles.</p>
    )
  }

  const available = availablePlaystyles(archetype.section, personality50, personality25, fc26Data)
  const byType = new Map(TYPE_ORDER.map((type) => [type, []]))
  for (const playstyle of available) {
    byType.get(playstyle.type)?.push(playstyle)
  }

  const atMax = selectedIds.length >= fc26Data.maxPlaystyles

  return (
    <div className="space-y-4">
      <p className="text-xs font-medium text-slate-600">
        {selectedIds.length} / {fc26Data.maxPlaystyles} selected
      </p>
      {TYPE_ORDER.filter((type) => byType.get(type).length > 0).map((type) => (
        <div key={type}>
          <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{type}</h4>
          <div className="flex flex-wrap gap-2">
            {byType.get(type).map((playstyle) => {
              const isSelected = selectedIds.includes(playstyle.id)
              return (
                <button
                  key={playstyle.id}
                  type="button"
                  title={playstyle.description}
                  disabled={!isSelected && atMax}
                  onClick={() => onToggle(playstyle.id)}
                  aria-pressed={isSelected}
                  className={`rounded-full border px-3 py-1 text-xs font-medium disabled:opacity-40 ${
                    isSelected
                      ? 'border-blue-400 bg-blue-100 text-blue-800'
                      : 'border-slate-300 bg-white text-slate-700'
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
