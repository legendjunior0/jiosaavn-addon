# JioSaavn HTTP Addon

Standalone LastWave/ForkWave HTTP addon for JioSaavn. Provider logic is kept outside the Android app.

## Policy

- Exposes only the high-tier **320 kbps AAC** stream.
- Low/96 kbps, lossless, Hi-Res and Atmos requests are rejected rather than silently downgraded.
- Search ranks candidates by normalized title, artist and album overlap, with penalties for unrequested alternate versions.
- If confidence is insufficient, search returns an empty track list instead of guessing.
- Stream resolution returns a direct JioSaavn CDN URL; audio is not proxied or stored.

## API

- `GET /manifest.json`
- `GET /search?q=...`
- `GET /stream/{id}?quality=high`

## Deploy

This repository is ready for Vercel import from its `main` branch:

- Framework preset: **Other**
- Root directory: repository root (leave default)
- Install command: `npm install`
- Build command: `npm run build` (TypeScript check + unit tests)
- Output directory: `public` (included; contains the root status page)
- Node.js: **20.x**
- Region: Mumbai (`bom1`, configured in `vercel.json`)
- No environment variables required

After deployment, test `/manifest.json`, `/search?q=Blinding%20Lights%20The%20Weeknd`, and `/stream/{song-token}?quality=high`. Requests with `quality=low` should return 404.

In ForkWave/LastWave, set **Settings → Provider Modules → Addon URL** to the deployment's root URL (without `/api`), test the connection, and enable the addon. Keep YouTube enabled as fallback.

Unofficial community integration; not affiliated with JioSaavn. The upstream API and CDN may change.