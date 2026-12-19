# Third Table

*What would this report reveal?*

A school publication review that keeps the proposed total inside an isolated
browser worksheet. Public publisher records are collected from separate origins
only after explicit consent; the private draft, the comparison and the decision
never leave the worksheet.

**Live demo:** <https://console-five-omega.vercel.app/>
**Private worksheet (public origin):** <https://third-table-worksheet.vercel.app/>
**Repository:** <https://github.com/suletetes/thirdtable>

## Verified status

- **Official conformance checker: PASS** on the public deployment
  (`conformance/check_site.mjs` from the pinned official runtime). The real
  cloud-model request is skipped without a provider key; the loopback-router
  check is a warning.
- **Official runtime integrated**: `release_review` network with front agent
  `review_guide` and specialist `scope_reader`, three registered site actions,
  generated manifest/bridge/discovery artifacts.
- **Real model call verified** with local Ollama `qwen2.5:1.5b`: trace in
  `docs/evidence/agent-trace-ollama-delegation.json`, including a front-agent →
  specialist delegation.
- **34/34 Node tests pass**, including 1,000 randomized cases against an
  independent exhaustive oracle.
- **Zero axe-core violations** in the console after fixing the runtime chat
  log's keyboard access.

## What works now

- Exact bounded integer solver for a three-grade partition. The canonical
  TT-01 case is computed by the engine: 18 possible Grade 7 values before
  publication, 1 after an exact total of 34, 7 after a threshold statement, and
  3 once the archive is included.
- Full decision precedence: conflicting evidence, incompatible draft, prior
  exposure, hold, insufficient for the goal, meets the example rule. No "safe"
  state and no privacy certificate.
- Strict public release contract (`tt.release/1`, `tt.catalogue/1`): duplicate
  JSON keys rejected, unknown fields rejected, byte limits enforced, scope
  matching with field-level reasons.
- Consent per publisher before any request; no prefetch; credentials omitted;
  no referrer; redirects refused; bounded responses.
- One-way import into the worksheet. The worksheet never messages its parent,
  never touches the network or storage, and runs under a hash-pinned CSP.
- Immutable evidence revisions, provenance conflicts with adjudication, a sticky
  archive, stale-result rejection and superseded history.
- Fixed redacted method note, print suppression, generated bundle with a drift
  gate.
- Publisher adapter with a validated third-origin installation.

## Run it

Node 22+.

```sh
node tools/serve.mjs
```

Open <http://127.0.0.1:8080>. The console, worksheet and publishers run on
separate origins. Request logs are written to `.logs/`.

The private worksheet's offline example alone: <http://localhost:8090>.

For a local assistant, open **⚙ AI model settings**, enter any key text, the
model tag (for example `qwen2.5:1.5b`) and the provider URL
`http://127.0.0.1:11434/v1` with Ollama running.

## Test it

```sh
node --test tests/*.mjs
node tools/build-worksheet.mjs --check
node tools/publish-check.mjs sites/clinic
```

The last full run is recorded in `TEST-RESULTS.txt` and
`docs/verification.md`.

## Layout

| Path | Purpose |
|---|---|
| `index.html`, `style.css`, `console.mjs` | Public review console |
| `worksheet/` | Private worksheet source, shell and generated page |
| `shared/` | Strict release contract and deployment configuration |
| `sites/` | Foundation, community, archive and adapter publishers |
| `runtime/`, `bridge/`, `agent-manifest.json`, `release_review.*` | Official runtime integration |
| `tools/` | Dev server, worksheet generator, publisher checker, public build |
| `tests/` | Node test suites |
| `docs/` | Upstream pin, deployment matrix, verification log, model trace |
| `deploy/` | Generated public deployment copy |
| `ThirdTable-Master-v1.1.md` | Authoritative specification |

## Limits

All data is fictional. The five-value rule is an illustrative policy, not a
privacy guarantee. A scoped review cannot certify anonymity. The worksheet
boundary does not protect against a hostile browser extension, a compromised
host or screen capture. The public CDN origins are mirrors of one repository
with one author: distinct origins are a technical boundary, not institutional
independence. The screen-reader run, cloud-provider trace, publisher agent
networks, usability sessions and submission remain open; see `TASKS.md`.
