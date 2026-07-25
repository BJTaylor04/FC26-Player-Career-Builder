const ITEMS = [
  { tag: 'T1', badge: 'border-emerald-500 text-emerald-400', label: 'key attribute (cheapest)' },
  { tag: 'T2', badge: 'border-amber-500 text-amber-400', label: 'tier 2' },
  { tag: 'T3', badge: 'border-rose-500 text-rose-400', label: 'tier 3 (most expensive)' },
]

export default function TierLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-xs text-neutral-400">
      {ITEMS.map((item) => (
        <span key={item.tag} className="flex items-center gap-1.5">
          <span className={`rounded border bg-neutral-900 px-1 text-[10px] font-bold ${item.badge}`}>
            {item.tag}
          </span>
          {item.label}
        </span>
      ))}
    </div>
  )
}
