# Verification log

Dates 2026-12-19 and 2026-12-20. Only reproducible observations are recorded. A
passing local check never stands in for a deployed or agentic requirement. Where a
control was not verified, it says so.

## Environment

| Item | Value |
|---|---|
| OS | Windows (`win32`), x64 |
| Node.js | v26.13.1 |
| Python | 3.13.7 |
| Git | 2.51.1.windows.1 |
| Chrome | 159.0.8154.110 (`C:\Program Files\Google\Chrome\Application\chrome.exe`) |
| Local model | Ollama `qwen2.5:1.5b` at `http://127.0.0.1:11434/v1` |
| Official runtime | `cognizant-ai-labs/agentic-web` @ `588a6b150af31d513a3a8df1be2349d51eabeb58` (Apache-2.0) |
| Screen reader | NVDA 2026.3.2 via Guidepup (installed) |
| Test server | `node tools/serve.mjs` (6 local origins) |

## Automated test run

Command: `node --test tests/*.mjs`

Result: **34 tests, 34 passed, 0 failed** across five suites (`core`, `contract`,
`state`, `bundle`, `adapter`). The full log is in `TEST-RESULTS.txt`.

Highlights:

- TT-01 canonical case computed by the engine: baseline 18, exact 1, band 7,
  threshold 7, withhold 18, preferred `threshold`.
- Archive recomputation 18 → 3 with no positive suggestion.
- 1,000 generated cases compared against an independent exhaustive oracle,
  including witnesses, permutation invariance and monotonicity.
- N05 on this hardware: median ~2 ms, p95 ~3 ms for a pair of TT-01 reviews over
  100 warm runs (target p95 < 250 ms).

## Browser checks (local origins)

| Check | Expected | Observed | Verdict |
|---|---|---|---|
| No contact before consent | Zero requests to publisher origins | Zero in the tab network log before consent | PASS |
| Consent contact | One catalogue read per approved origin | `GET .../catalogue.json 200` per origin, after its own consent | PASS |
| Request contents | No credentials, referrer or body | `Origin` only; empty referer; no cookie/authorization; empty body | PASS |
| Declined origin | No request | Request count unchanged; badge "Declined" | PASS |
| Scope rejection | C2 excluded, H2 blocked, H1 compatible | Field-level reasons for each | PASS |
| Canonical numbers in the app | 18 / 1 / 7 / 3 | Rendered by the worksheet: 18, 1, 7; archive 3 | PASS |
| Archive challenge | 18 → 3, escalate, no repair suggestion | "Already exposed under this rule", "No positive suggestion", witness (15,2,17) | PASS |
| One-way import | Public records only | Live mode with F1/C1/H1; console cannot read the worksheet | PASS |
| Paired private drafts | Identical network traces for 33 and 34 | Identical; no new request; no cookie; empty storage; no query in URL | PASS |
| Parent access from worksheet | Denied | `window.parent.document` throws; `fetch` rejected by CSP | PASS |
| Invalidation | Cleared before refresh | Superseded entry recorded; new evidence clears the decision | PASS |
| Reset | Clears draft, archive, history | Fixture restored; archive unchecked; history restarted | PASS |
| Back/forward restore | No private draft survives | Navigated away and back: no trace of the prior draft | PASS |
| Invalid input | Visible error, text kept | `3e2`, `34.5`, `-1`, `121`, blank rejected; ` 34 ` accepted; rule 1 and 42 rejected | PASS |
| Keyboard | Full task, visible focus | Logical order in console and worksheet; 3px focus ring on every control | PASS |
| Reflow | No horizontal scroll at 320/640/768/1280 | `scrollWidth <= innerWidth` at every width | PASS |
| Media preferences | Reduced motion, forced colours | Both `matchMedia` true under emulation; CSS rules present | PASS |
| Contrast (computed) | Text ≥ 4.5:1 | Body 13.14, secondary 5.77, button 6.86, hold 6.49, marks on 12.19, marks off 5.77 | PASS |

## Automated accessibility audit

`axe-core` 4.x was run in the console in the real browser. The first run found one
serious issue: the runtime's scrollable chat log had no keyboard access. `site.js`
now gives `#ns-msgs` `tabindex="0"` and an accessible label without editing the
vendored runtime. The re-run returned **zero violations**.

## Official runtime integration

The official agentify tooling was cloned at the pinned commit and used unchanged:

- `build_network.mjs` generated `release_review.network.json`, `agent-mcp.json`,
  `.well-known/nsdeploy*.json`, `bridge/action-bridge.html` and
  `bridge/agent-manifest.json` from `release_review.hocon` and
  `agent-manifest.json`. It reported 2 agents (`review_guide`, `scope_reader`)
  and 3 toolbox agents for the site actions.
- The browser runtime (`skills/agentify-website/runtime/`) is vendored at
  `runtime/` and is loaded by `site.js`.

### Real model call (local provider)

With Ollama `qwen2.5:1.5b` selected in the runtime's AI model settings, a real chat
turn returned "ready". A second turn, "Use scope_reader to compare the foundation
and community catalogue scopes", was then driven live and its trace was saved as
`docs/evidence/agent-trace-ollama-delegation.json` (summary in
`docs/evidence/agent-trace-ollama-delegation.summary.json`). The trace records
`model_call` events with `model: qwen2.5:1.5b`,
`endpoint: http://127.0.0.1:11434/v1/chat/completions`, `mock: false`,
`verifiedReal: true` and `keySource: "local BYOK (not shown)"`. No key value is in
the trace. Its summary shows 382 events, agents `review_guide` and `scope_reader`,
5 verified real model calls to the same local router, and tool calls
`website_list_catalogues`, `website_get_public_scope` and `scope_reader`. The
specialist's final answer listed both catalogues' matching scope fields.

This is a real provider trace and a real front-agent → specialist delegation on a
**local** model. A cloud-provider trace remains open.

## Official conformance check

Command (from the pinned `agentic-web` checkout):

```sh
node conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
node conformance/check_site.mjs https://suletetes.github.io/thirdtable/
```

Result: **PASS** on both. The public run reports `Result: PASS. The files and the
page meet the Stage 1 criteria.` All S, M, L, N, F, R and P checks pass except:

- `WARN M4 manifest.router`: the default router is loopback Ollama; the BYOK
  router is OpenRouter. This is a warning, not a failure.
- `INFO P2 page.model`: the real model request was skipped because
  `CONFORMANCE_OPENROUTER_API_KEY` is not set. A local Ollama call is verified
  separately above; a cloud-provider acceptance remains open.
- `INFO P4 page.asks`: no agent action is irreversible, so no confirmation was
  needed.

## Public deployment

Primary (Vercel, authenticated CLI):

| Unit | Public origin | Host |
|---|---|---|
| Review console | `https://console-five-omega.vercel.app` | Vercel |
| Private worksheet | `https://third-table-worksheet.vercel.app` | Vercel |
| Foundation | `https://fastly.jsdelivr.net` | jsDelivr mirror |
| Community | `https://gcore.jsdelivr.net` | jsDelivr mirror |
| Archive | `https://testingcf.jsdelivr.net` | jsDelivr mirror |

Secondary console deployment: `https://suletetes.github.io/thirdtable/`
(GitHub Pages). All origins answer 200 with `Access-Control-Allow-Origin: *` for
the public files. The CDN origins are mirrors of one repository with one author:
distinct origins are a technical boundary, not institutional independence.

The official checker was run against the Vercel console:
`Result: PASS` (all S/M/L/N/F/R/P checks pass; `M4` warns about the loopback
default router; `P2` and `P4` are INFO). The summary is committed as
`docs/evidence/conformance-vercel.json`. The public page was also driven by hand:
after consenting to the three publishers and importing, the worksheet showed 3
possible Grade 7 counts, "Already exposed under this rule", the exact draft
reducing it to 1, and "No positive suggestion".

Vercel sends the real headers the GitHub Pages deployment cannot: CSP with
`frame-ancestors 'none'` on the console, a separate `frame-ancestors` policy for
the worksheet, `no-referrer`, `nosniff`, `no-store`, CORS on the public agent
files, and the sandbox-worker CSP.

jsDelivr serves HTML as `text/plain` with `nosniff`, so the worksheet could not
be framed from the CDN and now runs on Vercel. Individual jsDelivr mirror hosts
also showed transient 404s for a file another host served; a refresh in the app
recovered it.

## Not tested

- A cloud model provider accepting the page's request (no `CONFORMANCE_*` key).
- A complete screen-reader task: NVDA (via Guidepup) did announce the Third Table page in Chrome - main/region landmarks, h1-h3 headings, publisher headings, and tabbing into the worksheet announced the private draft region, the minimum-rule edit field, Compare, the details button and Download. The run started with unrelated window speech before focus settled and did not complete a full task, so it is partial evidence, not a full pass.
- Firefox, a physical mobile device, Safari.
- Lighthouse (not bundled in this desktop build) and print preview/PDF.
- Partner agent networks on the publisher origins (the publishers are static
  catalogues, not agent sites).
- Five-second test, five usability participants, practitioner feedback, outside
  developer adoption.
