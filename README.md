# Third Table

*What would this report reveal?*

A school publication review that keeps the proposed total inside an isolated
browser worksheet. Public publisher records are collected from separate origins
only after explicit consent; the private draft, the comparison and the decision
never leave the worksheet.

This is an offline/local implementation slice of the Open Agentic Web Challenge
entry. The official agent runtime, live deployment and model provider are **not**
integrated. See `TASKS.md` for the honest release ledger.

## What works now

- Exact bounded integer solver for a three-grade partition, with an independent
  exhaustive oracle in the tests. The canonical TT-01 case is computed by the
  engine: 18 possible Grade 7 values before publication, 1 after an exact total
  of 34, 7 after a threshold statement, and 3 once the archive is included.
- Full decision precedence: conflicting evidence, incompatible draft, prior
  exposure, hold, insufficient for the goal, meets the example rule. No "safe"
  state and no privacy certificate.
- Strict public release contract (`tt.release/1`, `tt.catalogue/1`): duplicate
  JSON keys rejected, unknown fields rejected, byte limits enforced, scope
  matching with field-level reasons.
- Three local publisher origins with canonical records, human release pages and
  codebooks. A visits decoy and a deliberately incompatible archive bulletin are
  excluded with reasons.
- Consent per publisher before any request; no prefetch; credentials omitted; no
  referrer; redirects refused; bounded responses.
- One-way import into the worksheet. The worksheet never messages its parent,
  never touches the network or storage, and runs under a hash-pinned CSP.
- Immutable evidence revisions, provenance conflicts with adjudication, a sticky
  archive, stale-result rejection and superseded history.
- Fixed redacted method note, print suppression, and a generated bundle with a
  drift gate.
- Publisher adapter with a validated third-origin installation.

## Run it

Node 22+ and Python are optional; the dev server is dependency-free Node.

```sh
node tools/serve.mjs
```

Open <http://127.0.0.1:8080>. The console, worksheet and publishers run on
separate ports as separate origins. Request logs are written to `.logs/`.

If you only want the private worksheet's offline example, open
<http://127.0.0.1:8090> after starting the server.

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
| `tools/` | Dev server, worksheet generator, publisher checker |
| `tests/` | Node test suites |
| `docs/` | Upstream pin, deployment matrix, verification log |
| `ThirdTable-Master-v1.1.md` | Authoritative specification |

## Limits

All data is fictional. The five-value rule is an illustrative policy, not a
privacy guarantee. A scoped review cannot certify anonymity. The worksheet
boundary does not protect against a hostile browser extension, a compromised
host or screen capture. No model, no official conformance, no public deployment
and no user study are claimed.
