import fc26Data from '../../data/fc26-data.json'

const SECTION_LABELS = { Defender: 'Defenders', Midfielder: 'Midfielders', Forward: 'Forwards' }
const SECTION_ORDER = ['Defender', 'Midfielder', 'Forward']

const archetypesBySection = SECTION_ORDER.map((section) => ({
  section,
  archetypes: fc26Data.archetypes
    .filter((a) => a.section === section)
    .sort((a, b) => a.order - b.order),
}))

const CONFIRM_MESSAGE =
  'Changing archetype will reset all attributes to their starting values and clear all spent AP. Continue?'

export default function ArchetypeSelect({ archetypeId, onChange }) {
  function handleChange(event) {
    const nextId = event.target.value
    if (nextId === archetypeId) return

    if (window.confirm(CONFIRM_MESSAGE)) {
      onChange(nextId)
    } else {
      // Revert the native select back — React won't re-render to do this for us
      // since the controlled value prop hasn't changed.
      event.target.value = archetypeId
    }
  }

  return (
    <label className="flex items-center gap-2 text-sm font-medium text-neutral-300">
      <span className="sr-only">Archetype</span>
      <select
        className="rounded border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
        value={archetypeId}
        onChange={handleChange}
      >
        {archetypesBySection.map(({ section, archetypes }) => (
          <optgroup key={section} label={SECTION_LABELS[section]}>
            {archetypes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  )
}
