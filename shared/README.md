# Shared contracts and configuration

| File | Purpose |
|---|---|
| `release-contract.mjs` | Strict duplicate-key-rejecting JSON parser, byte-bounded body reader, exact `tt.release/1` and `tt.catalogue/1` validators, field-level scope matcher |
| `config.mjs` | Local console origin, worksheet origin, review scope codebook and configured publisher origins |

`release-contract.mjs` is imported by the console, the publisher checker and the tests, and is inlined into the generated worksheet bundle. This gives the console and the worksheet the same validation rules.

The review scope declares one universe, programme, geography, census day, unit, measure, deduplication rule and partition version. Scope equality is exact and case-sensitive. A matching declaration is the basis for review, and the reviewer confirms that the underlying populations agree.
