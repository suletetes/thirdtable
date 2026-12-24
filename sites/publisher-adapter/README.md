# Third Table · publisher adapter

A minimal static publisher for the Third Table public record contract. It publishes one codebook, one callable catalogue and human-readable release pages. It never reads a private worksheet and never receives a review outcome.

## Install on a new origin

Run every command from the repository root.

1. Copy `template/` into a new directory outside this repository, for example `my-publisher/`.
2. Edit `publisher.json`. It must have exactly these four keys:
   - `id`: 1 to 40 ASCII letters, digits, underscore or hyphen.
   - `name`: non-empty human publisher name.
   - `origin`: exact HTTPS origin you will deploy to.
   - `releasePathPrefix`: keep `/releases/` unless you have a specific reason to change it.
3. Edit `catalogue.json`:
   - Keep `"version": "tt.catalogue/1"` and set `publisher` to your `id` at both the top level and on every record.
   - Replace the example record. Supported `kind` values are `exact` (requires `lower === upper`), `at-least` (requires `upper` equal to 40 times the group count), `at-most` (requires `lower === 0`) and `interval` (inclusive `lower` through `upper`).
   - Keep all eight `scope` strings from the template unless you are defining a new reviewed exercise. Valid strings are exact case-sensitive codebook names of 1 to 64 characters; `census` is an ISO calendar date (`YYYY-MM-DD`). `published` cannot precede `census` and cannot be in the future. See `codebook.json` for plain-language definitions.
   - `groups` is a nonempty duplicate-free subset of `g6`, `g7`, `g8`. Bounds are inclusive whole numbers from 0 to 40 times the group count.
   - `id` is 1 to 40 ASCII letters, digits, underscore or hyphen. At most 24 records, under 64 KiB total.
   - Set each `source` URL to `<your origin><releasePathPrefix><file>` with no credentials, query or fragment.
4. Add or rename a human page under `releases/` so its filename matches each record's `source` path (for example `releases/PARTNER-1.html`). Update `index.html` and `codebook.json` to replace the template's `example` publisher name and owner strings.
5. Validate before serving:

   ```sh
   node tools/publish-check.mjs path/to/my-publisher
   ```

6. Serve on its own origin with `Access-Control-Allow-Origin` on `catalogue.json`. To join the full exercise, add the publisher to `shared/config.mjs` in the review console and rebuild `deploy/console/` with `node tools/sync-vercel-sources.mjs` before redeploying the console. The runtime does not accept arbitrary plugin origins at run time.

## Contract checks

The checker loads the same strict validator used by the console:

- Extra fields at every level are rejected, and duplicate JSON keys are rejected.
- `publisher.json` must contain exactly the four keys listed above, and `name` must be a non-empty string.
- Scope values are exact case-sensitive codebook strings, with `census` as an ISO calendar date.
- Source URLs must use the configured origin and release path, with no credentials, query or fragment.
- Every `source` page must exist in the installation. `codebook.json` must be valid JSON and `index.html` must exist.

## Limits of the adapter

This is a static publisher, not a privacy authority. It cannot decide a release, inspect the private worksheet, receive review outcomes or prove that two publishers share a real population. Scope strings are declarations, not evidence of data quality.
