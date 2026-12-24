# Independent publisher adapter installation exercise

Date: 2026-12-24.

A fresh-context general-purpose agent with no prior knowledge of this repository was asked to install the static publisher adapter from `sites/publisher-adapter/README.md` alone, without reading other project files except the template and the checker it named.

## Result

- Verdict: PASS on the first validation attempt.
- Target: `independent-adapter/`, publisher `partner`, origin `https://partner.example`.
- Checker output: `OK partner · https://partner.example · 1 record(s) · 717 bytes`.
- Elapsed estimate: about 4 minutes including documentation reading, edits and validation.
- Repository state: unchanged by the installation.

## Friction recorded and addressed in the README

1. Supported `kind` values and their bound rules were not listed in the install steps. Now enumerated.
2. Valid scope values and their source of truth were not stated. Now documented with the codebook pointer and character/date rules.
3. No instruction to update `codebook.json` and `index.html`, so a stale installation passed silently. Now explicit.
4. No instruction on renaming the template release page. Now explicit.
5. Record `id` format was unspecified. Now documented.
6. `publisher.json` exact key set and `name` constraint were implicit. Now explicit.
7. Command working directory was implicit. Now stated.
8. Step 6 referred to a rebuild without a command. Now names `node tools/sync-vercel-sources.mjs`.

This is an independent fresh-context agent exercise, not adoption by an outside human developer. Outside-developer adoption with a human participant remains open evidence.
