# Third Table: Project Story

*What would this report reveal?*

## 1. The problem: a suppressed number is not a secret

Schools and public agencies must publish useful statistics about small populations while protecting the people inside them. The conventional remedy is cell suppression: hide a small count behind a dash or a "<5" marker. That works only while the cell stands alone. Two published totals that overlap can recover it by subtraction. A "15" for Grades 6 + 7 and a "17" for Grades 7 + 8, combined with a proposed "34" across all three grades, leave exactly one possible value for Grade 7: 2. Suppression did not protect the number; it only moved the arithmetic to the reader.

Statistical disclosure control is not new. The SDC handbook and implementations such as sdcTable already protect linked tables. What is missing in the day-to-day workflow is a *pre-publication decision check*: given the reports already public, and a specific draft I am about to release, how many values of the withheld cell remain possible, and does an archived report overturn my earlier answer? Answering that requires three things in one place: independently published public evidence, a genuinely private place to test the draft, and a decision record that changes when new evidence appears.

## 2. The idea

Third Table stages that decision.

A school data officer starts with an exact proposed total and a question: "Did at least 30 pupils participate?" Two publisher websites publish contextual aggregate releases in a strict public format. A review console collects those records with consent, checks that their declared populations match, and passes only validated public facts into an isolated worksheet. The officer types the draft total inside the worksheet, where an exact solver computes the complete set of protected Grade 7 counts before and after each candidate wording. Selecting alternative formats - exact total, fixed decade band, threshold statement, withholding - shows which ones answer the question and how many possibilities each leaves. Adding an archived bulletin immediately supersedes the old result and recomputes the baseline, exposing an earlier decision that can no longer be defended.

The product never certifies anonymity, never offers a green "safe" state, and never publishes anything on the officer's behalf.

## 3. The canonical case in numbers

Let \(a, b, c\) be the Grade 6, 7 and 8 counts, each a non-negative integer at most 40. The public exercise assumes one disjoint partition of the same census register.

| Source | Public fact | Decision |
|---|---|---|
| Foundation F1 | \(a + b = 17\) | Included |
| Community C1 | \(b + c = 19\) | Included |
| Community C2 | 17 tutoring visits in a different week | Excluded: different measure and period |
| Archive H1 | \(a + b + c \ge 34\) | Added during extended review |

From F1 and C1, \(a = 17 - b\) and \(c = 19 - b\), so \(t = a+b+c = 36 - b\). Non-negativity leaves \(b \in \{0, \dots, 17\}\), giving **18 possible values**. Testing a private exact total of 34 gives \(b = 2\), **one value**. A threshold statement "reached 30" leaves \(b \in \{0, \dots, 6\}\), giving **seven values**, and forces the answer "yes". Adding H1 gives \(b \in \{0, 1, 2\}\), giving **three values** even with no new draft. Withholding cannot repair that prior exposure, and the exact draft still makes it worse (one value).

To make the ambiguity tangible, the worksheet shows two compatible fictional populations, \((17, 0, 19)\) and \((11, 6, 13)\), both consistent with F1, C1 and the threshold statement. Neither is labelled the real register. Once H1 arrives, the second becomes impossible and is replaced by \((15, 2, 17)\). Two examples do not prove anonymity; the full feasible set determines the verdict.

The five-value minimum is an *illustrative review rule*, not a re-identification probability, a differential-privacy guarantee, or a legal standard.

## 4. Architecture and engineering

### Public evidence, consented and bounded

Each publisher serves a human-readable register, a codebook, and a JSON catalogue. The console validates the whole bounded list before using any row: exact schema keys, duplicate-key-rejecting JSON parsing, byte caps, ISO dates, a published date not before the census and not in the future, and source URLs restricted to the publisher's own origin and release path. Scope matching is field by field across programme, universe, geography, census, unit, measure, deduplication and partition. A different measure is an explained exclusion; an unverified universe or partition version is a blocker; a missing field never resolves to "compatible".

Each origin has its own consent card stating the exact origin, named network, public purpose, exact request, expected fields, selected provider, data excluded, and consent duration. Until the visitor approves that origin, no request is sent, including prefetch. Requests omit credentials, send no referrer, refuse redirects and bound the response body while streaming.

### A worksheet that is isolated by construction

The private worksheet is a separate origin with no cookie, no storage, no network and no analytics. It accepts validated public snapshots one way and never posts a message to its parent - not a result count, an error detail, or a frame height. Its single page is generated from source modules and pinned by a SHA-256 hash-pinned Content Security Policy; a drift test fails if the committed HTML differs by one byte from a fresh build. The console itself has no draft fields, so an agent or page script cannot read the proposed total even in principle.

### The exact solver and decision precedence

The solver enumerates the protected value and, for each, intersects integer intervals implied by every accepted constraint, returning distinct protected values and one witness per value. An independent exhaustive oracle enumerates all triples and must agree on 1,000 randomized cases plus the specification's hand fixtures, including witnesses, permutation invariance and monotonicity. Each candidate wording is recomputed from public facts alone: the exact draft is used only to check its own feasibility, never as a hidden observation in the band, threshold or withholding scenario. Decision precedence puts contradictory evidence and incompatible drafts ahead of any positive language; a baseline already below the rule escalates as "already exposed" and is never "repaired" by withholding.

### Revisions, conflicts and recovery

Snapshots are immutable and monotonic. Stale or repeated revisions are rejected; a known archive remains mandatory until reset; a later snapshot that omits known evidence yields "incomplete", never a clean bill of health. The same observation identity carrying different facts halts the review as a provenance conflict until a reviewer records a reasoned adjudication. Invalidating a refresh clears the active decision synchronously before any request goes out, and stale computation results are dropped when public or local revisions no longer match.

### Agentic layer

The public console runs the official Open Agentic Web browser runtime at a pinned upstream commit, with a `release_review` network generated by the official build tool. A front `review_guide` delegates to a `scope_reader` specialist and calls three registered read actions: listing configured catalogues, reading a declared public scope, and reading consent state. There are no write or publish tools and no private tools. The runtime's confirmation logic is therefore inert; no action can change a draft, approve a release, or contact a peer without consent. The deployment uses Gemini as its default and BYOK router, verified with a real model request by the official conformance checker; a local Ollama trace with front-to-specialist delegation is also preserved.

## 5. What was built and verified

Five HTTPS origins on Vercel: the review console, the private worksheet, and three publisher registers, all served with Content Security Policy, CORS, no-referrer and no-store headers. All data is fictional.

- **Mathematical correctness:** 35/35 Node tests pass; 1,000 randomized cases agree with an independent exhaustive oracle; TT-01 computes 18 → 1 → 7 → 3 from the engine, not hardcoded values.
- **Official conformance:** `check_site.mjs` reports **PASS** on the public URL, including a real model request answered 200 by `gemini-3.8-flash` and a grounded site-action call.
- **Privacy evidence:** paired runs with drafts 33 and 34 produced byte-identical network traces; the worksheet's `fetch` is blocked by CSP; parent and worksheet cannot read each other; no cookie or storage is present; no message is posted outward.
- **Accessibility:** axe-core reports zero violations after adding keyboard access to the runtime's chat log; keyboard order, focus rings, 320 px reflow, computed contrast and reduced-motion/forced-colours preferences were checked in a real browser. NVDA announced landmarks, headings and worksheet controls, though a complete screen-reader task remains open.
- **Reusable tooling:** a documented publisher adapter with a validation CLI, validated on a third-origin installation.

## 6. Challenges and decisions

- **Proving isolation rather than promising it.** Every boundary property was turned into an observable test: network traces, CSP rejection, cross-origin access attempts and export byte equality. A sandbox is still not proof against a hostile extension or a compromised host, and the product says so.
- **CDN assumptions that failed in testing.** jsDelivr serves HTML as `text/plain` with `nosniff`, so a framed worksheet could not render from the CDN; individual mirrors also returned transient 404s. Moving the worksheet and publishers to dedicated Vercel origins fixed this. On loopback, the runtime stores keys in a cookie that ignores ports, so the console and worksheet use different host names (`127.0.0.1` vs `localhost`).
- **The exact-total leakage trap.** Checking a proposed exact total for feasibility is necessary and must be ephemeral; carrying it into the alternative scenarios collapses every option to one value. A dedicated test over all 18 compatible totals enforces the separation.
- **Honest limits under deadline pressure.** When the official checker's real-model request hit provider rate limits, the ledger recorded the failure and the evidence rather than relaxing the claim. When the publisher-network shortcut was rejected by the official builder, the partial attempt was removed instead of shipping a broken artifact.

## 7. What was learned

Exact disclosure analysis is subtle in one specific way: what you *do not* feed into a comparison matters as much as what you do. Agentic-web conformance is mostly about observable behaviour - a real model call, a grounded tool result, a key confined to one router - rather than prose or appearance. And privacy evidence is largely negative evidence: the interesting proof is that no request, no message, no cookie and no storage appeared. That requires captures, not assurances.

## 8. Limitations and open work

All data is fictional and no institutional partnership is claimed. The five-value rule is illustrative, not a privacy guarantee; a scoped review cannot account for information outside the reviewed sources, and a matching scope string is a declaration, not proof of a shared real register. The public origins share one author, so distinct origins are a technical boundary rather than independent institutional ownership.

Open work: cross-origin publisher agent networks with shared bridge reads, a complete screen-reader task, outside-developer installation of the adapter, five usability sessions and an agent-versus-preset benchmark, and the human demo video and submission. These are tracked explicitly in `TASKS.md` rather than marked complete.
