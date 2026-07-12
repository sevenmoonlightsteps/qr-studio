# QR Studio

A self-contained, client-side QR code generator. All processing happens in the browser; nothing is sent to any server.

**Live demo:** [aurealis.ca/demos/qr-code](https://aurealis.ca/demos/qr-code)

## Features

- Content types: URL, plain text, email (mailto), WiFi credentials, vCard 3.0
- Options: size (64-1024 px), error correction level (L/M/Q/H), foreground/background colour, quiet-zone margin
- Center logo: image upload composited onto the QR via HTML canvas (use ECL Q or H for reliable scanning with a logo)
- Live preview with 150 ms debounce
- Export PNG, export SVG, copy PNG to clipboard
- Dark theme, responsive (single-column on mobile, two-column on desktop)

## Library choices

| Need | Library | Why |
|------|---------|-----|
| PNG raster output | `qrcode` (npm) | Maintained by soldair; pure JS, no native deps; `toDataURL` API makes canvas compositing trivial |
| SVG output | `qrcode` (same lib) | `QRCode.toString(data, {type:'svg'})` returns a clean SVG string |

`qr-code-styling` is installed but unused (evaluated for dot-style modules; bundle cost not justified for base feature set -- upgrade trigger: user requests styled/rounded modules).

## Development

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm test          # vitest unit tests (payload builders + config mapping)
npm run build     # production build to dist/
```

## Deploy to Cloudflare Pages

1. Connect your repo (or fork) to Cloudflare Pages.
2. Settings:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Node.js version: 20 or later
3. Deploy. The `public/_headers` file is copied to `dist/` automatically and applies security headers.

The `_redirects` file at the project root is copied to `dist/` by Vite and handles SPA routing (all routes fall back to `index.html`).

## Project structure

```
src/
  lib/
    payload.ts          Pure payload builders (url, text, email, wifi, vcard) + QrConfig mapper
    payload.test.ts     Unit tests for payload.ts (23 tests)
    qrExport.ts         PNG/SVG render, canvas logo compositing, download/clipboard helpers
  components/
    TypeSelector.tsx    Content-type tab strip
    PayloadForm.tsx     Type-switched input form
    OptionsPanel.tsx    Size, ECL, colours, margin, logo upload
    QrPreview.tsx       Live preview with 150ms debounce
    ExportBar.tsx       PNG/SVG export + clipboard copy
  App.tsx               Root component, state, payload derivation
  main.tsx              React entry point
public/
  _headers              Cloudflare security headers
vitest.config.ts        Vitest config (jsdom, globals)
vite.config.ts          Vite + React + Tailwind v4
```

## Tests

23 unit tests covering:

- `buildUrlPayload` -- scheme detection, https prepend, whitespace trim, empty input
- `buildTextPayload` -- passthrough
- `buildEmailPayload` -- plain mailto, subject encoding, body, special-char encoding
- `buildWifiPayload` -- WPA/WEP/nopass, hidden flag, semicolon and backslash escaping
- `buildVCardPayload` -- minimal card, all optional fields, absent field omission
- `buildQrConfig` -- input mapping, size clamping [64, 1024], margin clamping [0, 10], foreground fallback

---

Built by [Gabriel Geronimo](https://github.com/sevenmoonlightsteps) - senior full-stack & applied-AI developer. More tools and live demos at [aurealis.ca](https://aurealis.ca).
