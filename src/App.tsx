import { useState, useMemo } from 'react'
import type { QrType, EmailOptions, WifiOptions, VCardOptions } from './lib/payload'
import {
  buildUrlPayload,
  buildTextPayload,
  buildEmailPayload,
  buildWifiPayload,
  buildVCardPayload,
} from './lib/payload'
import type { RenderOptions } from './lib/qrExport'
import { TypeSelector } from './components/TypeSelector'
import { PayloadForm } from './components/PayloadForm'
import { OptionsPanel } from './components/OptionsPanel'
import type { QrOptions } from './components/OptionsPanel'
import { QrPreview } from './components/QrPreview'
import { ExportBar } from './components/ExportBar'

const DEFAULT_OPTS: QrOptions = {
  size: 320,
  ecl: 'M',
  fg: '#000000',
  bg: '#ffffff',
  margin: 4,
  logoDataUrl: '',
  logoSizeRatio: 0.2,
}

const DEFAULT_WIFI: WifiOptions = { ssid: '', password: '', auth: 'WPA', hidden: false }
const DEFAULT_EMAIL: EmailOptions = { to: '', subject: '', body: '' }
const DEFAULT_VCARD: VCardOptions = { firstName: '', lastName: '' }

export default function App() {
  const [qrType, setQrType] = useState<QrType>('url')
  const [rawValue, setRawValue] = useState('')
  const [emailOpts, setEmailOpts] = useState<EmailOptions>(DEFAULT_EMAIL)
  const [wifiOpts, setWifiOpts] = useState<WifiOptions>(DEFAULT_WIFI)
  const [vcardOpts, setVcardOpts] = useState<VCardOptions>(DEFAULT_VCARD)
  const [qrOpts, setQrOpts] = useState<QrOptions>(DEFAULT_OPTS)

  const payload = useMemo<string>(() => {
    switch (qrType) {
      case 'url': return buildUrlPayload(rawValue)
      case 'text': return buildTextPayload(rawValue)
      case 'email': return buildEmailPayload(emailOpts)
      case 'wifi': return buildWifiPayload(wifiOpts)
      case 'vcard': return buildVCardPayload(vcardOpts)
    }
  }, [qrType, rawValue, emailOpts, wifiOpts, vcardOpts])

  const isEmpty = useMemo(() => {
    if (!payload) return true
    if (qrType === 'email') return !emailOpts.to.trim()
    if (qrType === 'wifi') return !wifiOpts.ssid.trim()
    if (qrType === 'vcard') return !vcardOpts.firstName.trim() && !vcardOpts.lastName.trim()
    return !payload.trim()
  }, [payload, qrType, emailOpts, wifiOpts, vcardOpts])

  const renderOpts: RenderOptions = {
    data: payload,
    size: qrOpts.size,
    ecl: qrOpts.ecl,
    fg: qrOpts.fg,
    bg: qrOpts.bg,
    margin: qrOpts.margin,
    logoDataUrl: qrOpts.logoDataUrl || undefined,
    logoSizeRatio: qrOpts.logoSizeRatio,
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white tracking-tight mb-1">QR Studio</h1>
          <p className="text-zinc-500 text-sm">Client-side QR code generator. Nothing leaves your browser.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Left column: controls */}
          <div className="flex flex-col gap-6">
            {/* Type selector */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">Content type</h2>
              <TypeSelector value={qrType} onChange={setQrType} />
            </section>

            {/* Payload form */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">Content</h2>
              <PayloadForm
                type={qrType}
                rawValue={rawValue}
                onRawChange={setRawValue}
                emailOpts={emailOpts}
                onEmailChange={setEmailOpts}
                wifiOpts={wifiOpts}
                onWifiChange={setWifiOpts}
                vcardOpts={vcardOpts}
                onVcardChange={setVcardOpts}
              />
            </section>

            {/* Options */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">Options</h2>
              <OptionsPanel opts={qrOpts} onChange={setQrOpts} />
            </section>
          </div>

          {/* Right column: preview + export */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">Preview</h2>
              <QrPreview renderOpts={renderOpts} isEmpty={isEmpty} />
            </section>

            <section className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <ExportBar renderOpts={renderOpts} disabled={isEmpty} />
            </section>
          </div>
        </div>

        <footer className="text-center mt-10 text-zinc-700 text-xs">
          All processing happens in your browser. No data is sent to any server.
        </footer>
      </div>
    </div>
  )
}
