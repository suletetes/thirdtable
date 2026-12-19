# Upstream runtime pin (T01)

Recorded 2026-12-19. This file records what was actually pinned and inspected; it
does not claim a runtime integration that has not happened.

| Item | Value |
|---|---|
| Repository | https://github.com/cognizant-ai-labs/agentic-web |
| Pinned commit | `588a6b150af31d513a3a8df1be2349d51eabeb58` |
| Commit date | 2026-12-19 |
| Commit subject | Merge pull request #289 from saravana87/add-nijama |
| Licence | Apache License 2.0 (from the GitHub repository metadata) |
| Inspected | `skills/agentify-website/SKILL.md` at the pinned commit |

To reproduce the pin:

```sh
git clone https://github.com/cognizant-ai-labs/agentic-web
cd agentic-web
git checkout 588a6b150af31d513a3a8df1be2349d51eabeb58
```

## What the pin establishes

- The official agentify workflow, its runtime requirements (Node 22+), its build
  scripts (`build_network.mjs`, `serve_site.mjs`, `check_partner.mjs`) and the
  browser-runtime contract were read at one exact revision.
- The licence and source location of the upstream tool are recorded.

## What remains open

- No runtime files are vendored in this repository, and no `*.network.json`,
  manifest, bridge or discovery artifacts were generated. The HOCON networks are
  part of T06/T07 work.
- No model provider key or router is configured, so no front-agent delegation or
  provider trace exists (T07).
- The official page checker and conformance run were not executed (T16/T19).
- The pinned commit is newer than the specification's working reference; it was
  chosen as the latest reviewed revision on the pin date. Re-pin and re-read the
  skill if the upstream changes before release.
