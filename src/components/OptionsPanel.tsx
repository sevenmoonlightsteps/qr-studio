import type { ChangeEvent } from 'react'
import type { ErrorCorrectionLevel } from '../lib/payload'

export interface QrOptions {
  size: number
  ecl: ErrorCorrectionLevel
  fg: string
  bg: string
  margin: number
  logoDataUrl: string
  logoSizeRatio: number
}

interface Props {
  opts: QrOptions
  onChange: (o: QrOptions) => void
}

const inputCls =
  'bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-violet-500 transition-colors'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  )
}

export function OptionsPanel({ opts, onChange }: Props) {
  function set<K extends keyof QrOptions>(key: K, value: QrOptions[K]) {
    onChange({ ...opts, [key]: value })
  }

  function handleLogoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      set('logoDataUrl', (ev.target?.result as string) ?? '')
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label={`Size (${opts.size}px)`}>
          <input
            type="range"
            min={64}
            max={1024}
            step={16}
            value={opts.size}
            onChange={(e) => set('size', Number(e.target.value))}
            className="accent-violet-500"
          />
        </Field>
        <Field label={`Quiet zone (${opts.margin})`}>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={opts.margin}
            onChange={(e) => set('margin', Number(e.target.value))}
            className="accent-violet-500"
          />
        </Field>
      </div>

      <Field label="Error correction">
        <select
          className={inputCls}
          value={opts.ecl}
          onChange={(e) => set('ecl', e.target.value as ErrorCorrectionLevel)}
        >
          <option value="L">L - Low (7%)</option>
          <option value="M">M - Medium (15%)</option>
          <option value="Q">Q - Quartile (25%)</option>
          <option value="H">H - High (30%)</option>
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Foreground">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={opts.fg}
              onChange={(e) => set('fg', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border border-zinc-700 bg-transparent"
            />
            <input
              className={`${inputCls} flex-1 font-mono`}
              type="text"
              value={opts.fg}
              maxLength={7}
              onChange={(e) => set('fg', e.target.value)}
            />
          </div>
        </Field>
        <Field label="Background">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={opts.bg}
              onChange={(e) => set('bg', e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border border-zinc-700 bg-transparent"
            />
            <input
              className={`${inputCls} flex-1 font-mono`}
              type="text"
              value={opts.bg}
              maxLength={7}
              onChange={(e) => set('bg', e.target.value)}
            />
          </div>
        </Field>
      </div>

      <Field label="Center logo (optional)">
        <div className="flex flex-col gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="text-sm text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-zinc-700 file:text-zinc-200 file:text-sm file:cursor-pointer hover:file:bg-zinc-600"
          />
          {opts.logoDataUrl && (
            <div className="flex items-center gap-3">
              <img src={opts.logoDataUrl} alt="Logo preview" className="w-10 h-10 object-contain rounded border border-zinc-700" />
              <div className="flex flex-col gap-1 flex-1">
                <span className="text-xs text-zinc-400">Logo size: {Math.round(opts.logoSizeRatio * 100)}%</span>
                <input
                  type="range"
                  min={10}
                  max={35}
                  step={1}
                  value={Math.round(opts.logoSizeRatio * 100)}
                  onChange={(e) => set('logoSizeRatio', Number(e.target.value) / 100)}
                  className="accent-violet-500"
                />
              </div>
              <button
                onClick={() => set('logoDataUrl', '')}
                className="text-xs text-zinc-500 hover:text-red-400 transition-colors"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </Field>
    </div>
  )
}
