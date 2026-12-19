# Deployment matrix and origin configuration

Local development is verified on localhost origins. A public deployment now
exists on GitHub Pages plus CDN mirrors; see below. The production header matrix
is partly unachievable on GitHub Pages and is recorded as a limitation, not a
claim.

## Local origins (`node tools/serve.mjs`)

| Unit | Local origin | Contents |
|---|---|---|
| Review console | `http://127.0.0.1:8080` | `index.html`, `style.css`, `console.mjs`, `shared/`, runtime artifacts |
| Private worksheet | `http://localhost:8090` | `worksheet/index.html` (generated) |
| Foundation publisher | `http://127.0.0.1:8081` | `sites/foundation/` |
| Community publisher | `http://127.0.0.1:8082` | `sites/community/` |
| Archive publisher | `http://127.0.0.1:8083` | `sites/archive/` |
| Adapter example | `http://127.0.0.1:8084` | `sites/clinic/` |

The worksheet uses `localhost` while the console uses `127.0.0.1` on purpose:
the official runtime copies saved local keys into a cookie on loopback hosts,
and cookies ignore ports. Different host names keep the console's key cookie
away from the worksheet. This is the runtime documentation's own recommendation.

## Public deployment (`node tools/build-public.mjs`)

| Unit | Public origin | Base path | Host |
|---|---|---|---|
| Review console | `https://suletetes.github.io` | `/thirdtable/` | GitHub Pages, `gh-pages` branch |
| Private worksheet | `https://cdn.jsdelivr.net` | `/gh/suletetes/thirdtable@main/deploy/worksheet/index.html` | jsDelivr |
| Foundation | `https://fastly.jsdelivr.net` | `/gh/suletetes/thirdtable@main/deploy/sites/foundation` | jsDelivr mirror |
| Community | `https://gcore.jsdelivr.net` | `/gh/suletetes/thirdtable@main/deploy/sites/community` | jsDelivr mirror |
| Archive | `https://testingcf.jsdelivr.net` | `/gh/suletetes/thirdtable@main/deploy/sites/archive` | jsDelivr mirror |

Repository: <https://github.com/suletetes/thirdtable>.

`tools/build-public.mjs` generates `deploy/` from the local sources and refuses
to finish unless five distinct origins exist, no local origin remains in the
deployed console config, and every catalogue source URL is bound to its public
publisher origin and release path.

The CDN origins are mirrors of one repository with one author. Distinct origins
are a technical boundary, not institutional independence. jsDelivr caches branch
URLs; purge at <https://purge.jsdelivr.net/> after pushing if a file looks stale.

## Configuration for a different host

1. `shared/config.mjs`: console and worksheet origins, each publisher `origin`,
   `basePath` and `releasePathPrefix`, and the review scope. At most 8 origins.
2. `worksheet/app.mjs` `CONSOLE_ORIGINS`: exact console origin(s) the worksheet
   accepts one-way snapshots from.
3. Each publisher's `catalogue.json` `source` URLs must match that publisher's
   origin and release path.
4. Rebuild: `node tools/build-worksheet.mjs`, then `node tools/build-public.mjs`
   for a deployment copy.

## Response headers

Console (sent by `tools/serve.mjs` locally; GitHub Pages cannot set headers):

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://127.0.0.1:11434 <publisher origins> https://openrouter.ai; frame-src 'self' <worksheet origin> <publisher origins>; img-src 'self' data:; font-src 'self'; worker-src 'self' blob:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Cache-Control: no-store
```

Worksheet (the page also carries a hash-pinned meta CSP):

```text
Content-Security-Policy: frame-ancestors http://127.0.0.1:8080
Referrer-Policy: no-referrer
Cache-Control: no-store
X-Content-Type-Options: nosniff
```

`runtime/sandbox-worker.js` needs its own restrictive CSP:

```text
Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'
```

Publisher catalogue files need `Access-Control-Allow-Origin` for the console
origin (the public CDNs and GitHub Pages send `*`).

GitHub Pages sends static files without configurable headers, so on the public
console the CSP header and the sandbox-worker CSP are absent. The worksheet keeps
its meta CSP. Static hosting must support response headers for a hardened
production deployment.

## Verified

- Five public origins return 200 and `Access-Control-Allow-Origin: *`.
- The official conformance checker PASSes against the public console URL.
- The worksheet is framed at `cdn.jsdelivr.net` while the console is at
  `suletetes.github.io`; the runtime key cookie cannot cross those hosts.

## Not verified

- No custom domain, CDN configuration or HTTPS header policy was applied.
- No mobile device, Firefox or Safari was run.
- The official checker's real model request was skipped (no cloud key).
