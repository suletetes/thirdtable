# Upstream runtime pin (T01)

Recorded 2026-12-19, updated 2026-12-20.

| Item | Value |
|---|---|
| Repository | https://github.com/cognizant-ai-labs/agentic-web |
| Pinned commit | `588a6b150af31d513a3a8df1be2349d51eabeb58` |
| Commit date | 2026-12-19 |
| Commit subject | Merge pull request #289 from saravana87/add-nijama |
| Licence | Apache License 2.0 |
| Inspected | `skills/agentify-website/SKILL.md`, its `references/`, `runtime/` and `scripts/build_network.mjs` at the pinned commit |

To reproduce the pin:

```sh
git clone https://github.com/cognizant-ai-labs/agentic-web
cd agentic-web
git checkout 588a6b150af31d513a3a8df1be2349d51eabeb58
```

## What was done at this pin

- The agentify workflow, runtime contract, provider notes and conformance guide
  were read at this exact revision.
- The runtime was copied unchanged into `runtime/` (Apache-2.0; see its
  `LICENSE.txt`).
- `skills/agentify-website/scripts/build_network.mjs` generated
  `release_review.network.json`, `agent-mcp.json`, the `.well-known` discovery
  files and the `bridge/` artifacts from `release_review.hocon` and
  `agent-manifest.json`.
- `conformance/check_site.mjs` was run against the local site and against the
  public deployment: **PASS** on both. See `docs/verification.md`.

## What remains open

- A cloud provider key (`CONFORMANCE_OPENROUTER_API_KEY`) for the checker's one
  real model request. A real model call is verified locally with Ollama instead.
- Agent networks on the publisher origins. The publishers are static,
  CORS-readable catalogues, not agent sites, so cross-origin agent-to-agent calls
  are not implemented.
- The official checker warns that the default router is loopback Ollama (M4).
  Visitors supply their own key through the BYOK router.
- Re-pin and re-read the skill if upstream changes before release. The pinned
  commit is the latest reviewed revision on the pin date.
