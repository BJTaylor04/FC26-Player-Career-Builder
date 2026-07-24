import { apCostForSkillMoves, apCostForWeakFoot } from '../lib/apCost'

function Stars({ value, cap }) {
  return (
    <span className="text-lg leading-none tracking-tight">
      {Array.from({ length: cap }, (_, i) => (
        <span key={i} className={i < value ? 'text-amber-500' : 'text-slate-300'}>
          ★
        </span>
      ))}
    </span>
  )
}

function StepperRow({ label, value, start, cap, apCost, onAdjust }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-sm font-medium text-slate-700">{label}</span>
      <button
        type="button"
        className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 disabled:opacity-40"
        onClick={() => onAdjust(-1)}
        disabled={value <= start}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <Stars value={value} cap={cap} />
      <button
        type="button"
        className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 disabled:opacity-40"
        onClick={() => onAdjust(1)}
        disabled={value >= cap}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
      <span className="w-16 text-xs text-slate-500">{apCost > 0 ? `${apCost} AP` : ''}</span>
    </div>
  )
}

export default function SkillWeakFootPanel({ archetype, skillMoves, weakFoot, onAdjustSkillMoves, onAdjustWeakFoot }) {
  const skillMovesCost = apCostForSkillMoves(archetype.skillMoves.start, skillMoves)
  const weakFootCost = apCostForWeakFoot(archetype.weakFoot.start, weakFoot)

  return (
    <div className="space-y-2">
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
