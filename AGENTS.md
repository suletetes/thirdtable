# AGENTS.md

Third Table is a dependency-free browser application for pre-publication statistical disclosure review. Read `.kiro/steering/product.md`, `tech.md` and `structure.md` before making changes.

## Working rules

1. Run `node --test tests/*.mjs` after any code change. All 35 tests must pass.
2. Keep the private worksheet strictly isolated: no network, no storage, no cookies, no messages to the parent, hash-pinned CSP, no external links or assets.
3. Treat public records as untrusted input. Use `shared/release-contract.mjs` for parsing and scope validation. Never map text from an agent reply into numeric constraints.
4. Keep the exact private draft out of all alternative scenarios, prompts, URLs, headers and exports.
5. Do not edit vendored `runtime/` files or generated artifacts by hand. Edit their sources and regenerate.
6. Never commit `.env` or provider keys.
7. Use exact scope strings and case-sensitive matching. A declared match is not proof of a shared real register.
8. Write clear technical prose without em dashes.
