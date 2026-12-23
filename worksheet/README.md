# Private worksheet

This origin renders the draft input, the exact comparison and the review output. It is never same-origin with the review console and is never loaded inside an agent runtime.

## Source and build

| File | Role |
|---|---|
| `core.mjs` | Exact bounded integer solver, candidate policy and decision precedence |
| `state.mjs` | Immutable evidence revisions, conflict adjudication, sticky archive, stale-result rejection |
| `app.mjs` | DOM rendering, strict text input, one-way snapshot handler |
| `shell.html`, `style.css` | Page template and design tokens |
| `index.html` | Generated single-page bundle |

Edit the source modules, then rebuild:

```sh
node tools/build-worksheet.mjs
node tools/build-worksheet.mjs --check
```

The generator inlines all modules and pins the inline script and style with SHA-256 hashes in the meta Content Security Policy. `tests/bundle.test.mjs` fails if `index.html` drifts from its sources or if the policy weakens.

## Isolation contract

The page carries `default-src 'none'`, `connect-src 'none'`, `form-action 'none'`, `base-uri 'none'` and no external links, images or scripts. It never calls `fetch`, `postMessage`, `localStorage`, `sessionStorage` or `indexedDB`. It accepts only validated `tt.import/1` and `tt.control/1` messages from the configured console origins and checks `event.source` plus `event.origin`.

Reset clears draft inputs, evidence, archive state and history. `pagehide` and persisted `pageshow` also clear private state. Printing the worksheet is suppressed; the only export is the constant redacted method note.
