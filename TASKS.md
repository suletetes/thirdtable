# Third Table — execution ledger (v1.1)
Status: partial implementation, not submission ready. Dependencies refer to task IDs. Original master remains authoritative except explicit changes below.

Last evidence pass: 2026-12-20. Evidence: `TEST-RESULTS.txt` (34/34 Node tests), `docs/verification.md` (browser, conformance and accessibility checks), `docs/UPSTREAM.md` (runtime pin), `docs/deployment.md` (origin/header matrix), `docs/evidence/` (real model trace).

| ID | Priority | Task / acceptance evidence | Depends | Status |
|---|---|---|---|---|
| T01 | P0 | Pin official runtime SHA, inspect skill and generate network artifacts | — | Done: pinned `588a6b1` (Apache-2.0); official `build_network.mjs` generated the network, manifest, bridge and discovery artifacts |
| T02 | P0 | Implement bounded solver; independent oracle and TT-01 | — | Done: tested against the exhaustive oracle on 1,000 cases |
| T03 | P0 | Separate exact compatibility from alternative predicates; precedence and ranking | T02 | Done: full precedence tested, exact total never used in alternatives |
| T04 | P0 | Build isolated worksheet with no network, no parent messages | T02 | Done locally: separate origin, CSP blocks fetch, parent unreadable, no messages out; browser verified |
| T05 | P0 | Build strict public record schema and scope matcher; reject duplicate keys and mismatched measures | — | Done: strict parser, exact key sets, scope matcher with field reasons |
| T06 | P0 | Publish foundation and community on distinct origins; canonical records and human pages | T05 | Done for static publishers: three local origins and four public CDN origins, canonical records and human pages; CDN origins are mirrors of one repository, not independent institutions |
| T07 | P0 | Public front agent delegates to specialist and registered read; actual provider trace | T01,T06 | Verified locally: `review_guide` delegated to `scope_reader`, called `website_*` reads, and a real Ollama provider trace was exported; cloud-provider trace and publisher agent networks remain open |
| T08 | P0 | Consent before any origin contact; deny redirects and prefetch | T06,T07 | Verified locally: zero publisher requests before consent, one per approved origin, decline sends nothing, no prefetch; redirect refusal is code-enforced only |
| T09 | P0 | One-way validated public import into isolated worksheet; no private response | T04,T05,T08 | Done: strict re-validation in the worksheet, no return channel |
| T10 | P0 | Immutable evidence revisions, conflict detection, sticky known archive, stale result rejection | T09 | Done: tested, including adjudication and invalidation |
| T11 | P0 | Archive recomputation 18→3; no positive suggestion | T03 | Done: tested in Node and observed in the browser |
| T12 | P0 | Fixed method note, private print suppression, byte equality tests | T04 | Done: constant note, no private values, print disabled |
| T13 | P0 | Reset and history restore tests, paired private draft network traces | T09,T10 | Done locally: reset, superseded history, stale tokens, back/forward restore, identical traces for drafts 33 and 34 |
| T14 | P1 | Editorial responsive UI, witness and alternative panels | T04 | Browser-verified at desktop and 320px; axe-core reports zero violations; five-second comprehension test open |
| T15 | P0 | Keyboard, screen reader, reflow, contrast, focus, reduced motion | T14 | Partial: keyboard order, focus rings, reflow, computed contrast, reduced-motion/forced-colours media and axe all verified; NVDA was installed and driven but foreground focus could not be captured, so a real screen-reader run is still open |
| T16 | P0 | Deploy all origins with CSP/CORS; official checker and real model call | T07,T09,T10 | Done for hosting and conformance: console and worksheet on Vercel with real CSP/CORS headers, publishers on jsDelivr, official checker PASS on `https://console-five-omega.vercel.app/`; real model call verified locally with Ollama; the checker's cloud-model request is still skipped (no cloud key) |
| T17 | P1 | Reusable publisher adapter, clean third-origin installation | T05,T06 | Partial: adapter documented and checked; `sites/clinic` is a third-origin installation validated against the same contract; clean-copy install covered by `tests/adapter.test.mjs`; no outside developer |
| T18 | P1 | Agent vs preset benchmark, practitioner feedback and five usability sessions | T16 | Open: requires people; the five-second test and benchmark are not run |
| T19 | P0 | Release freeze, human video, submission and uptime | T13,T15,T16 | Open: public deployment exists, but video, submission and the accessibility item are missing |

## Additional audit findings
- A01: Resolved: hash-pinned inline CSP for the worksheet, official runtime loaded from self on the console, browser verified.
- A02: Permanent fixture label retained; live imports switch to a separately labelled page-only mode. Still not agent evidence.
- A03: Fixed responsive frame height with an internal worksheet scroll region; no dimensions are sent to the parent. 320px reflow checked.
- A04: Known archive is sticky until reset, and a failed refresh invalidates the prior result while retaining the archive as historical. Tested.
- A05: No publication tool or case-specific export exists; the precommitment warning is retained.
- A06: Paired network and storage tests were run for drafts 33 and 34. A sandbox is still not proof against extensions, a compromised host or screen capture.
- A07: Open: the exercise still fixes Grade 7 and synthetic fixtures; arbitrary private data import and custom scope remain unimplemented by design.
- A08: Resolved: one generator produces the inline bundle and a CI-style equality test fails on drift.
- A09: Partially resolved: the official runtime is integrated, the official checker PASSes, and a public deployment exists. A cloud model key, publisher agent networks and the submission itself remain open.
- A10: Resolved: immutable snapshot history, superseded results and adjudication log are retained; reset is the only clear.
- A11: Resolved: strict text inputs with `inputmode="numeric"`, `autocomplete="off"` and visible errors that keep the entered text; browser tested.
- A12: Retained and stated: the fixed note is a method note, not a decision receipt.

## Gates
G1 Dec 21: T01,T05–T09 live slice. G2 Dec 25: T10–T13 and checker. G3 Jan 3: T14–T18 evidence. G4 Jan 10: T19. No P0 waiver for contest submission under the project quality plan.

Current read: G1 is met for a local-provider live slice (official runtime, real local model trace, static publisher origins); G2 is met (the official checker PASSes on the public deployment); G3 remains open on the screen-reader run, outside adoption and usability sessions; G4 is open.
