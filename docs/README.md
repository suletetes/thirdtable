# Documentation

| File | What it records |
|---|---|
| `verification.md` | Environment, test runs, browser checks, axe-core audit, official conformance output, NVDA observation |
| `deployment.md` | Local and public origin matrix, response headers, configuration procedure |
| `UPSTREAM.md` | Pinned official runtime commit, licence and generated artifacts |
| `diagrams/README.md` | Pure SVG architecture views and the generator |
| `evidence/agent-trace-ollama-delegation.json` | Real local model trace with front-agent to specialist delegation |
| `evidence/agent-trace-ollama-delegation.summary.json` | Summary of the delegated run |
| `evidence/conformance-vercel.json` | Structured official checker result on the public deployment |

![Request flow](diagrams/01-request-flow.svg)

Generated artifacts live in `diagrams/` and are produced by `tools/generate_svg_views.mjs`.
