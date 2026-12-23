# Third Table

A pre-publication review tool for small-cell statistical disclosure. The reviewer tests a proposed total against consented public reports inside an isolated browser worksheet, so the draft, the feasible sets and the decision never leave that origin.

**Tagline:** What would this report reveal?

## Verified status

| Control | Evidence |
|---|---|
| Official conformance checker | PASS on `https://console-five-omega.vercel.app/` with a real request answered 200 by `models/gemini-3.8-flash` |
| Node test suite | 35/35 passing, including 1,000 randomized cases against an independent exhaustive oracle |
| Automated accessibility | Zero axe-core violations; keyboard order, focus rings, 320 px reflow, computed contrast, reduced motion and forced colours verified in Chrome |
| Privacy boundary | Byte-identical network traces for drafts 33 and 34; no cookie, no storage, no outbound fetch, no `postMessage`, mutually unreadable frames |
| Local agent trace | Real Ollama model call with `review_guide` to `scope_reader` delegation in `docs/evidence/agent-trace-ollama-delegation.json` |

All demonstration data is fictional. The five-value rule is an illustrative policy, not a privacy guarantee.

## Canonical result (TT-01)

Computed by the engine, not hardcoded in the interface:

| Stage | Possible Grade 7 values |
|---|---|
| F1 + C1 baseline | 18 |
| Exact proposed total 34 | 1 |
| Threshold statement "reached 30" | 7 |
| Archive H1 added (total >= 34) | 3 |

Once the archive is known, the baseline fails the illustrative rule and the product escalates. Withholding cannot undo prior public exposure.

## Architecture

| Component | Location | Responsibility |
|---|---|---|
| Review console | `index.html`, `console.mjs`, `style.css` | Consent cards, bounded catalogue reads, scope matching, official runtime mount |
| Private worksheet | `worksheet/` | Draft entry, exact solver, revision state, redacted method note |
| Shared contract | `shared/` | Strict JSON parser, `tt.release/1` and `tt.catalogue/1` schemas, deployment config |
| Publisher origins | `sites/{foundation,community,archive}/` | Human registers, codebooks, CORS-readable catalogues |
| Official runtime | `runtime/`, `release_review.hocon`, `agent-manifest.json`, `bridge/` | Two-agent `review_guide` / `scope_reader` network, three read-only site actions |
| Tooling | `tools/` | Dev server, worksheet bundler, publisher adapter checker, public build generator |
| Tests and docs | `tests/`, `docs/`, `docs/diagrams/` | 5 test suites, verification log, upstream pin, pure SVG architecture views |

The console reads only public configuration and consent state. It has no draft fields. The worksheet accepts validated public snapshots one way and sends nothing back to the parent.

## Run locally

Node 22 or newer. No packages, API keys or external services are required for the deterministic core.

```sh
node tools/serve.mjs
```

| Unit | Local origin |
|---|---|
| Review console | http://127.0.0.1:8080 |
| Private worksheet | http://localhost:8090 |
| Foundation | http://127.0.0.1:8081 |
| Community | http://127.0.0.1:8082 |
| Archive | http://127.0.0.1:8083 |
| Adapter example | http://127.0.0.1:8084 |

The worksheet uses `localhost` while the console uses `127.0.0.1` on purpose: the official runtime copies local keys into a cookie that ignores ports, so distinct host names keep that cookie away from the private origin.

For a local assistant, run Ollama and paste `qwen2.5:1.5b` plus `http://127.0.0.1:11434/v1` into the runtime's AI model settings.

## Test

```sh
node --test tests/*.mjs
node tools/build-worksheet.mjs --check
node tools/publish-check.mjs sites/clinic
```

`TEST-RESULTS.txt` records the last full TAP run. `docs/verification.md` records browser, conformance and accessibility evidence.

## Public deployment

| Unit | Origin |
|---|---|
| Review console | https://console-five-omega.vercel.app/ |
| Private worksheet | https://third-table-worksheet.vercel.app/ |
| Foundation | https://third-table-foundation.vercel.app/ |
| Community | https://third-table-community.vercel.app/ |
| Archive | https://third-table-archive.vercel.app/ |

Source repository: https://github.com/suletetes/thirdtable. Each origin serves real CSP, CORS, no-referrer and no-store headers. A secondary GitHub Pages console exists at https://suletetes.github.io/thirdtable/ and frames the Vercel worksheet.

The official checker was run at pinned upstream commit `588a6b1` (Apache-2.0). See `docs/UPSTREAM.md` and `docs/deployment.md`.

## Privacy contract and limits

- One declared protected cell (Grade 7), with Grade 6 and Grade 8 explicitly listed as unreviewed.
- Exact integer bounds only, over a three-way disjoint partition with a public 0 to 40 bound per grade.
- Agents see public material only. The draft total, minimum rule, feasible sets, witnesses and decision never enter a prompt, URL, header, analytics event or bridge message.
- The worksheet has no network, no storage, no cookies, no parent messages and a SHA-256 hash-pinned CSP. It does not defend against a hostile browser extension, a compromised host or screen capture.
- Distinct origins are a technical boundary, not institutional independence. All five origins share one author and fictional fixtures.
- No autonomous publishing, compliance certificate or universal safety score.

Open items are recorded honestly in `TASKS.md`: publisher agent networks, a complete screen-reader task, outside-developer installation, usability sessions and the human demo video.
