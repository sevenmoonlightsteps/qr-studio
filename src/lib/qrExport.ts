/**
 * QR rendering helpers: PNG via canvas (qrcode lib) and SVG path export.
 * Center logo compositing is done via canvas after QR render.
 */
import QRCode from 'qrcode'
import type { QRCodeToDataURLOptions } from 'qrcode'
import type { ErrorCorrectionLevel } from './payload'

export interface RenderOptions {
  data: string
  size: number
  ecl: ErrorCorrectionLevel
  fg: string
  bg: string
  margin: number
  logoDataUrl?: string
  logoSizeRatio?: number // logo width as fraction of QR size, default 0.2
}

function eclToQrcodeLevel(ecl: ErrorCorrectionLevel): QRCodeToDataURLOptions['errorCorrectionLevel'] {
  return ecl as QRCodeToDataURLOptions['errorCorrectionLevel']
}

/**
 * Render QR to a data URL (PNG) using an off-screen canvas.
 * If logoDataUrl is provided, composites the logo centered on the QR.
 */
export async function renderToPngDataUrl(opts: RenderOptions): Promise<string> {
  const { data, size, ecl, fg, bg, margin, logoDataUrl, logoSizeRatio = 0.2 } = opts

  const qrDataUrl = await QRCode.toDataURL(data, {
    width: size,
    margin,
    color: { dark: fg, light: bg },
    errorCorrectionLevel: eclToQrcodeLevel(ecl),
  })

  if (!logoDataUrl) return qrDataUrl

  // Composite logo on a canvas
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) { resolve(qrDataUrl); return }

    const qrImg = new Image()
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 0, 0, size, size)

      const logo = new Image()
      logo.onload = () => {
        const logoSize = Math.floor(size * logoSizeRatio)
        const x = Math.floor((size - logoSize) / 2)
        const y = Math.floor((size - logoSize) / 2)
        // White padding behind logo
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x - 2, y - 2, logoSize + 4, logoSize + 4)
        ctx.drawImage(logo, x, y, logoSize, logoSize)
        resolve(canvas.toDataURL('image/png'))
      }
      logo.onerror = reject
      logo.src = logoDataUrl
    }
    qrImg.onerror = reject
    qrImg.src = qrDataUrl
  })
}

/**
 * Generate QR SVG string using qrcode's built-in SVG output.
 * Note: logo overlay in SVG is not supported (use PNG export with logo).
 */
export async function renderToSvgString(opts: RenderOptions): Promise<string> {
  const { data, size, ecl, fg, bg, margin } = opts
  return QRCode.toString(data, {
    type: 'svg',
    width: size,
    margin,
    color: { dark: fg, light: bg },
    errorCorrectionLevel: eclToQrcodeLevel(ecl),
  })
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function exportPng(opts: RenderOptions, filename = 'qr-code.png'): Promise<void> {
  const dataUrl = await renderToPngDataUrl(opts)
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  downloadBlob(filename, blob)
}

export async function exportSvg(opts: RenderOptions, filename = 'qr-code.svg'): Promise<void> {
  const svg = await renderToSvgString(opts)
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  downloadBlob(filename, blob)
}

export async function copyPngToClipboard(opts: RenderOptions): Promise<void> {
  const dataUrl = await renderToPngDataUrl(opts)
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
}
