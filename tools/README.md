# Tools

| Script | Purpose |
|---|---|
| `serve.mjs` | Local multi-origin server with CSP, CORS, no-referrer, no-store and request logs |
| `build-worksheet.mjs` | Generates `worksheet/index.html` from source modules and pins SHA-256 CSP hashes. `--check` fails on drift |
| `publish-check.mjs` | Validates an installed publisher directory against the strict public contract and confirms each source page exists |
| `build-public.mjs` | Generates `deploy/` for GitHub Pages and refuses builds with duplicate or local origins |
| `prepare-vercel-publishers.mjs` | Rewrites publisher source URLs for Vercel origins and patches the console config and manifest |
| `generate_svg_views.mjs` | Generates the pure SVG architecture views with inline vector icons |
| `generate_diagrams.py` | Earlier `diagrams` library generator, retained for reference |

All tools use the Node or Python standard library. Run them from the repository root unless a script expects its own project directory.
