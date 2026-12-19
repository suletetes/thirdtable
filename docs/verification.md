# Verification log

Date 2026-12-19. Only reproducible observations are recorded. A passing local
check never stands in for a deployed or agentic requirement.

## Environment

| Item | Value |
|---|---|
| OS | Windows (`win32`), x64 |
| Node.js | v26.13.1 |
| Python | 3.13.7 |
| Git | 2.51.1.windows.1 |
| CPU (N05) | Intel Core i5-8365U @ 1.60 GHz |
| Browser | OpenCode in-app Chromium-family browser (version not exposed by the harness) |
| Second browser | browse MCP extension (Chrome-family), used only for viewport/media emulation |
| Test server | `node tools/serve.mjs` (6 local origins) |

## Automated test run

Command: `node --test tests/*.mjs`

Result: **34 tests, 34 passed, 0 failed** across five suites
(`core`, `contract`, `state`, `bundle`, `adapter`). The full log is in
`TEST-RESULTS.txt`.

Highlights:

- TT-01 canonical case computed by the engine: baseline 18, exact 1, band 7,
  threshold 7, withhold 18, preferred `threshold`.
- Archive recomputation 18 → 3 with no positive suggestion.
- 1,000 generated cases compared against an independent exhaustive oracle,
  including witnesses, permutation invariance and monotonicity.
- N05 on this hardware: median ~2.1 ms, p95 ~2.7 ms per pair of TT-01 reviews
  over 100 warm runs (target p95 < 250 ms).

## Browser checks (local origins)

| Check | Expected | Observed | Verdict |
|---|---|---|---|
| No contact before consent | Zero requests to 8081/8082/8083 | Zero in the tab network log before any consent | PASS |
| Consent contact | Exactly one catalogue read per approved origin | `GET http://127.0.0.1:8081/catalogue.json 200`, then one each for 8082 and 8083 | PASS |
| Request contents | No credentials, no referrer, no body | `Origin: http://127.0.0.1:8080`; empty referer; no cookie/authorization; empty body | PASS |
| Declined origin | No request | Request count and total entries unchanged; badge "Declined" | PASS |
| Scope rejection | C2 excluded, H2 blocked, H1 compatible | C2: different census, unit, measure. H2: universe, programme. H1: compatible | PASS |
| Canonical numbers in the app | 18 / 1 / 7 / 3 | Baseline 18, exact "2 (1 value)", band 7, threshold 7; decision "This would reveal one exact count."; witnesses (17,0,19) and (11,6,13) | PASS |
| Archive challenge | 18 → 3, escalate, no repair suggestion | Metric 3, "Already exposed under this rule", "No positive suggestion. Refer for review.", witness (15,2,17), earlier (11,6,13) gone | PASS |
| One-way import | Worksheet receives public records only | Live mode shows F1/C1/H1 with provenance; console cannot read the worksheet (`contentDocument === null`) | PASS |
| Paired private drafts | Identical network traces for drafts 33 and 34 | Network lists identical; no new request; cookie empty; localStorage/sessionStorage empty; URL has no query; title constant | PASS |
| Parent access from worksheet | Denied | `window.parent.document` throws; `fetch` rejected by CSP | PASS |
| Invalidation | Prior result cleared before refresh | Draft change hides the result and records a superseded entry; new evidence clears the active decision | PASS |
| Reset | Clears draft, archive, history | Fixture restored (total 34, rule 5, 18 values); archive unchecked; history restarted | PASS |
| Back/forward restore | No private draft survives | After navigating away and back: total 34, fixture mode, no trace of the prior 33 | PASS |
| Invalid input | Rejected with a visible error, text kept | `3e2`, `34.5`, `-1`, `121`, blank rejected; ` 34 ` accepted; minimum 1 and 42 rejected; `aria-invalid` set | PASS |
| Keyboard | Full task by keyboard, visible focus | Tab order: total → minimum → compare → details → download → reset; every control shows the 3px focus ring | PASS |
| Reflow | No horizontal scrolling at 320/640/768/1280 | `scrollWidth <= innerWidth` at every tested width; single column below 1120 | PASS |
| Media preferences | Reduced motion and forced colors honoured | `matchMedia` true for both under emulation; CSS rules present | PASS |
| Contrast (computed) | Text >= 4.5:1 | Body 13.14, secondary 5.77, button 6.86, hold headline 6.49, protected cell 12.19, marks on 12.19, marks off 5.77 | PASS |
| Announcements | Single polite outcome | Results render in `#decision` with `aria-live="polite"` | PASS (static) |

## Not tested

These remain open and are not claimed:

- A real screen reader (NVDA/JAWS/VoiceOver), Firefox, and a physical mobile
  device.
- Lighthouse (not bundled in this desktop build) and the official page checker.
- Browser-level redirect refusal: the code passes `redirect: 'error'`, but no
  redirecting origin was exercised in the browser.
- Print preview and PDF output. Printing the worksheet is disabled by CSS; only
  the constant method note can be downloaded.
- Any model, agent runtime, provider trace, peer bridge or conformance result.
- Public deployment, HTTPS headers on a real host, and third-party adoption.
- Five-second test, five usability participants, practitioner feedback.
