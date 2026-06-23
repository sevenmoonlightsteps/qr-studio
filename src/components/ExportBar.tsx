import { useState } from 'react'
import type { RenderOptions } from '../lib/qrExport'
import { exportPng, exportSvg, copyPngToClipboard } from '../lib/qrExport'

interface Props {
  renderOpts: RenderOptions
  disabled: boolean
}

export function ExportBar({ renderOpts, disabled }: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await copyPngToClipboard(renderOpts)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback: clipboard API not available (non-HTTPS, unsupported browser)
      alert('Clipboard not available in this context.')
    }
  }

  const btnCls = `px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed`
  const primary = `${btnCls} bg-violet-600 hover:bg-violet-500 text-white`
  const secondary = `${btnCls} bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200`

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <button
        className={primary}
        disabled={disabled}
        onClick={() => exportPng(renderOpts)}
      >
        Export PNG
      </button>
      <button
        className={secondary}
        disabled={disabled}
        onClick={() => exportSvg(renderOpts)}
      >
        Export SVG
      </button>
      <button
        className={secondary}
        disabled={disabled}
        onClick={handleCopy}
      >
        {copied ? 'Copied!' : 'Copy to clipboard'}
      </button>
    </div>
  )
}
