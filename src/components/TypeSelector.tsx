import type { QrType } from '../lib/payload'

interface Props {
  value: QrType
  onChange: (t: QrType) => void
}

const TYPES: { value: QrType; label: string }[] = [
  { value: 'url', label: 'URL' },
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'wifi', label: 'WiFi' },
  { value: 'vcard', label: 'vCard' },
]

export function TypeSelector({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {TYPES.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            value === t.value
              ? 'bg-violet-600 border-violet-600 text-white'
              : 'border-zinc-600 text-zinc-300 hover:border-violet-400 hover:text-violet-300'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
