import fc26Data from '../../data/fc26-data.json'

function PersonalitySelect({ label, value, otherValue, onChange }) {
  return (
    <label className="flex items-center gap-2 text-sm font-medium text-neutral-300">
      {label}
      <select
        className="rounded border border-neutral-700 bg-neutral-800 px-2 py-1.5 text-sm text-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value || null)}
      >
        <option value="">None</option>
        {fc26Data.personalities.map((personality) => (
          <option key={personality} value={personality} disabled={personality === otherValue}>
            {personality}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function PersonalityPicker({ archetype, personality50, personality25, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <PersonalitySelect
        label="Personality 1 (50%)"
        value={personality50}
        otherValue={personality25}
        onChange={(value) => onChange('50', value)}
      />
      <PersonalitySelect
        label="Personality 2 (25%)"
        value={personality25}
        otherValue={personality50}
        onChange={(value) => onChange('25', value)}
      />
      {archetype.favorablePersonalities.length > 0 && (
        <span className="rounded bg-neutral-800 px-2 py-1 text-xs text-neutral-400">
          Favorable: {archetype.favorablePersonalities.join(', ')}
        </span>
      )}
    </div>
  )
}
