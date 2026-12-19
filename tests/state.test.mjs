import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptResult, activeRows, adjudicateConflict, applyImport, applyInvalidate,
  beginComputation, createReviewState, isCurrent, resetReviewState, supersedeDecision,
} from '../worksheet/state.mjs';

const scope = {
  universe: 'north-2026-tutoring-register-v1', programme: 'tutoring', geography: 'district-north-v1',
  census: '2026-10-01', unit: 'unique-pupil', measure: 'enrolled', dedup: 'one-per-census',
  partition: 'grade-at-census-6-7-8-v1',
};
const provenance = (sourceId, origin, archive = false) => ({
  origin, releasePathPrefix: '/releases/', retrievedAt: '2026-12-19T10:00:00Z', sourceId, archive,
});
const release = (publisher, id, revision, groups, kind, lower, upper, origin) => ({
  version: 'tt.release/1', publisher, id, revision, published: '2026-11-20',
  source: `${origin}/releases/${id}-${revision}.html`, scope: { ...scope }, groups, kind, lower, upper,
});
const F1 = release('foundation', 'F1', 1, ['g6', 'g7'], 'exact', 17, 17, 'http://127.0.0.1:8081');
const C1 = release('community', 'C1', 1, ['g7', 'g8'], 'exact', 19, 19, 'http://127.0.0.1:8082');
const H1 = release('archive', 'H1', 1, ['g6', 'g7', 'g8'], 'at-least', 34, 120, 'http://127.0.0.1:8083');
const entry = (record, archive = false) => ({ record, provenance: provenance(record.publisher, new URL(record.source).origin, archive) });
const snapshot = (revision, records, { complete = true, archiveKnown = false } = {}) => ({
  protocol: 'tt.import/1', revision, scope, complete, archiveKnown, records,
});

test('a CDN-style release path prefix (with @version) is accepted', () => {
  const state = createReviewState();
  const origin = 'https://fastly.jsdelivr.net';
  const prefix = '/gh/suletetes/thirdtable@main/deploy/sites/foundation/releases/';
  const cdnRecord = { ...F1, source: `${origin}${prefix}F1-1.html` };
  const result = applyImport(state, snapshot(1, [{ record: cdnRecord, provenance: { ...provenance('foundation', origin), releasePathPrefix: prefix } }]));
  assert.equal(result.accepted, true);
  assert.equal(state.records.length, 1);
});

test('monotonic snapshots: stale and repeated revisions are rejected', () => {
  const state = createReviewState();
  const first = applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  assert.equal(first.accepted, true);
  assert.equal(state.revision, 1);
  assert.equal(state.incomplete, false);
  assert.equal(state.records.length, 2);
  assert.deepEqual(activeRows(state), [{ mask: 3, lo: 17, hi: 17 }, { mask: 6, lo: 19, hi: 19 }]);
  const repeated = applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  assert.equal(repeated.accepted, false);
  assert.match(repeated.reason, /Stale or repeated/);
  const older = applyImport(state, snapshot(0, [entry(F1)]));
  assert.equal(older.accepted, false);
});

test('known archive is sticky and a missing known record makes the review incomplete', () => {
  const state = createReviewState();
  applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  applyImport(state, snapshot(2, [entry(F1), entry(C1), entry(H1, true)], { archiveKnown: true }));
  assert.equal(state.archiveKnown, true);
  assert.equal(state.records.length, 3);
  const later = applyImport(state, snapshot(3, [entry(F1), entry(C1)], { complete: true }));
  assert.equal(later.accepted, true);
  assert.equal(state.archiveKnown, true);
  assert.equal(state.records.length, 3, 'archive record is retained');
  assert.equal(state.incomplete, true);
  assert.match(state.incompleteReason, /archive/i);
  assert.match(state.incompleteReason, /historical/i);
});

test('invalidation clears a pending decision and stale results cannot be accepted', () => {
  const state = createReviewState();
  applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  const token = beginComputation(state);
  assert.equal(isCurrent(state, token), true);
  const invalidated = applyInvalidate(state, { protocol: 'tt.control/1', type: 'invalidate', revision: 2, reason: 'Refreshing public evidence' });
  assert.equal(invalidated.accepted, true);
  assert.equal(state.incomplete, true);
  assert.equal(isCurrent(state, token), false);
  const stale = acceptResult(state, token, { headline: 'old' });
  assert.equal(stale.accepted, false);
  assert.match(stale.reason, /stale/i);
  assert.equal(state.decision, null);
  const again = applyInvalidate(state, { protocol: 'tt.control/1', type: 'invalidate', revision: 2, reason: 'again' });
  assert.equal(again.accepted, false);
  const fresh = beginComputation(state);
  assert.equal(acceptResult(state, fresh, { headline: 'fresh' }).accepted, true);
  assert.equal(supersedeDecision(state), true);
  assert.equal(state.superseded.length, 1);
  assert.equal(state.decision, null);
});

test('same identity with different facts is a provenance conflict until adjudicated', () => {
  const state = createReviewState();
  applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  const altered = { ...F1, lower: 16, upper: 16 };
  const conflictImport = applyImport(state, snapshot(2, [entry(altered), entry(C1)]));
  assert.equal(conflictImport.accepted, true);
  assert.equal(state.conflicts.length, 1);
  assert.equal(state.incomplete, true);
  const key = state.conflicts[0].key;
  assert.equal(adjudicateConflict(state, key, 'existing', 'Source confirmed the original revision; the altered copy was a test.').accepted, true);
  assert.equal(state.conflicts.length, 0);
  assert.equal(state.records[0].record.lower, 17);
  assert.equal(state.adjudications[0].decision, 'existing');
});

test('a changed later revision is retained as a conflict and adjudication picks the valid set', () => {
  const state = createReviewState();
  applyImport(state, snapshot(1, [entry(F1), entry(C1), entry(H1, true)], { archiveKnown: true }));
  const H1r2 = { ...H1, revision: 2, lower: 35 };
  applyImport(state, snapshot(2, [entry(F1), entry(C1), entry(H1r2, true)], { archiveKnown: true }));
  assert.equal(state.conflicts.length, 1);
  assert.equal(state.conflicts[0].sameKey, false);
  const key = state.conflicts[0].key;
  assert.equal(adjudicateConflict(state, key, 'incoming', 'Bulletin revision 2 corrected the lower bound; revision 1 is superseded.').accepted, true);
  assert.equal(state.records.filter((r) => r.record.id === 'H1').length, 1);
  assert.equal(state.records.find((r) => r.record.id === 'H1').record.revision, 2);
});

test('identical records deduplicate and incompatible scopes are refused', () => {
  const state = createReviewState();
  const result = applyImport(state, snapshot(1, [entry(F1), entry(F1), entry(C1)]));
  assert.equal(result.added, 2);
  assert.equal(result.deduped, 1);
  assert.equal(state.records.length, 2);

  const other = createReviewState();
  const visits = { ...C1, id: 'C2', revision: 1, scope: { ...scope, measure: 'visits', unit: 'attendance' }, source: 'http://127.0.0.1:8082/releases/C2-1.html' };
  const refused = applyImport(other, snapshot(1, [entry(visits)]));
  assert.equal(refused.accepted, false);
  assert.match(refused.reason, /not compatible/);
});

test('malformed provenance and protocols fail closed', () => {
  const state = createReviewState();
  assert.equal(applyImport(state, { protocol: 'tt.import/1' }).accepted, false);
  assert.equal(applyImport(state, snapshot(1, [{ record: F1, provenance: { origin: 'http://127.0.0.1:8081' } }])).accepted, false);
  assert.equal(applyImport(state, snapshot(1, [{ record: F1, provenance: { ...provenance('foundation', 'http://127.0.0.1:8081'), origin: 'http://127.0.0.1:8081/' } }])).accepted, false);
  assert.equal(applyInvalidate(state, { protocol: 'tt.control/1', type: 'invalidate', revision: 1, reason: 7 }).accepted, false);
});

test('history entries are immutable and reset clears every private trace', () => {
  const state = createReviewState();
  applyImport(state, snapshot(1, [entry(F1), entry(C1)]));
  const historyEntry = state.history[0];
  assert(Object.isFrozen(historyEntry));
  assert.throws(() => { historyEntry.revision = 99; });
  assert.throws(() => { state.records[0].record.lower = 0; });
  const fresh = resetReviewState(state);
  assert.equal(fresh.records.length, 0);
  assert.equal(fresh.history.length, 0);
  assert.equal(fresh.archiveKnown, false);
  assert.equal(fresh.revision, 0);
  assert.equal(fresh.resetCount, 1);
});
