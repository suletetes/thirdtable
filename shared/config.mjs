// Third Table · deployment configuration.
// Local development uses distinct ports as distinct origins. A production
// deployment replaces these with separate HTTPS origins; nothing else changes.

export const CONFIG = Object.freeze({
  consoleOrigin: 'https://suletetes.github.io',
  worksheetOrigin: 'https://third-table-worksheet.vercel.app',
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
      origin: 'https://fastly.jsdelivr.net',
      network: 'foundation_register',
      guide: 'foundation_guide',
      basePath: '/gh/suletetes/thirdtable@main/deploy/sites/foundation',
      releasePathPrefix: '/gh/suletetes/thirdtable@main/deploy/sites/foundation/releases/',
      archive: false,
      required: true,
    }),
    Object.freeze({
      id: 'community',
      name: 'North District Community Trust',
      origin: 'https://gcore.jsdelivr.net',
      network: 'community_register',
      guide: 'community_guide',
      basePath: '/gh/suletetes/thirdtable@main/deploy/sites/community',
      releasePathPrefix: '/gh/suletetes/thirdtable@main/deploy/sites/community/releases/',
      archive: false,
      required: true,
    }),
    Object.freeze({
      id: 'archive',
      name: 'North District Public Archive',
      origin: 'https://testingcf.jsdelivr.net',
      network: 'archive_register',
      guide: 'archive_guide',
      basePath: '/gh/suletetes/thirdtable@main/deploy/sites/archive',
      releasePathPrefix: '/gh/suletetes/thirdtable@main/deploy/sites/archive/releases/',
      archive: true,
      required: false,
    }),
  ]),
});
