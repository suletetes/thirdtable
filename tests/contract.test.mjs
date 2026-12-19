import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ContractError, LIMITS, compareScope, maskOf, parseStrictJson, readBoundedBody,
  validateCatalogue, validateRelease, validateScope,
} from '../shared/release-contract.mjs';

const TODAY = '2026-12-19';
const SCOPES = {
  foundation: 'http://127.0.0.1:8081',
  community: 'http://127.0.0.1:8082',
  archive: 'http://127.0.0.1:8083',
};
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const reviewScope = {
  universe: 'north-2026-tutoring-register-v1', programme: 'tutoring', geography: 'district-north-v1',
  census: '2026-10-01', unit: 'unique-pupil', measure: 'enrolled', dedup: 'one-per-census',
  partition: 'grade-at-census-6-7-8-v1',
};
const record = (overrides = {}) => ({
  version: 'tt.release/1', publisher: 'foundation', id: 'F1', revision: 1,
  published: '2026-10-15', source: 'http://127.0.0.1:8081/releases/F1-1.html',
  scope: { ...reviewScope }, groups: ['g6', 'g7'], kind: 'exact', lower: 17, upper: 17,
  ...overrides,
});
const config = { id: 'foundation', origin: 'http://127.0.0.1:8081', releasePathPrefix: '/releases/' };

test('strict JSON rejects duplicate keys, trailing content and oversized payloads', () => {
  assert.deepEqual(parseStrictJson('{"a":[1,true,null,"x"]}'), { a: [1, true, null, 'x'] });
  assert.throws(() => parseStrictJson('{"a":1,"a":2}'), /Duplicate key/);
  assert.throws(() => parseStrictJson('{"a":1} trailing'), /Trailing content/);
  assert.throws(() => parseStrictJson('{"a":01}'), /Expected a comma|Invalid number|Trailing/);
  assert.throws(() => parseStrictJson('{"a":1,}'), /Expected a string key|Unexpected token/);
  assert.throws(() => parseStrictJson('"unterminated'), /Unterminated/);
  assert.throws(() => parseStrictJson('x'.repeat(LIMITS.maxCatalogueBytes + 1)), /limit/);
  const nested = `${'['.repeat(40)}${']'.repeat(40)}`;
  assert.throws(() => parseStrictJson(nested), /Nesting/);
});

test('bounded body reader aborts an oversized streaming response', async () => {
  const small = new Response('{"ok":true}');
  assert.equal(await readBoundedBody(small, 64), '{"ok":true}');
  const large = new Response('x'.repeat(1000));
  await assert.rejects(() => readBoundedBody(large, 100), ContractError);
});

test('the three published catalogues validate against their origins', () => {
  for (const [publisher, origin] of Object.entries(SCOPES)) {
    const catalogue = read(`../sites/${publisher}/catalogue.json`);
    validateCatalogue(catalogue, { [publisher]: { id: publisher, origin, releasePathPrefix: '/releases/' } }, { today: TODAY });
    assert.equal(catalogue.publisher, publisher);
    assert(catalogue.records.length >= 1);
  }
  const foundation = read('../sites/foundation/catalogue.json');
  assert.deepEqual(foundation.records.map((r) => [r.id, maskOf(r.groups), r.lower, r.upper]), [['F1', 3, 17, 17]]);
  const community = read('../sites/community/catalogue.json');
  assert.deepEqual(community.records.map((r) => [r.id, maskOf(r.groups), r.kind]), [['C1', 6, 'exact'], ['C2', 7, 'exact']]);
  const archive = read('../sites/archive/catalogue.json');
  assert.deepEqual(archive.records.map((r) => [r.id, r.kind, r.lower, r.upper]), [['H1', 'at-least', 34, 120], ['H2', 'exact', 12, 12]]);
});

test('structural violations are rejected field by field', () => {
  const bad = [
    record({ extra: 1 }),
    record({ groups: ['g6', 'g6'] }),
    record({ groups: [] }),
    record({ groups: ['g9'] }),
    record({ kind: 'exact', lower: 10, upper: 12 }),
    record({ kind: 'at-least', lower: 34, upper: 79 }),
    record({ kind: 'at-most', lower: 3, upper: 9 }),
    record({ lower: -1 }),
    record({ lower: 8, upper: 7 }),
    record({ revision: 0 }),
    record({ revision: 1.5 }),
    record({ publisher: 'community' }),
    record({ id: 'bad id!' }),
    record({ scope: { ...reviewScope, unit: '' } }),
    record({ scope: { ...reviewScope, extra: 'x' } }),
    record({ scope: { ...reviewScope, census: '2026-02-31' } }),
    record({ published: '2026-09-30' }),
    record({ published: '2027-01-01' }),
    record({ source: 'http://127.0.0.1:8081/releases/F1-1.html?x=1' }),
    record({ source: 'http://127.0.0.1:8081/releases/F1-1.html#frag' }),
    record({ source: 'http://user:pass@127.0.0.1:8081/releases/F1-1.html' }),
    record({ source: 'http://127.0.0.1:8082/releases/F1-1.html' }),
    record({ source: 'http://127.0.0.1:8081/private/F1-1.html' }),
    record({ source: 'ftp://127.0.0.1:8081/releases/F1-1.html' }),
  ];
  for (const candidate of bad) {
    assert.throws(() => validateRelease(candidate, config, { today: TODAY }), ContractError, JSON.stringify(candidate).slice(0, 120));
  }
  assert.doesNotThrow(() => validateRelease(record(), config, { today: TODAY }));
  assert.doesNotThrow(() => validateRelease(record({ kind: 'interval', lower: 10, upper: 20 }), config, { today: TODAY }));
});

test('catalogues reject unknown keys, wrong publishers, oversized lists and non-object bodies', () => {
  const base = read('../sites/foundation/catalogue.json');
  const configs = { foundation: config };
  assert.throws(() => validateCatalogue({ ...base, extra: 1 }, configs, { today: TODAY }), /unexpected extra/);
  assert.throws(() => validateCatalogue({ ...base, publisher: 'community' }, configs, { today: TODAY }), /No configured origin/);
  assert.throws(() => validateCatalogue({ ...base, version: 'tt.catalogue/2' }, configs, { today: TODAY }), /version/);
  assert.throws(() => validateCatalogue('nope', configs, { today: TODAY }), ContractError);
  const many = { ...base, records: Array.from({ length: LIMITS.maxCatalogueRecords + 1 }, (_, i) => record({ id: `F${i}` })) };
  assert.throws(() => validateCatalogue(many, configs, { today: TODAY }), /exceeds/);
});

test('scope matching separates compatible, explained exclusion and blocker', () => {
  const foundation = read('../sites/foundation/catalogue.json').records[0];
  assert.equal(compareScope(foundation.scope, reviewScope).status, 'compatible');

  const visits = read('../sites/community/catalogue.json').records.find((r) => r.id === 'C2');
  const visitsMatch = compareScope(visits.scope, reviewScope);
  assert.equal(visitsMatch.status, 'incompatible');
  assert.deepEqual(visitsMatch.mismatches.map((m) => m.field).sort(), ['census', 'measure', 'unit']);
  assert(visitsMatch.mismatches.every((m) => m.reason.length > 0));

  const sports = read('../sites/archive/catalogue.json').records.find((r) => r.id === 'H2');
  const sportsMatch = compareScope(sports.scope, reviewScope);
  assert.equal(sportsMatch.status, 'blocked');
  assert(sportsMatch.mismatches.some((m) => m.field === 'universe' && m.class === 'blocked'));
  assert(sportsMatch.mismatches.some((m) => m.field === 'programme' && m.class === 'incompatible'));

  const missing = { ...reviewScope };
  delete missing.dedup;
  assert.throws(() => compareScope(missing, reviewScope), /missing dedup/);
});

test('scope codebook strings are exact and bounded', () => {
  assert.doesNotThrow(() => validateScope(reviewScope));
  assert.throws(() => validateScope({ ...reviewScope, universe: 'x'.repeat(65) }), ContractError);
  assert.throws(() => validateScope({ ...reviewScope, geography: ' District ' }), ContractError);
  assert.throws(() => validateScope({ ...reviewScope, census: '2026-1-1' }), ContractError);
  assert.throws(() => validateScope({ ...reviewScope, measure: 7 }), ContractError);
});
