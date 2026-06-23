import { useEffect, useRef, useState } from 'react'
import type { RenderOptions } from '../lib/qrExport'
import { renderToPngDataUrl } from '../lib/qrExport'

interface Props {
  renderOpts: RenderOptions
  isEmpty: boolean
}

export function QrPreview({ renderOpts, isEmpty }: Props) {
  const [dataUrl, setDataUrl] = useState<string>('')
  const [error, setError] = useState<string>('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (isEmpty) {
      setDataUrl('')
      setError('')
      return
    }

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const url = await renderToPngDataUrl(renderOpts)
        setDataUrl(url)
        setError('')
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Render failed')
      }
    }, 150)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [renderOpts, isEmpty])

  if (isEmpty) {
    return (
      <div className="flex items-center justify-center w-full aspect-square max-w-[320px] mx-auto border-2 border-dashed border-zinc-700 rounded-2xl text-zinc-600 text-sm">
        Enter content to generate QR
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center w-full aspect-square max-w-[320px] mx-auto border border-red-800 bg-red-950/30 rounded-2xl text-red-400 text-sm px-4 text-center">
        {error}
      </div>
    )
  }

  if (!dataUrl) {
    return (
      <div className="flex items-center justify-center w-full aspect-square max-w-[320px] mx-auto border border-zinc-800 rounded-2xl">
        <span className="text-zinc-600 text-sm animate-pulse">Generating...</span>
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-center w-full rounded-2xl overflow-hidden border border-zinc-800 p-4 max-w-[320px] mx-auto"
      style={{ background: renderOpts.bg }}
    >
      <img
        src={dataUrl}
        alt="QR Code"
        className="w-full h-auto block"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  )
}
