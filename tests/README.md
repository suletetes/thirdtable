# Tests

Dependency-free Node test suites. Run all of them with:

```sh
node --test tests/*.mjs
```

| File | Coverage |
|---|---|
| `core.test.mjs` | Canonical TT-01 case, archive recomputation, decision precedence, hand fixtures, 1,000 randomized cases against an independent exhaustive oracle, witness validity, N05 timing |
| `contract.test.mjs` | Strict JSON parsing, duplicate-key rejection, bounded streaming reads, exact release and catalogue schemas, field-level scope matching |
| `state.test.mjs` | Monotonic snapshots, provenance conflicts and adjudication, sticky archive, invalidation, stale-result rejection, reset |
| `bundle.test.mjs` | Worksheet build parity, hash-pinned CSP, absence of network/storage/messaging primitives, constant method note |
| `adapter.test.mjs` | Installed third-origin publisher, clean-copy adapter installation, rejection of malformed catalogues |

`TEST-RESULTS.txt` in the repository root records the last full TAP run.
