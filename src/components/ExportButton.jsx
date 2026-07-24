import { useState } from 'react'
import { toPng } from 'html-to-image'

export default function ExportButton({ targetRef, archetypeId }) {
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState(null)

  async function handleExport() {
    if (!targetRef.current) return
    setIsExporting(true)
    setError(null)
    try {
      const dataUrl = await toPng(targetRef.current, { backgroundColor: '#f8fafc', pixelRatio: 2 })
      const date = new Date().toISOString().slice(0, 10)
      const link = document.createElement('a')
      link.download = `fc26-${archetypeId}-${date}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      setError('Export failed — please try again.')
      console.error('PNG export failed', err)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        className="rounded bg-slate-800 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {isExporting ? 'Exporting…' : 'Export PNG'}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  )
}
