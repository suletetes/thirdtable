---
inclusion: always
---

# Product

Third Table is a pre-publication review tool for small-cell statistical disclosure. A reviewer tests a proposed total against consented public reports inside an isolated browser worksheet and chooses wording that answers the public question without revealing a withheld count.

Tagline: What would this report reveal?

## Canonical exercise (TT-01)

Fictional North District tutoring census, 2026-10-01. Three disjoint grade groups (g6, g7, g8), each 0 to 40, one protected cell (g7), illustrative minimum of 5 possible values.

| Evidence | Possible g7 values |
|---|---|
| Foundation F1 (g6+g7 = 17) + Community C1 (g7+g8 = 19) | 18 |
| Plus exact proposed total 34 | 1 |
| Plus threshold statement "reached 30" | 7 |
| Plus Archive H1 (total >= 34) | 3 |

All numbers are computed by the solver in `worksheet/core.mjs`. Never hardcode them in UI copy.

## Non-negotiable product rules

- One declared protected cell per exercise. Explicitly list unreviewed cells.
- Only bounded non-negative whole counts over a disjoint three-way partition with an agreed universe.
- Every publisher origin requires explicit consent before any request. No prefetch, no credentials, no referrer, redirects refused, bounded responses.
- The proposed total, minimum rule, feasible sets, witnesses and decision exist only in the private worksheet.
- No autonomous publishing, compliance certificate or universal safety score.
- Five possible values is an illustrative exercise rule, not an anonymity guarantee.
- Every complete result names scope, predicate, dates, rule version, unreviewed cells and the limitations sentence.
