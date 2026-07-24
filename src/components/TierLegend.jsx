const ITEMS = [
  { swatch: 'bg-green-50 border-green-300', label: 'Tier 1 — key attribute (cheapest)' },
  { swatch: 'bg-yellow-50 border-yellow-300', label: 'Tier 2' },
  { swatch: 'bg-red-50 border-red-300', label: 'Tier 3 (most expensive)' },
]

export default function TierLegend() {
  return (
    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
      {ITEMS.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className={`inline-block h-3 w-3 rounded border ${item.swatch}`} />
          {item.label}
        </span>
      ))}
    </div>
  )
}
