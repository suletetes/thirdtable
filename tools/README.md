# Tools

| Script | Purpose |
|---|---|
| `serve.mjs` | Local multi-origin server with CSP, CORS, no-referrer, no-store and request logs |
| `publish-check.mjs` | Validates an installed publisher directory against the strict public contract and confirms each source page exists |
| `sync-vercel-sources.mjs` | Syncs generated source folders into the Vercel project directories while preserving their configuration |
| `build-publisher-networks.mjs` | Generates official-runtime network sources, site actions and shared bridge reads for the three publishers |

All tools use the Node standard library. Run them from the repository root.
