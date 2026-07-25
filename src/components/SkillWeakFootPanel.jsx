import { apCostForSkillMoves, apCostForWeakFoot } from '../lib/apCost'

function Stars({ value, cap }) {
  return (
    <span className="text-lg leading-none tracking-tight">
      {Array.from({ length: cap }, (_, i) => (
        <span key={i} className={i < value ? 'text-amber-400' : 'text-neutral-700'}>
          ★
        </span>
      ))}
    </span>
  )
}

function StepperRow({ label, value, start, cap, apCost, onAdjust }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-sm font-medium text-neutral-300">{label}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-neutral-700 bg-neutral-800 text-sm font-semibold leading-none text-neutral-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:opacity-40"
        onClick={() => onAdjust(-1)}
        disabled={value <= start}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <Stars value={value} cap={cap} />
      <button
        type="button"
        className="h-7 w-7 rounded border border-neutral-700 bg-neutral-800 text-sm font-semibold leading-none text-neutral-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 disabled:opacity-40"
        onClick={() => onAdjust(1)}
        disabled={value >= cap}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
      <span className="w-16 text-xs text-neutral-500">{apCost > 0 ? `${apCost} AP` : ''}</span>
    </div>
  )
}

export default function SkillWeakFootPanel({ archetype, skillMoves, weakFoot, onAdjustSkillMoves, onAdjustWeakFoot }) {
  const skillMovesCost = apCostForSkillMoves(archetype.skillMoves.start, skillMoves)
  const weakFootCost = apCostForWeakFoot(archetype.weakFoot.start, weakFoot)

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-2">
      <StepperRow
        label="Skill moves"
        value={skillMoves}
        start={archetype.skillMoves.start}
        cap={archetype.skillMoves.cap}
        apCost={skillMovesCost}
        onAdjust={onAdjustSkillMoves}
      />
      <StepperRow
        label="Weak foot"
        value={weakFoot}
        start={archetype.weakFoot.start}
        cap={archetype.weakFoot.cap}
        apCost={weakFootCost}
        onAdjust={onAdjustWeakFoot}
      />
    </div>
  )
}
