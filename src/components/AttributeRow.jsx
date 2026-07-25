import { useEffect, useRef, useState } from 'react'
import fc26Data from '../../data/fc26-data.json'
import { apCostForAttribute } from '../lib/apCost'

const ATTRIBUTE_MAX = fc26Data.meta.attributeMax

// Tier is shown as both colour (label text) and a text badge, so cost tier doesn't depend on
// colour vision alone. The bar is deliberately a single neutral colour for every tier — it
// represents the attribute's *value*, and a tier-coloured bar reads as "this stat is high/low"
// rather than "this tier is cheap/expensive", which is backwards.
const TIER_STYLES = {
  green: { text: 'text-emerald-400', badge: 'border-emerald-500 text-emerald-400' },
  yellow: { text: 'text-amber-400', badge: 'border-amber-500 text-amber-400' },
  red: { text: 'text-rose-400', badge: 'border-rose-500 text-rose-400' },
}
const BAR_COLOR = 'bg-neutral-400'

export default function AttributeRow({ attribute, start, tier, tierColor, value, modifier = 0, onChange }) {
  const [draft, setDraft] = useState(String(value))
  const inputRef = useRef(null)

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  function commit(raw) {
    const parsed = Number.parseFloat(raw)
    if (!Number.isFinite(parsed)) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(ATTRIBUTE_MAX, Math.max(start, Math.round(parsed)))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  // Typing only commits on blur/Enter, so a partial number like "9" (on the way to "90")
  // isn't clamped mid-keystroke. The native spinner arrows and up/down keys are a single
  // atomic action, though, and fire a real 'change' event immediately — React's onChange is
  // actually the 'input' event, so that native event is wired up directly here to commit
  // spinner/arrow-key nudges right away instead of leaving the AP total stale until blur.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    function handleNativeChange(event) {
      commit(event.target.value)
    }
    el.addEventListener('change', handleNativeChange)
    return () => el.removeEventListener('change', handleNativeChange)
  })

  const apCost = value > start ? apCostForAttribute(tier, start, value) : 0
  const styles = TIER_STYLES[tierColor]
  const barPct = Math.max(4, Math.round((value / ATTRIBUTE_MAX) * 100))

  return (
    <div className="py-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            className={`shrink-0 rounded border bg-neutral-950 px-1 text-[9px] font-bold leading-4 ${styles.badge}`}
            aria-hidden="true"
          >
            T{tier}
          </span>
          <span className={`truncate text-sm ${styles.text}`}>{attribute.name}</span>
        </span>
        <div className="flex shrink-0 items-center gap-2">
          {modifier !== 0 && <span className="text-[10px] text-neutral-500">→ {value + modifier}</span>}
          {apCost > 0 && <span className="text-[10px] text-neutral-500">{apCost} AP</span>}
          <input
            ref={inputRef}
            type="number"
            inputMode="numeric"
            min={start}
            max={ATTRIBUTE_MAX}
            step={1}
            className="w-12 rounded border-0 bg-transparent text-right text-sm font-semibold text-neutral-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-blue-400"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={(event) => commit(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            aria-label={`${attribute.name} (tier ${tier})`}
          />
        </div>
      </div>
      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-800">
        <div className={`h-full rounded-full ${BAR_COLOR}`} style={{ width: `${barPct}%` }} />
      </div>
    </div>
  )
}
