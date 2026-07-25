import fc26Data from '../../data/fc26-data.json'

const playstylesById = Object.fromEntries(fc26Data.playstyles.map((p) => [p.id, p]))

// Shared by the (dark) live app and the (light, for legible standalone sharing) PNG export
// view — `dark` picks which palette to render with, everything else stays identical.
const THEMES = {
  dark: {
    panel: 'border-neutral-800 bg-neutral-900',
    heading: 'text-neutral-200',
    text: 'text-neutral-300',
    muted: 'text-neutral-500',
    strong: 'text-neutral-100',
    flag: 'bg-amber-500/20 text-amber-400',
  },
  light: {
    panel: 'border-slate-200 bg-white',
    heading: 'text-slate-800',
    text: 'text-slate-700',
    muted: 'text-slate-400',
    strong: 'text-slate-900',
    flag: 'bg-amber-100 text-amber-700',
  },
}

export default function SummaryBox({ build, archetype, apBreakdown, dark = true }) {
  const c = THEMES[dark ? 'dark' : 'light']
  const specialist = fc26Data.specialists.find((s) => s.id === build.specialistId) ?? null
  const specialistMet =
    specialist && specialist.requirements.every((r) => build.attributes[r.attribute] >= r.value)

  const selectedPlaystyles = build.playstyleIds
    .map((id) => playstylesById[id])
    .filter(Boolean)

  return (
    <div className={`space-y-4 rounded border p-4 ${c.panel}`}>
      <div>
        <h3 className={`text-sm font-semibold ${c.heading}`}>Signature perks</h3>
        <p className={`text-sm ${c.text}`}>
          Level 10 — {archetype.sigPerkLvl10.name}: {archetype.sigPerkLvl10.description}
        </p>
        <p className={`text-sm ${c.text}`}>
          Level 25 — {archetype.sigPerkLvl25.name}: {archetype.sigPerkLvl25.description}
        </p>
      </div>

      {specialist && (
        <div>
          <h3 className={`text-sm font-semibold ${c.heading}`}>Specialist perk</h3>
          <p className={`text-sm ${c.text}`}>
            {specialist.name} — {specialist.perk.name}: {specialist.perk.description}
            {!specialistMet && (
              <span className={`ml-2 rounded px-1.5 py-0.5 text-xs font-medium ${c.flag}`}>
                Requirements not met
              </span>
            )}
          </p>
        </div>
      )}

      <div>
        <h3 className={`text-sm font-semibold ${c.heading}`}>
          Playstyles {selectedPlaystyles.length > 0 && `(${selectedPlaystyles.length})`}
        </h3>
        {selectedPlaystyles.length === 0 ? (
          <p className={`text-sm ${c.muted}`}>None selected</p>
        ) : (
          <ul className="space-y-1">
            {selectedPlaystyles.map((playstyle) => (
              <li key={playstyle.id} className={`text-sm ${c.text}`}>
                {playstyle.description} <span className="font-medium">({playstyle.name})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className={`text-sm font-semibold ${c.heading}`}>AP total</h3>
        <p className={`text-sm ${c.text}`}>Attributes: {apBreakdown.attributes} AP</p>
        <p className={`text-sm ${c.text}`}>Skill moves: {apBreakdown.skillMoves} AP</p>
        <p className={`text-sm ${c.text}`}>Weak foot: {apBreakdown.weakFoot} AP</p>
        <p className={`text-sm font-semibold ${c.strong}`}>Total: {apBreakdown.total} AP</p>
        <p className={`text-xs ${c.muted}`}>
          No hard limit enforced. The practical maximum appears to be around {fc26Data.meta.apSoftCap} AP.
        </p>
      </div>
    </div>
  )
}
