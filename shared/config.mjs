// Third Table · deployment configuration.
// Local development uses distinct ports as distinct origins. A production
// deployment replaces these with separate HTTPS origins; nothing else changes.

export const CONFIG = Object.freeze({
  consoleOrigin: 'http://127.0.0.1:8080',
  worksheetOrigin: 'http://localhost:8090',
  reviewScope: Object.freeze({
    universe: 'north-2026-tutoring-register-v1',
    programme: 'tutoring',
    geography: 'district-north-v1',
    census: '2026-10-01',
    unit: 'unique-pupil',
    measure: 'enrolled',
    dedup: 'one-per-census',
    partition: 'grade-at-census-6-7-8-v1',
  }),
  publishers: Object.freeze([
    Object.freeze({
      id: 'foundation',
      name: 'North District Foundation',
      origin: 'http://127.0.0.1:8081',
      network: 'foundation_register',
      guide: 'foundation_guide',
      basePath: '/',
      releasePathPrefix: '/releases/',
      archive: false,
      required: true,
    }),
    Object.freeze({
      id: 'community',
      name: 'North District Community Trust',
      origin: 'http://127.0.0.1:8082',
      network: 'community_register',
      guide: 'community_guide',
      basePath: '/',
      releasePathPrefix: '/releases/',
      archive: false,
      required: true,
    }),
    Object.freeze({
      id: 'archive',
      name: 'North District Public Archive',
      origin: 'http://127.0.0.1:8083',
      network: 'archive_register',
      guide: 'archive_guide',
      basePath: '/',
      releasePathPrefix: '/releases/',
      archive: true,
      required: false,
    }),
  ]),
});
