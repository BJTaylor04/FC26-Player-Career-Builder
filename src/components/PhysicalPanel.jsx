function feetInches(heightIn) {
  const feet = Math.floor(heightIn / 12)
  const inches = heightIn % 12
  return `${feet}'${inches}"`
}

function Stepper({ label, value, min, max, unit, display, onAdjust }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 disabled:opacity-40"
        onClick={() => onAdjust(-1)}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <span className="w-28 text-center text-sm text-slate-800">{display ?? `${value} ${unit}`}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 disabled:opacity-40"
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
