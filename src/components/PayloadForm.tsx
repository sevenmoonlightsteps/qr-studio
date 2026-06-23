import { type ChangeEvent } from 'react'
import type { QrType, WifiAuth, EmailOptions, WifiOptions, VCardOptions } from '../lib/payload'

interface Props {
  type: QrType
  // raw string for url/text
  rawValue: string
  onRawChange: (v: string) => void
  // structured for other types
  emailOpts: EmailOptions
  onEmailChange: (o: EmailOptions) => void
  wifiOpts: WifiOptions
  onWifiChange: (o: WifiOptions) => void
  vcardOpts: VCardOptions
  onVcardChange: (o: VCardOptions) => void
}

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-zinc-400 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  )
}

const inputCls =
  'bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors'

export function PayloadForm({
  type,
  rawValue,
  onRawChange,
  emailOpts,
  onEmailChange,
  wifiOpts,
  onWifiChange,
  vcardOpts,
  onVcardChange,
}: Props) {
  if (type === 'url') {
    return (
      <Field label="URL">
        <input
          className={inputCls}
          type="url"
          placeholder="https://example.com"
          value={rawValue}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onRawChange(e.target.value)}
        />
      </Field>
    )
  }

  if (type === 'text') {
    return (
      <Field label="Text">
        <textarea
          className={`${inputCls} resize-y min-h-[80px]`}
          placeholder="Enter any text..."
          value={rawValue}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onRawChange(e.target.value)}
        />
      </Field>
    )
  }

  if (type === 'email') {
    return (
      <div className="flex flex-col gap-3">
        <Field label="To">
          <input
            className={inputCls}
            type="email"
            placeholder="recipient@example.com"
            value={emailOpts.to}
            onChange={(e) => onEmailChange({ ...emailOpts, to: e.target.value })}
          />
        </Field>
        <Field label="Subject (optional)">
          <input
            className={inputCls}
            type="text"
            placeholder="Hello!"
            value={emailOpts.subject ?? ''}
            onChange={(e) => onEmailChange({ ...emailOpts, subject: e.target.value })}
          />
        </Field>
        <Field label="Body (optional)">
          <textarea
            className={`${inputCls} resize-y min-h-[60px]`}
            placeholder="Message body..."
            value={emailOpts.body ?? ''}
            onChange={(e) => onEmailChange({ ...emailOpts, body: e.target.value })}
          />
        </Field>
      </div>
    )
  }

  if (type === 'wifi') {
    return (
      <div className="flex flex-col gap-3">
        <Field label="SSID">
          <input
            className={inputCls}
            type="text"
            placeholder="Network name"
            value={wifiOpts.ssid}
            onChange={(e) => onWifiChange({ ...wifiOpts, ssid: e.target.value })}
          />
        </Field>
        <Field label="Security">
          <select
            className={inputCls}
            value={wifiOpts.auth}
            onChange={(e) => onWifiChange({ ...wifiOpts, auth: e.target.value as WifiAuth })}
          >
            <option value="WPA">WPA/WPA2</option>
            <option value="WEP">WEP</option>
            <option value="nopass">None</option>
          </select>
        </Field>
        {wifiOpts.auth !== 'nopass' && (
          <Field label="Password">
            <input
              className={inputCls}
              type="text"
              placeholder="Network password"
              value={wifiOpts.password}
              onChange={(e) => onWifiChange({ ...wifiOpts, password: e.target.value })}
            />
          </Field>
        )}
        <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            className="accent-violet-500"
            checked={wifiOpts.hidden ?? false}
            onChange={(e) => onWifiChange({ ...wifiOpts, hidden: e.target.checked })}
          />
          Hidden network
        </label>
      </div>
    )
  }

  // vcard
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name">
          <input
            className={inputCls}
            type="text"
            placeholder="Jane"
            value={vcardOpts.firstName}
            onChange={(e) => onVcardChange({ ...vcardOpts, firstName: e.target.value })}
          />
        </Field>
        <Field label="Last name">
          <input
            className={inputCls}
            type="text"
            placeholder="Doe"
            value={vcardOpts.lastName}
            onChange={(e) => onVcardChange({ ...vcardOpts, lastName: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Organization (optional)">
        <input
          className={inputCls}
          type="text"
          placeholder="ACME Corp"
          value={vcardOpts.org ?? ''}
          onChange={(e) => onVcardChange({ ...vcardOpts, org: e.target.value })}
        />
      </Field>
      <Field label="Phone (optional)">
        <input
          className={inputCls}
          type="tel"
          placeholder="+1 555 000 0000"
          value={vcardOpts.phone ?? ''}
          onChange={(e) => onVcardChange({ ...vcardOpts, phone: e.target.value })}
        />
      </Field>
      <Field label="Email (optional)">
        <input
          className={inputCls}
          type="email"
          placeholder="jane@example.com"
          value={vcardOpts.email ?? ''}
          onChange={(e) => onVcardChange({ ...vcardOpts, email: e.target.value })}
        />
      </Field>
      <Field label="Website (optional)">
        <input
          className={inputCls}
          type="url"
          placeholder="https://jane.example.com"
          value={vcardOpts.url ?? ''}
          onChange={(e) => onVcardChange({ ...vcardOpts, url: e.target.value })}
        />
      </Field>
      <Field label="Address (optional)">
        <input
          className={inputCls}
          type="text"
          placeholder="123 Main St, City"
          value={vcardOpts.address ?? ''}
          onChange={(e) => onVcardChange({ ...vcardOpts, address: e.target.value })}
        />
      </Field>
    </div>
  )
}
