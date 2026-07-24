export default function ApSummary({ apBreakdown }) {
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-slate-200 bg-white/95 px-4 py-2 text-sm text-slate-700 shadow-sm backdrop-blur">
      <span>
        Attributes: <strong>{apBreakdown.attributes}</strong> AP
      </span>
      <span>
        Skill moves: <strong>{apBreakdown.skillMoves}</strong> AP
      </span>
      <span>
        Weak foot: <strong>{apBreakdown.weakFoot}</strong> AP
      </span>
      <span className="font-semibold">Total: {apBreakdown.total} AP</span>
      <span className="text-xs text-slate-400">
        No hard limit enforced. The practical maximum appears to be around 1200 AP.
      </span>
    </div>
  )
}
