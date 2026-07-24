import { useEffect, useState } from 'react'
import { apCostForAttribute } from '../lib/apCost'

const TIER_ROW_STYLES = {
  green: 'bg-green-50 border-green-200',
  yellow: 'bg-yellow-50 border-yellow-200',
  red: 'bg-red-50 border-red-200',
}

// Tier is also shown as text so it doesn't rely on the row tint alone — the green/yellow/red
// background is invisible to some colourblind users.
const TIER_BADGE_STYLES = {
  green: 'border-green-400 text-green-800',
  yellow: 'border-yellow-500 text-yellow-800',
  red: 'border-red-400 text-red-800',
}

export default function AttributeRow({ attribute, start, tier, tierColor, value, modifier = 0, onChange, onAdjust }) {
  const [draft, setDraft] = useState(String(value))

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  function commit(raw) {
    const parsed = Number.parseFloat(raw)
    if (!Number.isFinite(parsed)) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(99, Math.max(start, Math.round(parsed)))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  const apCost = value > start ? apCostForAttribute(tier, start, value) : 0

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded border px-3 py-1.5 ${TIER_ROW_STYLES[tierColor]}`}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span
          className={`shrink-0 rounded border bg-white px-1 text-[10px] font-bold leading-4 ${TIER_BADGE_STYLES[tierColor]}`}
          aria-hidden="true"
        >
          T{tier}
        </span>
        <span className="truncate text-sm font-medium text-slate-800">{attribute.name}</span>
      </span>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-40"
          onClick={() => onAdjust(-1)}
          disabled={value <= start}
          aria-label={`Decrease ${attribute.name} (tier ${tier})`}
        >
          −
        </button>
        <input
          type="number"
          inputMode="numeric"
          className="w-14 rounded border border-slate-300 bg-white py-1 text-center text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          aria-label={`${attribute.name} (tier ${tier})`}
        />
        <button
          type="button"
          className="h-7 w-7 rounded border border-slate-300 bg-white text-sm font-semibold leading-none text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-40"
          onClick={() => onAdjust(1)}
          disabled={value >= 99}
          aria-label={`Increase ${attribute.name} (tier ${tier})`}
        >
          +
        </button>
        {modifier !== 0 && (
          <span className="text-xs text-slate-400">→ {value + modifier}</span>
        )}
      </div>
      <span className="w-16 text-right text-xs text-slate-500">
        {apCost > 0 ? `${apCost} AP` : ''}
      </span>
    </div>
  )
}
