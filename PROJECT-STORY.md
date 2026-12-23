# Third Table · Project Story

*What would this report reveal?*

## The problem

Schools and NGOs are required to publish useful statistics about small groups while protecting the individuals inside them. The usual tool is suppression: when a cell is too small, replace the number with a dash or a "<5" marker. That protects the cell only in isolation. Once two overlapping totals are public, a reader can subtract them and recover the hidden value. A suppressed number is not a secret; it is a constraint.

Statistical disclosure control is a mature field, and the handbook and existing software such as sdcTable already cover linked-table protection. But the everyday decision a school data officer faces is narrower and more practical: *I am about to publish this one number. Given everything already public, what would it reveal?* That question needs three things that are usually missing from one place: the outside public reports, a private place to test the draft, and a record that changes when an archived bulletin is discovered.

## The idea

Third Table is a publication review that answers that question before a release.

- Independent publisher websites describe, in a strict public format, what they have already published: which population, which grade groups, which unit, which census day, and what bounds.
- A public console collects those records only with explicit consent, validates them, and shows which ones are compatible, which are explained exclusions, and which are blocked.
- A private worksheet on its own origin receives the validated public records one way, accepts the reviewer's exact draft total, and computes the complete set of possible values for the withheld cell under each candidate wording.
- The reviewer sees the result change when an archive bulletin is added, and the earlier decision is marked superseded rather than quietly replaced.

The product never certifies anonymity and never shows a green "safe" state. It compares hypothetical releases and escalates when the reviewed evidence is already too narrow.

## The canonical case

A district tutoring programme has three grade groups. Grade 7 is the protected cell; every grade is publicly bounded 0–40. The public reports are:

- Foundation F1: Grades 6 and 7 together have 17 participants.
- Community C1: Grades 7 and 8 together have 19 participants.
- Community C2: 17 tutoring visits during the week - a different measure and period, so it is excluded.
- Archive H1: the same programme had at least 34 participants - added during extended review.

Writing *a*, *b*, *c* for Grades 6, 7, 8: *a* = 17 − *b* and *c* = 19 − *b*, so the total is 36 − *b* and non-negativity leaves *b* from 0 to 17 - **18 possible values**. An exact total of 34 forces *b* = 2 - **one value**. A threshold statement "reached 30" leaves *b* from 0 to 6 - **seven values**, and answers the original question. Adding the archive (total ≥ 34) leaves *b* from 0 to 2 - **three values**, below the illustrative five-value rule, so the review escalates even before any new draft. The exact draft would still reduce it to one, and that secondary warning is never suppressed.

Two compatible populations make the ambiguity concrete: (17, 0, 19) and (11, 6, 13) both satisfy F1 and C1 and the threshold claim. Neither is labelled the real register. After H1, the second is impossible and is replaced by (15, 2, 17).

## How it works

### The public side

Each publisher serves a human-readable register, a codebook and a callable JSON catalogue. The console validates the whole bounded list with a contract that rejects extra fields, duplicate JSON keys, oversized payloads, future-dated releases and source URLs that do not match the publisher's own origin. Scope matching is field by field: a different unit, measure or census is an explained exclusion; a different universe or partition version is a blocker. A consent card shows the exact origin, the exact request, the expected fields, what is excluded, and how long consent lasts. Nothing is requested before consent, there is no prefetch, credentials are omitted, no referrer is sent, redirects are refused and responses are read with a hard byte cap.

### The private side

The worksheet is a separate origin. It receives public snapshots one way and sends nothing back - no count, no error detail, no frame height. It runs under a Content Security Policy that pins its exact inline script and style by SHA-256 hash, so no injected or external script can run. It has no network access, no storage and no cookies. The draft total, the feasible sets, the witnesses and the decision exist only in that frame for the life of the tab.

### The mathematics

The solver enumerates the protected value and, for each, intersects integer intervals implied by every accepted row. It returns the exact projection - distinct protected values, not a count of populations - with one witness per value. An independent exhaustive oracle enumerates all triples and must agree on 1,000 generated cases, including permutation invariance and monotonicity. The policy recomputes every alternative from public facts only, so the exact total is never a hidden observation in the band or threshold scenario. That separation is tested for all 18 compatible totals.

### Revision handling

Evidence snapshots are immutable and monotonic. Repeated or stale snapshots are rejected. A known archive is sticky until reset. A later snapshot that omits known evidence can only make the review incomplete, never erase it. Conflicting provenance must be adjudicated with a recorded reason. A result computed against an older revision is dropped, never flashed as approval.

## Building it

The console is a two-agent official-runtime network: a front `review_guide` that delegates to `scope_reader` and calls three registered read actions - listing catalogues, reading a public scope, and reading consent state. The network, manifest, bridge and discovery files are generated by the official build script at a pinned upstream commit. The rest is deliberately dependency-free HTML, CSS and JavaScript, plus Node's built-in test runner.

The worksheet page is generated from the shared contract, the solver, the state machine and the UI, and its CSP hashes are computed at build time. A test fails if the committed page drifts from its sources by one byte.

Deployment is five distinct HTTPS origins: the console and worksheet on Vercel with real CSP and CORS headers, and the three publishers on their own Vercel origins. The console's assistant was verified with a real local model (Ollama) including front-agent → specialist delegation, and with Gemini for the official conformance check.

## Challenges

- **Isolation that is provable, not promised.** The worksheet had to be cross-origin, sandboxed, CSP-pinned, storage-free, network-free and one-way. Each property has a test: paired network traces for two different private drafts are identical; `fetch` is rejected by CSP; the parent cannot read the frame and the frame cannot read the parent; no message is ever posted outward.
- **Hosting details that break assumptions.** CDN mirrors serve HTML as `text/plain` with `nosniff`, so the worksheet could not be framed from a CDN. On loopback, the runtime saves keys in a cookie that ignores ports, so the console and worksheet use different host names. Both were discovered by testing, fixed, and recorded.
- **The temptation to overclaim.** A five-value threshold is easy to present as anonymity. It is not. The interface says "illustrative rule" everywhere and never offers a certificate.
- **Honest accounting.** Several checks could not be completed in this environment - a full screen-reader task, usability sessions, an outside developer, the publisher agent networks. They are listed as open in the ledger instead of being marked done.

## What was learned

- Exact disclosure analysis is subtle in one specific way: an exact private total must never constrain the comparison of alternative wordings, or every option collapses to a single value. The policy and its tests enforce that separation explicitly.
- Conformance is about behaviour, not appearance: a real model request, a grounded tool call, and a key that reaches only the declared router.
- Privacy evidence is mostly negative evidence - what did *not* happen - so it needs captures: network logs, blocked fetches, unreadable frames, byte-identical exports.
- A declaration is not a guarantee. Two catalogues can agree on every scope string and still describe different registers; the product requires human confirmation and says so.

## Limits

All data is fictional. The five-value rule is an illustrative policy and does not measure re-identification probability, differential privacy or legal compliance. A scoped review cannot account for information outside the reviewed sources, and it cannot certify anonymity. The worksheet boundary does not protect against a hostile browser extension, a compromised host or screen capture. The public mirrors share one author; distinct origins are a technical boundary, not institutional independence. The publisher sites are static catalogues, not agent networks, and the screen-reader, usability and submission work remains open.

## What comes next

Publisher agent networks with shared bridge reads, so the public assistant can consult a publisher's own agent across origins; a completed screen-reader pass; outside-developer adoption of the adapter; and the human usability study the submission plan describes.
