import { describe, it, expect } from 'vitest'
import {
  buildUrlPayload,
  buildEmailPayload,
  buildWifiPayload,
  buildVCardPayload,
  buildQrConfig,
  buildTextPayload,
} from './payload'

describe('buildUrlPayload', () => {
  it('passes through a full URL unchanged', () => {
    expect(buildUrlPayload('https://example.com')).toBe('https://example.com')
  })

  it('prepends https:// when no scheme', () => {
    expect(buildUrlPayload('example.com')).toBe('https://example.com')
  })

  it('does not double-prepend', () => {
    expect(buildUrlPayload('http://example.com')).toBe('http://example.com')
  })

  it('trims whitespace', () => {
    expect(buildUrlPayload('  https://x.com  ')).toBe('https://x.com')
  })

  it('returns empty string for blank input', () => {
    expect(buildUrlPayload('')).toBe('')
    expect(buildUrlPayload('   ')).toBe('')
  })
})

describe('buildTextPayload', () => {
  it('returns the string as-is', () => {
    expect(buildTextPayload('hello world')).toBe('hello world')
  })
})

describe('buildEmailPayload', () => {
  it('builds a plain mailto', () => {
    expect(buildEmailPayload({ to: 'a@b.com' })).toBe('mailto:a@b.com')
  })

  it('adds subject', () => {
    const result = buildEmailPayload({ to: 'a@b.com', subject: 'Hi there' })
    expect(result).toBe('mailto:a@b.com?subject=Hi%20there')
  })

  it('adds subject and body', () => {
    const result = buildEmailPayload({ to: 'a@b.com', subject: 'S', body: 'B' })
    expect(result).toContain('subject=S')
    expect(result).toContain('body=B')
  })

  it('encodes special chars in subject', () => {
    const result = buildEmailPayload({ to: 'a@b.com', subject: 'A & B' })
    expect(result).toContain('A%20%26%20B')
  })
})

describe('buildWifiPayload', () => {
  it('builds WPA string', () => {
    const result = buildWifiPayload({ ssid: 'MyNet', password: 'secret', auth: 'WPA' })
    expect(result).toBe('WIFI:T:WPA;S:MyNet;P:secret;H:false;;')
  })

  it('builds WEP string', () => {
    const result = buildWifiPayload({ ssid: 'MyNet', password: 'pw', auth: 'WEP' })
    expect(result).toBe('WIFI:T:WEP;S:MyNet;P:pw;H:false;;')
  })

  it('builds nopass string (no password field)', () => {
    const result = buildWifiPayload({ ssid: 'OpenNet', password: '', auth: 'nopass' })
    expect(result).toBe('WIFI:T:nopass;S:OpenNet;;H:false;;')
  })

  it('marks hidden networks', () => {
    const result = buildWifiPayload({ ssid: 'Hidden', password: 'pw', auth: 'WPA', hidden: true })
    expect(result).toContain('H:true')
  })

  it('escapes semicolons in SSID', () => {
    const result = buildWifiPayload({ ssid: 'Net;work', password: 'pw', auth: 'WPA' })
    expect(result).toContain('S:Net\\;work')
  })

  it('escapes backslashes in password', () => {
    const result = buildWifiPayload({ ssid: 'Net', password: 'p\\w', auth: 'WPA' })
    expect(result).toContain('P:p\\\\w')
  })
})

describe('buildVCardPayload', () => {
  it('builds a minimal vCard', () => {
    const result = buildVCardPayload({ firstName: 'Jane', lastName: 'Doe' })
    expect(result).toContain('BEGIN:VCARD')
    expect(result).toContain('VERSION:3.0')
    expect(result).toContain('N:Doe;Jane;;;')
    expect(result).toContain('FN:Jane Doe')
    expect(result).toContain('END:VCARD')
  })

  it('includes optional fields when provided', () => {
    const result = buildVCardPayload({
      firstName: 'Jane',
      lastName: 'Doe',
      org: 'ACME',
      phone: '+1555000',
      email: 'j@d.com',
      url: 'https://jd.com',
      address: '123 Main St',
    })
    expect(result).toContain('ORG:ACME')
    expect(result).toContain('TEL;TYPE=CELL:+1555000')
    expect(result).toContain('EMAIL:j@d.com')
    expect(result).toContain('URL:https://jd.com')
    expect(result).toContain('ADR:;;123 Main St;;;;')
  })

  it('omits absent optional fields', () => {
    const result = buildVCardPayload({ firstName: 'A', lastName: 'B' })
    expect(result).not.toContain('ORG:')
    expect(result).not.toContain('TEL')
  })
})

describe('buildQrConfig', () => {
  it('maps inputs to config', () => {
    const cfg = buildQrConfig('hello', 300, 'M', '#000', '#fff', 4)
    expect(cfg).toEqual({
      data: 'hello',
      size: 300,
      errorCorrectionLevel: 'M',
      foreground: '#000',
      background: '#fff',
      margin: 4,
    })
  })

  it('clamps size to [64, 1024]', () => {
    expect(buildQrConfig('x', 10, 'L', '#000', '#fff', 0).size).toBe(64)
    expect(buildQrConfig('x', 9999, 'L', '#000', '#fff', 0).size).toBe(1024)
  })

  it('clamps margin to [0, 10]', () => {
    expect(buildQrConfig('x', 300, 'L', '#000', '#fff', -5).margin).toBe(0)
    expect(buildQrConfig('x', 300, 'L', '#000', '#fff', 99).margin).toBe(10)
  })

  it('falls back to black foreground when empty', () => {
    expect(buildQrConfig('x', 300, 'L', '', '#fff', 4).foreground).toBe('#000000')
  })
})
