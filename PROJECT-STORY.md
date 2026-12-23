# Third Table: Project Story

*What would this report reveal?*

![Third Table canonical review](docs/images/hero.svg)

## 1. The problem

Schools and public agencies publish useful statistics about small populations while protecting the people inside them. Cell suppression hides a small number behind a dash or a "<5" marker. That protection holds only while the cell stands alone. Two published totals that overlap can recover it by subtraction. A "15" for Grades 6 + 7 and a "17" for Grades 7 + 8, combined with a proposed "34" across all three grades, leave exactly one possible value for Grade 7: 2. The hidden number was constrained all along.

Statistical disclosure control is an established discipline, and the SDC handbook plus implementations such as sdcTable protect linked tables. The everyday decision a school data officer faces is narrower: *given the reports already public, and a specific draft I am about to release, how many values of the withheld cell remain possible, and does an archived bulletin overturn my earlier answer?* Answering it requires outside public evidence, a private place to test the draft, and a decision record that updates when new evidence appears.

## 2. The product

Third Table stages that decision end to end.

- Three publisher websites publish contextual aggregate releases in a strict public format: universe, programme, geography, census, unit, measure, deduplication, partition, groups, kind and bounds.
- A review console collects those records with consent, validates the full catalogue, and separates compatible facts from explained exclusions and blockers.
- An isolated worksheet on its own origin receives validated public facts one way, accepts the reviewer's exact draft total, and computes the complete set of protected Grade 7 counts under each candidate wording.
- Selecting exact, band, threshold or withholding shows which options answer the reporting question and how many possibilities each preserves.
- Adding an archived bulletin immediately supersedes the old result, recomputes the baseline and records the earlier decision as historical.

## 3. The canonical case in numbers

Let \(a, b, c\) be the Grade 6, 7 and 8 counts, each a non-negative integer at most 40. The public exercise assumes one disjoint partition of the same census register.

| Source | Public fact | Decision |
|---|---|---|
| Foundation F1 | \(a + b = 17\) | Included |
| Community C1 | \(b + c = 19\) | Included |
| Community C2 | 17 tutoring visits in a different week | Excluded: different measure and period |
| Archive H1 | \(a + b + c \ge 34\) | Added during extended review |

From F1 and C1, \(a = 17 - b\) and \(c = 19 - b\), so \(t = a+b+c = 36 - b\). Non-negativity leaves \(b \in \{0, \dots, 17\}\), giving **18 possible values**. Testing a private exact total of 34 gives \(b = 2\), **one value**. A threshold statement "reached 30" leaves \(b \in \{0, \dots, 6\}\), giving **seven values** and forcing the answer "yes". Adding H1 gives \(b \in \{0, 1, 2\}\), **three values** even with no new draft. Withholding cannot repair that prior exposure, and the exact draft still narrows it to one value.

Two compatible fictional populations make the ambiguity concrete: \((17, 0, 19)\) and \((11, 6, 13)\) both satisfy F1, C1 and the threshold statement. Neither is labelled the real register. Once H1 arrives, the second is ruled out and replaced by \((15, 2, 17)\). The full feasible set, not two examples, determines the verdict.

The five-value minimum is an illustrative exercise rule, chosen to make the comparison visible.

## 4. Architecture

![Request flow](docs/diagrams/01-request-flow.svg)

![Privacy boundary](docs/diagrams/02-privacy-boundary.svg)

![Revision state](docs/diagrams/03-revision-state.svg)

### Consented public evidence

Each publisher serves a human-readable register, a codebook and a JSON catalogue. The console validates the whole bounded list before using any row: exact schema keys, duplicate-key-rejecting JSON parsing, byte caps, ISO dates, a publication date not before the census and not in the future, and source URLs bound to the publisher's origin and release path. Scope matching runs field by field across programme, universe, geography, census, unit, measure, deduplication and partition. A different measure is an explained exclusion; an unverified universe or partition version is a blocker.

Each origin has its own consent card showing the exact origin, named network, public purpose, exact request, expected fields, data excluded and consent duration. Requests omit credentials, send no referrer, refuse redirects and cap response bytes while streaming.

### Isolated private computation

The worksheet runs on its own origin with a Content Security Policy that pins its exact inline script and style by SHA-256 hash. It has no network, no storage, no cookies and no messages to the parent. The console has no draft fields, so neither a page script nor an agent can read the proposed total. The draft total, feasible sets, witnesses and decision exist only inside that frame for the life of the tab.

### Exact solver and decision precedence

The solver enumerates the protected value and, for each, intersects integer intervals implied by every accepted constraint. It returns distinct protected values and one witness per value. An independent exhaustive oracle enumerates all triples and must agree on 1,000 randomized cases plus the specification's hand fixtures, including witnesses, permutation invariance and monotonicity. Every candidate wording is recomputed from public facts alone, so the exact draft never becomes a hidden observation in the band, threshold or withholding scenario. That separation is tested across all 18 compatible totals.

Decision precedence puts contradictory evidence and incompatible drafts ahead of any positive language. A baseline already below the rule escalates as prior exposure, and the product never presents a green safe state.

### Immutable revisions

Evidence snapshots are immutable and monotonic. Repeated or stale revisions are rejected. A known archive stays mandatory until reset. A later snapshot that omits known evidence yields incomplete status rather than erasing it. Conflicting provenance halts the review until a reviewer records a reasoned adjudication. Refresh invalidation clears the active decision synchronously before any request goes out, and stale computation results are dropped when public or local revisions no longer match.

### Agentic layer

The public console runs the official Open Agentic Web browser runtime at pinned upstream commit `588a6b1`, with a `release_review` network generated by the official build tool. A front `review_guide` delegates to a `scope_reader` specialist and calls three registered read actions: listing configured catalogues, reading a declared public scope, and reading consent state. No write or publish tool is registered. The deployed router is Gemini, and the official checker confirms a real model request answered 200 by `gemini-3.8-flash`. A local Ollama trace captures real front-to-specialist delegation.

## 5. Engineering evidence

Five HTTPS origins run on Vercel with CSP, CORS, no-referrer and no-store headers: the console, worksheet and three publisher registers. All exercise data is fictional.

- **Official conformance:** PASS on the public deployment, including a real model request, a grounded site-action call and key confinement to the declared router.
- **Mathematical correctness:** 35/35 Node tests passing; 1,000 randomized cases agree with an independent exhaustive oracle; TT-01 computes 18 to 1 to 7 to 3 from the engine.
- **Private boundary:** paired runs with drafts 33 and 34 produced identical network traces; outbound fetch is blocked by CSP; the parent and worksheet cannot read each other; no cookie or storage is written; no message is posted outward.
- **Accessibility:** zero axe-core violations after adding keyboard access to the runtime chat log; keyboard order, focus rings, 320 px reflow, computed contrast and reduced motion checked in Chrome. NVDA announced landmarks, headings and worksheet controls.
- **Reusable tooling:** a documented publisher adapter with a validation CLI, installed and checked on a third origin.
- **Diagrams as code:** pure hand-drawn SVG views generated by `tools/generate_svg_views.mjs`, with inline vector icons and no external assets.

## 6. Engineering decisions

- **Negative evidence for isolation.** Every boundary property has an observable test: paired network traces, CSP rejection, cross-origin access attempts and byte-identical exports.
- **Origin separation by host name.** jsDelivr serves HTML as `text/plain` with `nosniff`, so the worksheet runs on a dedicated Vercel host. On loopback, the runtime shares setups through a host cookie that ignores ports, so local console and worksheet use different host names.
- **Separating the exact total from alternatives.** Checking a proposed exact total for feasibility is necessary and must remain ephemeral. Dedicated tests verify that the exact total never constrains the band, threshold or withholding scenarios.
- **Measured claims.** When the official checker's real-model request hit provider rate limits, the ledger recorded the exact status and the evidence. When the builder rejected a toolbox shortcut for publisher networks, the partial files were removed rather than shipped.
- **Generated artifacts.** The worksheet HTML is built from source modules with SHA-256 CSP hashes, and a drift gate rejects any committed mismatch.

## 7. What the build demonstrates

Exact disclosure analysis is subtle in one specific way: what you do not feed into a comparison matters as much as what you do. Agentic-web conformance is about observable behaviour, a real model call, a grounded tool result and a key that reaches only the declared router. Privacy evidence is largely negative evidence, so it needs captures of requests that were never sent, frames that cannot be read and files that never changed.

## 8. Scope and next milestones

The exercise is scoped to one protected cell, exact integer counts and fictional public fixtures. Public origins share one author and serve declared scope strings that must be confirmed by a reviewer before combining registers. The five-value minimum is an exercise policy for comparing wordings, not a re-identification model.

Next engineering milestones are tracked in `TASKS.md`: cross-origin publisher agent networks with shared bridge reads, a complete screen-reader task, adoption of the publisher adapter by another developer, and a measured usability study.
