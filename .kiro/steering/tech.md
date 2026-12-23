---
inclusion: always
---

# Technology

Dependency-free JavaScript (Node 22+), HTML and CSS. The browser runtime is the official Open Agentic Web runtime at pinned upstream commit `588a6b1` (Apache-2.0), copied unchanged into `runtime/`.

## Commands

```sh
node tools/serve.mjs                # six local origins with CSP, CORS, no-store
node --test tests/*.mjs             # 35 tests, five suites
node tools/publish-check.mjs sites/clinic
```

All modules are ES modules in the browser and toolchain. `shared/release-contract.mjs` is the single source of truth for the strict public record schema and is imported by the console, the publisher checker and the tests, and is inlined into the generated worksheet bundle.

## Ground rules

- Keep `worksheet/index.html` generated from `worksheet/shell.html`, `worksheet/style.css`, `shared/release-contract.mjs`, `worksheet/core.mjs`, `worksheet/state.mjs` and `worksheet/app.mjs`. Its CSP pins inline script and style by SHA-256 hash. `tests/bundle.test.mjs` enforces byte parity and forbids network, storage and `postMessage` primitives.
- Validate untrusted JSON with `parseStrictJson` and `readBoundedBody` before any arithmetic. Reject duplicate keys, extra fields, unbounded integers and mismatched scope strings.
- Recompute every alternative scenario from public rows only. The exact draft is checked for compatibility once and never becomes an observation in band, threshold or withholding scenarios.
- Keep the worksheet origin distinct by host name from the console origin on loopback, because the runtime's local setup cookie ignores ports.
- Preserve the vendored `runtime/` unchanged. Regenerate agent artifacts with the official `build_network.mjs`.
- Do not add secrets to tracked files. `.env` is ignored.
