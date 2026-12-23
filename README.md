# Third Table

*What would this report reveal?*

A pre-publication review tool for small-cell statistical disclosure. A school data officer tests a proposed total against consented public reports inside an isolated browser worksheet, then chooses wording that answers the public question without revealing the withheld count.

![Third Table canonical review](docs/images/hero.svg)

**Live application:** https://console-five-omega.vercel.app/

## Canonical result

The mathematical engine computes every value in this table from the declared constraints. Nothing is hardcoded in the interface.

| Stage | Possible Grade 7 values | Meaning |
|---|---|---|
| F1 + C1 baseline | 18 | Before any new release |
| Exact proposed total 34 | 1 | Exact disclosure, hold this draft |
| Threshold statement "reached 30" | 7 | Answers the question under the example rule |
| Archive H1 added | 3 | Prior exposure detected, earlier decision withdrawn |

When an archived bulletin narrows the baseline, the product escalates immediately and withdraws the prior recommendation. Withholding cannot undo public knowledge.

## Architecture

![Request flow](docs/diagrams/01-request-flow.svg)

![Privacy boundary](docs/diagrams/02-privacy-boundary.svg)

![Revision state](docs/diagrams/03-revision-state.svg)

| Component | Location | Responsibility |
|---|---|---|
| Review console | `index.html`, `console.mjs`, `style.css` | Consent cards, bounded catalogue reads, strict scope matching, official runtime mount |
| Private worksheet | `worksheet/` | Draft entry, exact integer solver, revision state, redacted method note |
| Shared contract | `shared/` | Duplicate-key-rejecting JSON parser, `tt.release/1` and `tt.catalogue/1` schemas, deployment config |
| Publisher origins | `sites/{foundation,community,archive}/` | Human registers, codebooks, CORS-readable catalogues |
| Official runtime | `runtime/`, `release_review.hocon`, `agent-manifest.json`, `bridge/` | `review_guide` front agent, `scope_reader` specialist, three read-only site actions |
| Tooling | `tools/` | Dev server, worksheet bundler, publisher adapter checker, public build generator |
| Tests and docs | `tests/`, `docs/` | Five test suites, verification log, upstream pin, pure SVG diagrams |

The console has no draft fields. It accepts public records only and never reads the private worksheet. The worksheet receives validated public snapshots one way and sends nothing back, not even a result code or frame height.

## Verified engineering controls

| Control | Observed evidence |
|---|---|
| Official conformance checker | PASS on the public deployment with a real request answered 200 by `models/gemini-3.8-flash` |
| Node test suite | 35/35 passing, including 1,000 randomized cases against an independent exhaustive oracle |
| Browser accessibility | Zero axe-core violations; keyboard order, focus rings, 320 px reflow, computed contrast, reduced motion and forced colours verified in Chrome |
| Private boundary | Byte-identical network traces for drafts 33 and 34; no cookie, no storage, no outbound fetch, no `postMessage`, mutually unreadable frames |
| Agent delegation | Real Ollama trace with `review_guide` calling `scope_reader` and registered read actions in `docs/evidence/agent-trace-ollama-delegation.json` |

The structured official checker result is in `docs/evidence/conformance-vercel.json`.

## Run locally

Node 22 or newer. No packages or external services are needed for the deterministic core.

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

The worksheet uses `localhost` while the console uses `127.0.0.1`. On loopback hosts, the official runtime shares saved setups through a host cookie that ignores ports, so distinct host names keep the console's key away from the private origin by design.

For a local assistant, run Ollama, enter `qwen2.5:1.5b` and `http://127.0.0.1:11434/v1` in the runtime's AI model settings.

## Test

```sh
node --test tests/*.mjs
node tools/publish-check.mjs sites/clinic
```

`TEST-RESULTS.txt` records the last full TAP run. The worksheet bundle parity, CSP hashes and isolation invariants are checked by `tests/bundle.test.mjs`.

## Public deployment

| Unit | Origin |
|---|---|
| Review console | https://console-five-omega.vercel.app/ |
| Private worksheet | https://third-table-worksheet.vercel.app/ |
| Foundation | https://third-table-foundation.vercel.app/ |
| Community | https://third-table-community.vercel.app/ |
| Archive | https://third-table-archive.vercel.app/ |

Source repository: https://github.com/suletetes/thirdtable. Runtime pinned at upstream commit `588a6b1` (Apache-2.0). A secondary console runs at https://suletetes.github.io/thirdtable/ and frames the Vercel worksheet.

## Design contract

- One declared protected cell (Grade 7), with Grade 6 and Grade 8 explicitly listed as unreviewed.
- Exact integer bounds over a three-way disjoint partition, with a public 0 to 40 bound per grade.
- All agents read public material. The draft total, minimum rule, feasible sets, witnesses and decision stay inside the private origin.
- The worksheet runs with a SHA-256 hash-pinned CSP, no network, no storage, no cookies and no messages outward.
- No autonomous publishing tool is registered. The reviewer owns the final release decision.
- The five-value minimum is an illustrative exercise rule. This scoped review compares candidate wordings against declared constraints.
- All five origins are published from one repository with fictional exercise fixtures. Distinct origins provide a technical boundary for the private worksheet and consented publisher reads.

Documentation for each area lives in `docs/README.md`, `worksheet/README.md`, `sites/publisher-adapter/README.md`, `tests/README.md`, `tools/README.md` and `shared/README.md`.
