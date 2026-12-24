// Pure public data for the community publisher. Safe for page and bridge contexts.
export const PUBLISHER = "community";
export const ORIGIN = "https://third-table-community.vercel.app";
export const CATALOGUE = {
  "version": "tt.catalogue/1",
  "publisher": "community",
  "records": [
    {
      "version": "tt.release/1",
      "publisher": "community",
      "id": "C1",
      "revision": 1,
      "published": "2026-11-02",
      "source": "http://127.0.0.1:8082/releases/C1-1.html",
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
        "g7",
        "g8"
      ],
      "kind": "exact",
      "lower": 19,
      "upper": 19
    },
    {
      "version": "tt.release/1",
      "publisher": "community",
      "id": "C2",
      "revision": 1,
      "published": "2026-12-16",
      "source": "http://127.0.0.1:8082/releases/C2-1.html",
      "scope": {
        "universe": "north-2026-tutoring-register-v1",
        "programme": "tutoring",
        "geography": "district-north-v1",
        "census": "2026-12-15",
        "unit": "attendance",
        "measure": "visits",
        "dedup": "one-per-census",
        "partition": "grade-at-census-6-7-8-v1"
      },
      "groups": [
        "g6",
        "g7",
        "g8"
      ],
      "kind": "exact",
      "lower": 17,
      "upper": 17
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
