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
      // html-to-image's default style list is every computed property on <html>, which with
      // Tailwind v4's theme means several hundred `--color-*` custom properties get copied
      // onto *every* cloned node (each one's resolved value, not just the name) — with this
      // many attribute rows that inflates the generated SVG enough to hang the browser instead
      // of just producing a PNG. The actual rendered look only depends on the standard
      // properties (color, background-color, etc.), which already hold the fully-resolved
      // value, so the custom properties themselves are redundant here — excluded below.
      const styleProperties = [...window.getComputedStyle(document.documentElement)].filter(
        (prop) => !prop.startsWith('--')
      )
      const dataUrl = await toPng(targetRef.current, {
        backgroundColor: '#0a0a0a',
        pixelRatio: 2,
        includeStyleProperties: styleProperties,
      })
      const now = new Date()
      const date = now.toISOString().slice(0, 10)
      const time = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map((n) => String(n).padStart(2, '0'))
        .join('-')
      const link = document.createElement('a')
      link.download = `fc26-${archetypeId}-${date}-${time}.png`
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
        className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50"
      >
        {isExporting ? 'Exporting…' : 'Export PNG'}
      </button>
      {error && <span className="text-xs text-rose-400">{error}</span>}
    </div>
  )
}
