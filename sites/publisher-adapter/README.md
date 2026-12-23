# Third Table · publisher adapter

A minimal static publisher for the Third Table public record contract. It publishes one codebook, one callable catalogue and human-readable release pages. It never reads a private worksheet and never receives a review outcome.

## Install on a new origin

1. Copy `template/` into a new directory outside this repository, for example `my-publisher/`.
2. Edit `publisher.json`:
   - `id`: 1 to 40 ASCII letters, digits, underscore or hyphen.
   - `name`: human publisher name.
   - `origin`: exact HTTPS origin you will deploy to.
   - `releasePathPrefix`: keep `/releases/` unless you have a specific reason to change it.
3. Edit `catalogue.json`:
   - Keep `"version": "tt.catalogue/1"` and set `publisher` to your id.
   - Replace the example record. Each record requires the full scope codebook, a nonempty duplicate-free `groups` subset of `g6`, `g7`, `g8`, a supported `kind`, inclusive integer bounds, and a `source` URL under your origin and release path.
   - At most 24 records, under 64 KiB total.
4. Add a human page for each release under `releases/`, matching the record's `source` path exactly.
5. Validate before serving:

   ```sh
   node tools/publish-check.mjs path/to/my-publisher
   ```

6. Serve on its own origin and add it to `shared/config.mjs` in the review console if it will take part in the full exercise. Adding a peer requires a rebuild, because the runtime does not accept arbitrary plugin origins.

## Contract checks

The checker loads the same strict validator used by the console:

- Extra fields at every level are rejected, and duplicate JSON keys are rejected.
- Scope values are exact case-sensitive codebook strings, with `census` as an ISO calendar date.
- `published` cannot precede `census` and cannot be in the future.
- Source URLs must use the configured origin and release path, with no credentials, query or fragment.
- Exact releases require `lower === upper`; `at-least` uses the full group maximum as `upper`; `at-most` uses zero as `lower`.
- Every `source` page must exist in the installation.

## Limits

This is a static publisher, not a privacy authority. It cannot decide a release, inspect the private worksheet, receive review outcomes or prove that two publishers share a real population. Scope strings are declarations, not evidence of data quality.
