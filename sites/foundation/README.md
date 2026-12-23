# Foundation publisher

Static public register for the North District Foundation fictional exercise.

- `index.html`: human-readable release page and declared scope.
- `catalogue.json`: callable `tt.catalogue/1` inventory containing F1.
- `codebook.json`: plain-language definitions for the declared scope fields.
- `releases/F1-1.html`: canonical human page for F1 revision 1.
- `favicon.svg`: local vector mark.

F1 declares Grades 6 and 7 together equal 17 unique enrolled pupils on the 2026-10-01 census. Source URLs are bound to the deployed origin by `tools/prepare-vercel-publishers.mjs` and checked by `tools/publish-check.mjs`.

Origin: https://third-table-foundation.vercel.app/
