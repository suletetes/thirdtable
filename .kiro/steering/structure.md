---
inclusion: always
---

# Structure

| Path | Role |
|---|---|
| `index.html`, `console.mjs`, `style.css` | Public review console, consent flow and page-hosted action object |
| `worksheet/` | Isolated private origin: solver, revision state, UI, generated page |
| `shared/` | Strict public release contract and deployment configuration |
| `sites/foundation/`, `sites/community/`, `sites/archive/` | Static publisher registers, codebooks and canonical release pages |
| `sites/publisher-adapter/` | Reusable static publisher template, README and checker target |
| `runtime/`, `bridge/`, `release_review.hocon`, `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/` | Official browser runtime and generated agent network artifacts |
| `deploy/console/`, `deploy/sites/`, `deploy/worksheet/` | Generated secondary GitHub Pages deployment copy |
| `hosting/vercel/` | Vercel response header templates |
| `tools/` | Dev server, publisher checker, deployment sync helper |
| `tests/` | Node test suites |
| `docs/` | Evidence traces, checker summary and pure SVG architecture views |
| `docs/images/`, `docs/diagrams/` | Hero image and hand-drawn SVG architecture views |

## Where to make changes

- Solver math or decision precedence: `worksheet/core.mjs`, then `tests/core.test.mjs`.
- Public schema or scope matching: `shared/release-contract.mjs`, then `tests/contract.test.mjs`.
- Revision state, conflicts or archive stickiness: `worksheet/state.mjs`, then `tests/state.test.mjs`.
- Worksheet UI: `worksheet/app.mjs` and `worksheet/style.css`, then regenerate `worksheet/index.html`.
- Console consent and import: `console.mjs`.
- Agent instructions or tools: `release_review.hocon` and `agent-manifest.json`, then rebuild with the pinned official `build_network.mjs`.
- Publisher records: the relevant `sites/<publisher>/` folder, then run `node tools/publish-check.mjs <folder>`.

Generated files (`worksheet/index.html`, `release_review.network.json`, `agent-mcp.json`, `bridge/`, `.well-known/`, `deploy/`) are reproducible. Change their sources rather than editing them directly.
