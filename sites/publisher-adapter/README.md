# Third Table · publisher adapter

A minimal static publisher that any developer can install on a new origin.
It serves one public codebook, one callable catalogue and human-readable
release pages. It never receives anything from the private worksheet.

## Install on a new origin

1. Copy `template/` to a new folder outside this project, for example `my-publisher/`.
2. Edit `publisher.json`:
   - `id`: 1–40 ASCII letters, digits, underscore or hyphen.
   - `name`: the human publisher name.
   - `origin`: the exact origin you will deploy to, for example `https://data.example.org`.
   - `releasePathPrefix`: keep `/releases/` unless you have a reason to change it.
3. Edit `catalogue.json`:
   - Keep `"version": "tt.catalogue/1"` and set `publisher` to your id.
   - Replace the example record. Every record needs the full scope codebook,
     a nonempty duplicate-free `groups` subset of `g6`, `g7`, `g8`,
     a supported `kind`, inclusive integer bounds and a `source` URL under
     your origin and release path.
   - At most 24 records. The whole catalogue must stay under 64 KiB.
4. Add a human page for each release under `releases/`, named exactly as the
   record's `source` path (for example `releases/EXAMPLE-1.html`).
5. Validate before serving:

   ```sh
   node tools/publish-check.mjs path/to/my-publisher
   ```

6. Serve it on its own origin and add it to `shared/config.mjs` in the review
   console if you are running the full exercise. A rebuild is required to add a
   peer; the runtime does not accept arbitrary plugin origins.

## Contract rules the checker enforces

- Extra fields at any level are rejected, and duplicate JSON keys are rejected.
- Scope values are exact case-sensitive codebook strings (a calendar date for
  `census`). Matching strings are a declaration, not proof of a shared register.
- `published` cannot precede `census` and cannot be in the future.
- Source URLs must use your configured origin, stay under the release path and
  contain no credentials, query or fragment.
- Exact releases require `lower === upper`; at-least uses the full group maximum
  as `upper`; at-most uses zero as `lower`.

## What this adapter cannot do

It cannot decide a release, read the private worksheet, receive review
outcomes, or prove that two publishers share a real population. It is a static
publisher, not a privacy authority.
