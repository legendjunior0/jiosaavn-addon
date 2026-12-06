# JioSaavn HTTP Addon

Standalone LastWave/ForkWave HTTP addon for JioSaavn. Provider logic is kept outside the Android app.

## Actual source capabilities

**JioSaavn does not provide FLAC, CD-lossless, or Hi-Res audio in its standard catalog.** This addon therefore advertises and resolves only high-tier lossy AAC at approximately 320 kbps.

- Search only returns results for the lossy `high` tier.
- `lossless`, `hi_res`, and Atmos searches return no candidates, allowing LastWave to continue its quality fallback.
- Stream resolution accepts only `high` / `320` quality and returns a direct AAC-in-MP4 CDN URL.
- No FLAC, bit depth, Hi-Res or Atmos claims are made.
- The resolved stream is downloadable as a file, but it is **not a lossless download**.
- Search ranks candidates by normalized title, artist and album overlap, penalizes unrequested alternate versions, and returns no result when confidence is insufficient.

## API
- `GET /manifest.json`
- `GET /search?q=...&quality=high`
- `GET /stream/{id}?quality=high`

## Deploy
- Vercel preset: **Other**
- Root: repository root
- Install: `npm install`
- Build: `npm run build` (TypeScript check + unit tests)
- Output directory: `public`
- Node.js: **24.x**
- Region: Mumbai (`bom1`)
- No environment variables required

Set the addon root in ForkWave/LastWave under **Settings → Provider Modules → Addon URL**. Keep YouTube enabled as fallback.

Unofficial community integration; not affiliated with JioSaavn. The upstream API and CDN may change.