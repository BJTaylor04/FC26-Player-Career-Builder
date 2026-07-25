import fc26Data from '../../data/fc26-data.json'

export default function ApSummary({ apBreakdown }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-400">
      <span>
        Attributes: <strong className="text-neutral-200">{apBreakdown.attributes}</strong> AP
      </span>
      <span>
        Skill moves: <strong className="text-neutral-200">{apBreakdown.skillMoves}</strong> AP
      </span>
      <span>
        Weak foot: <strong className="text-neutral-200">{apBreakdown.weakFoot}</strong> AP
      </span>
      <span className="font-semibold text-neutral-100">Total: {apBreakdown.total} AP</span>
      <span className="text-neutral-500">
        No hard limit enforced. The practical maximum appears to be around {fc26Data.meta.apSoftCap} AP.
      </span>
    </div>
  )
}
