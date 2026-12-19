# Deployment matrix and origin configuration

No public deployment was performed. This document is the configuration contract
for one, verified only on localhost origins during this implementation slice.

## Origins

| Unit | Local origin | Contents | Production requirement |
|---|---|---|---|
| Review console | `http://127.0.0.1:8080` | `index.html`, `style.css`, `console.mjs`, `shared/` | HTTPS origin |
| Private worksheet | `http://127.0.0.1:8090` | `worksheet/index.html` (generated) | Separate HTTPS origin, never same-origin with the console |
| Foundation publisher | `http://127.0.0.1:8081` | `sites/foundation/` | HTTPS origin |
| Community publisher | `http://127.0.0.1:8082` | `sites/community/` | HTTPS origin |
| Archive publisher | `http://127.0.0.1:8083` | `sites/archive/` | HTTPS origin (may share a host with community if the network and consent flow stay distinct) |
| Adapter example | `http://127.0.0.1:8084` | `sites/clinic/` | Optional third-party installation |

Distinct ports are distinct origins locally. A production deployment must use
distinct HTTPS origins, not subpaths of one origin.

## Configuration

1. `shared/config.mjs` in the console: set `consoleOrigin`, `worksheetOrigin`, each
   publisher `origin`, and the review scope. At most 8 configured origins.
2. `worksheet/app.mjs` `CONSOLE_ORIGINS`: the exact console origin(s) the worksheet
   accepts one-way snapshots from.
3. Each publisher's `catalogue.json` `source` URLs must match that publisher's
   configured origin and release path. Regenerate them when the origin changes.
4. Rebuild the worksheet after any change:

   ```sh
   node tools/build-worksheet.mjs
   ```

## Required response headers

Console (not strictly required for the private boundary, recommended):

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; connect-src <publisher origins>; frame-src <worksheet origin>; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Cache-Control: no-store
```

Worksheet (the headers below are the boundary; the page also carries a
hash-pinned meta CSP):

```text
Content-Security-Policy: frame-ancestors <console origin>
Referrer-Policy: no-referrer
Cache-Control: no-store
X-Content-Type-Options: nosniff
```

Publisher catalogue files (public reads by the console):

```text
Access-Control-Allow-Origin: <console origin>
Vary: Origin
Access-Control-Allow-Methods: GET, HEAD
```

The local development server (`tools/serve.mjs`) sends these headers. Static
hosting must support response headers for the worksheet boundary; if it cannot,
the worksheet must stay offline-only rather than ship without `frame-ancestors`.

## What was verified locally

- Separate origins, the worksheet loaded in a sandboxed iframe, cross-origin
  isolation in both directions, CSP blocking `fetch` inside the worksheet, and
  CORS reads only after consent.
- Request logs for each origin are written to `.logs/` by `tools/serve.mjs`
  (runtime output, not part of the deliverable).

## What was not verified

- No HTTPS certificate, DNS, CDN or public host was configured. The production
  header matrix above has not been observed on a real host.
- No mobile device, Firefox, or screen reader was run.
- The official conformance checker was not executed against a deployment.
