function feetInches(heightIn) {
  const feet = Math.floor(heightIn / 12)
  const inches = heightIn % 12
  return `${feet}'${inches}"`
}

function Stepper({ label, value, min, max, unit, display, onAdjust }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-neutral-300">{label}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-neutral-700 bg-neutral-800 text-sm font-semibold leading-none text-neutral-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:opacity-40"
        onClick={() => onAdjust(-1)}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <span className="w-28 text-center text-sm text-neutral-100">{display ?? `${value} ${unit}`}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-neutral-700 bg-neutral-800 text-sm font-semibold leading-none text-neutral-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:opacity-40"
        onClick={() => onAdjust(1)}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
    </div>
  )
}

export default function PhysicalPanel({ archetype, heightIn, weightLb, onAdjustHeight, onAdjustWeight }) {
  return (
    <div className="flex flex-wrap gap-6">
      <Stepper
        label="Height"
        value={heightIn}
        min={archetype.height.min}
        max={archetype.height.max}
        display={`${heightIn} in (${feetInches(heightIn)})`}
        onAdjust={onAdjustHeight}
      />
      <Stepper
        label="Weight"
        value={weightLb}
        min={archetype.weight.min}
        max={archetype.weight.max}
        unit="lb"
        onAdjust={onAdjustWeight}
      />
    </div>
  )
}
