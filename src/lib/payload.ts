/**
 * Pure payload builders for QR content types.
 * Each builder returns a string ready to encode.
 * No side effects; easy to unit-test.
 */

export type QrType = 'url' | 'text' | 'email' | 'wifi' | 'vcard'

export type WifiAuth = 'WPA' | 'WEP' | 'nopass'

export interface WifiOptions {
  ssid: string
  password: string
  auth: WifiAuth
  hidden?: boolean
}

export interface EmailOptions {
  to: string
  subject?: string
  body?: string
}

export interface VCardOptions {
  firstName: string
  lastName: string
  org?: string
  phone?: string
  email?: string
  url?: string
  address?: string
}

/** Escape special chars in WiFi/vCard strings per spec. */
function escapeWifi(value: string): string {
  return value.replace(/[\\;,"]/g, (c) => `\\${c}`)
}

export function buildUrlPayload(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ''
  // Prepend https:// if no scheme provided
  if (!/^[a-zA-Z][a-zA-Z0-9+\-.]*:\/\//.test(trimmed)) {
    return `https://${trimmed}`
  }
  return trimmed
}

export function buildTextPayload(text: string): string {
  return text
}

export function buildEmailPayload(opts: EmailOptions): string {
  const { to, subject, body } = opts
  const params: string[] = []
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`)
  if (body) params.push(`body=${encodeURIComponent(body)}`)
  return params.length > 0 ? `mailto:${to}?${params.join('&')}` : `mailto:${to}`
}

export function buildWifiPayload(opts: WifiOptions): string {
  const { ssid, password, auth, hidden = false } = opts
  const s = escapeWifi(ssid)
  const p = escapeWifi(password)
  const h = hidden ? 'true' : 'false'
  if (auth === 'nopass') {
    return `WIFI:T:nopass;S:${s};;H:${h};;`
  }
  return `WIFI:T:${auth};S:${s};P:${p};H:${h};;`
}

export function buildVCardPayload(opts: VCardOptions): string {
  const { firstName, lastName, org, phone, email, url, address } = opts
  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${lastName};${firstName};;;`,
    `FN:${firstName} ${lastName}`,
  ]
  if (org) lines.push(`ORG:${org}`)
  if (phone) lines.push(`TEL;TYPE=CELL:${phone}`)
  if (email) lines.push(`EMAIL:${email}`)
  if (url) lines.push(`URL:${url}`)
  if (address) lines.push(`ADR:;;${address};;;;`)
  lines.push('END:VCARD')
  return lines.join('\n')
}

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'

export interface QrConfig {
  data: string
  size: number
  errorCorrectionLevel: ErrorCorrectionLevel
  foreground: string
  background: string
  margin: number
}

/** Map UI options to qrcode library config. */
export function buildQrConfig(
  data: string,
  size: number,
  ecl: ErrorCorrectionLevel,
  fg: string,
  bg: string,
  margin: number,
): QrConfig {
  return {
    data,
    size: Math.max(64, Math.min(1024, size)),
    errorCorrectionLevel: ecl,
    foreground: fg || '#000000',
    background: bg || '#ffffff',
    margin: Math.max(0, Math.min(10, margin)),
  }
}
