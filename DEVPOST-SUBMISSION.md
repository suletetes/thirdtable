# Third Table · Devpost submission

## Project name

Third Table

## Elevator pitch

What would this report reveal? A private browser worksheet that checks whether your next school statistic exposes a withheld count before you publish it.

## About the project

### Inspiration

Small-cell suppression is supposed to protect pupils in school statistics, but a suppressed number is not a secret. Two published totals that overlap can subtract down to it. The US Department of Education's disclosure-avoidance guidance and the statistical disclosure control handbook describe the problem; existing software such as sdcTable already protects linked tables. What felt missing for a school data officer was a *before-you-publish* check that combines outside public reports, keeps the draft private, and changes its answer when an archived bulletin turns up.

### What it does

Third Table reviews one proposed statistic against public publisher records:

- **Public evidence, with consent.** Each publisher origin is contacted only after its own approval. Records are strictly validated: exact scope codebook, unit, measure, census date and bounds. A visits count is excluded with a reason; an unrelated archive bulletin is blocked with a reason.
- **Private comparison.** The draft total is typed in an isolated worksheet on its own origin. It receives validated public records one way and returns nothing - not a count, not an error, not a frame height.
- **Exact, not heuristic.** A bounded integer solver returns the complete set of possible Grade 7 counts. The canonical case goes 18 → 1 with an exact total, 7 with a threshold statement, and 3 once the archive is included.
- **Escalation instead of reassurance.** When the archive narrows the baseline below the example rule, the product says the exposure already exists and that withholding cannot repair it. It never shows a green "safe" state and never certifies anonymity.
- **Revision-aware.** Evidence snapshots are immutable and monotonic; stale results are dropped, known archives stay mandatory until reset, and conflicting provenance must be adjudicated with a recorded reason.

### How it was built

- Dependency-free HTML, CSS and JavaScript for the console, worksheet and publishers.
- The official Open Agentic Web runtime (pinned commit `588a6b1`, Apache-2.0): a `release_review` network with front agent `review_guide`, specialist `scope_reader`, and three registered site actions, built with the official `build_network.mjs`.
- A strict public record contract (`tt.release/1`, `tt.catalogue/1`) with a duplicate-key-rejecting JSON parser, exact key sets and scope matching.
- A bitmask integer solver checked against an independent exhaustive oracle on 1,000 generated cases plus the specification's hand fixtures.
- The worksheet's inline bundle is generated and pinned by SHA-256 CSP hashes; a drift gate fails the build if it changes.
- Five origins deployed on Vercel (console, worksheet, and three publishers) with real CSP, CORS, no-referrer and no-store headers.

### Challenges

- **Keeping the draft out of the agent's world.** The worksheet is a cross-origin frame with a hash-pinned CSP, no storage, no network and no messages to the parent. The console has no draft fields at all.
- **Proving exclusion rather than asserting it.** CDN mirrors served HTML as `text/plain` with `nosniff`, so the worksheet could not be framed from a CDN. Individual mirrors also returned transient 404s. Both were found by testing, fixed by moving to Vercel, and recorded.
- **Browser-specific leaks.** On loopback hosts the runtime stores keys in a cookie that ignores ports, so the console and worksheet deliberately use different host names.
- **Honesty under pressure.** Several checks could not be completed (the provider's free model was rate-limited, NVDA couldn't be fully driven). The ledger records them as open instead of claiming completion.

### What was learned

- Exact feasible-set analysis is easy to get wrong in one direction: an exact private total must never leak into the band or threshold comparison, or every alternative collapses to one value. The test suite checks that explicitly for all 18 compatible totals.
- Agentic-web conformance is mostly about what a page *does* with its actions, not how it looks: a real model request, a grounded tool call, and a key that goes only to the router.
- A privacy claim needs negative evidence (paired network traces, blocked fetches, unreadable frames), not a promise in a prompt.

### Evidence and honest limits

- Official conformance checker: **PASS** on the public deployment, including a real Gemini model request answered 200 by `gemini-3.8-flash`.
- 35/35 Node tests; zero axe-core violations; paired draft network traces identical; no cookie or storage in the worksheet.
- All data is fictional. The five-value rule is an illustrative policy, not a measure of re-identification risk, differential privacy or legal compliance. A scoped review cannot certify anonymity. The CDN/mirror origins share one author. The screen-reader task, outside-developer adoption, usability sessions and the publisher agent networks remain open.

## Built with

HTML, CSS, JavaScript, Node.js, Open Agentic Web runtime, Neuro SAN, Ollama, Google Gemini, Vercel, GitHub Pages, CSP

## URL to your (public) open agentic web site

https://console-five-omega.vercel.app/

(Worksheet: https://third-table-worksheet.vercel.app/ · Publishers: https://third-table-foundation.vercel.app/, https://third-table-community.vercel.app/, https://third-table-archive.vercel.app/)

## Screenshot of your website

Upload the images in `docs/evidence/screenshots/` (all captured from the live Vercel origins):

| File | Origin / view |
|---|---|
| `console.png` | Review console — https://console-five-omega.vercel.app/ |
| `worksheet.png` | Isolated private worksheet — https://third-table-worksheet.vercel.app/ |
| `foundation.png` | Foundation publisher register — https://third-table-foundation.vercel.app/ |
| `community.png` | Community publisher register — https://third-table-community.vercel.app/ |
| `archive.png` | Archive publisher register — https://third-table-archive.vercel.app/ |

For the image carousel, lead with `console.png`, then `worksheet.png`, then the three publisher pages.

**Thumbnail:** `docs/diagrams/thumbnail.png` (or the vector `thumbnail.svg`) — a 16:9 card showing the canonical 18 / 1 / 7 / 3 results. Additional architecture views and the diagram generator are in `docs/diagrams/`.

## Additional tools or services built

- **Publisher adapter** (`sites/publisher-adapter/`): a documented static publisher with a validation CLI (`node tools/publish-check.mjs <dir>`), installed and checked on a third origin.
- **Strict release contract** (`shared/release-contract.mjs`): duplicate-key-rejecting JSON parser, byte-bounded reads, exact schema and scope matcher.
- **Conformance evidence** (`docs/evidence/`): a real local model trace with delegation and the official checker summary.

## Description of additional tools

The adapter lets another publisher join the exercise from documentation alone; the contract makes malformed or mismatched records fail closed before any arithmetic; the evidence folder records what was actually executed. None of these tools is a privacy certification.
