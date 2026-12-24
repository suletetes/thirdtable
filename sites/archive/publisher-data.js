// Pure public data for the archive publisher. Safe for page and bridge contexts.
export const PUBLISHER = "archive";
export const ORIGIN = "https://third-table-archive.vercel.app";
export const CATALOGUE = {
  "version": "tt.catalogue/1",
  "publisher": "archive",
  "records": [
    {
      "version": "tt.release/1",
      "publisher": "archive",
      "id": "H1",
      "revision": 1,
      "published": "2026-11-20",
      "source": "http://127.0.0.1:8083/releases/H1-1.html",
      "scope": {
        "universe": "north-2026-tutoring-register-v1",
        "programme": "tutoring",
        "geography": "district-north-v1",
        "census": "2026-10-01",
        "unit": "unique-pupil",
        "measure": "enrolled",
        "dedup": "one-per-census",
        "partition": "grade-at-census-6-7-8-v1"
      },
      "groups": [
        "g6",
        "g7",
        "g8"
      ],
      "kind": "at-least",
      "lower": 34,
      "upper": 120
    },
    {
      "version": "tt.release/1",
      "publisher": "archive",
      "id": "H2",
      "revision": 1,
      "published": "2026-11-22",
      "source": "http://127.0.0.1:8083/releases/H2-1.html",
      "scope": {
        "universe": "north-2026-sports-register-v1",
        "programme": "sports-club",
        "geography": "district-north-v1",
        "census": "2026-10-01",
        "unit": "unique-pupil",
        "measure": "enrolled",
        "dedup": "one-per-census",
        "partition": "grade-at-census-6-7-8-v1"
      },
      "groups": [
        "g6",
        "g7",
        "g8"
      ],
      "kind": "exact",
      "lower": 12,
      "upper": 12
    }
  ]
};
export const RELEASE_IDS = CATALOGUE.records.map(r => r.id);

export function listReleases() {
  return {
    ok: true,
    publisher: PUBLISHER,
    origin: ORIGIN,
    scopeVersion: CATALOGUE.version,
    count: CATALOGUE.records.length,
    releases: CATALOGUE.records.map(r => ({ id: r.id, revision: r.revision, published: r.published, kind: r.kind, source: r.source })),
  };
}

export function getRelease(id, revision) {
  if (!RELEASE_IDS.includes(id)) return { ok: false, reason: 'NOT_LISTED: unknown release ID' };
  const matches = CATALOGUE.records.filter(r => r.id === id && (revision === undefined || r.revision === revision));
  if (!matches.length) return { ok: false, reason: 'NOT_LISTED: unknown revision for that release' };
  return { ok: true, release: matches[0] };
}
