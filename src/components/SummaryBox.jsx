import fc26Data from '../../data/fc26-data.json'

const playstylesById = Object.fromEntries(fc26Data.playstyles.map((p) => [p.id, p]))

export default function SummaryBox({ build, archetype, apBreakdown }) {
  const specialist = fc26Data.specialists.find((s) => s.id === build.specialistId) ?? null
  const specialistMet =
    specialist && specialist.requirements.every((r) => build.attributes[r.attribute] >= r.value)

  const selectedPlaystyles = build.playstyleIds
    .map((id) => playstylesById[id])
    .filter(Boolean)

  return (
    <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-800">Signature perks</h3>
        <p className="text-sm text-slate-700">
          Level 10 — {archetype.sigPerkLvl10.name}: {archetype.sigPerkLvl10.description}
        </p>
        <p className="text-sm text-slate-700">
          Level 25 — {archetype.sigPerkLvl25.name}: {archetype.sigPerkLvl25.description}
        </p>
      </div>

      {specialist && (
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Specialist perk</h3>
          <p className="text-sm text-slate-700">
            {specialist.name} — {specialist.perk.name}: {specialist.perk.description}
            {!specialistMet && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-700">
                Requirements not met
              </span>
            )}
          </p>
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-slate-800">
          Playstyles {selectedPlaystyles.length > 0 && `(${selectedPlaystyles.length})`}
        </h3>
        {selectedPlaystyles.length === 0 ? (
          <p className="text-sm text-slate-500">None selected</p>
        ) : (
          <ul className="space-y-1">
            {selectedPlaystyles.map((playstyle) => (
              <li key={playstyle.id} className="text-sm text-slate-700">
                <span className="font-medium">{playstyle.name}</span> ({playstyle.type}) —{' '}
                {playstyle.description}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-slate-800">AP total</h3>
        <p className="text-sm text-slate-700">Attributes: {apBreakdown.attributes} AP</p>
        <p className="text-sm text-slate-700">Skill moves: {apBreakdown.skillMoves} AP</p>
        <p className="text-sm text-slate-700">Weak foot: {apBreakdown.weakFoot} AP</p>
        <p className="text-sm font-semibold text-slate-900">Total: {apBreakdown.total} AP</p>
        <p className="text-xs text-slate-400">
          No hard limit enforced. The practical maximum appears to be around 1200 AP.
        </p>
      </div>
    </div>
  )
}
