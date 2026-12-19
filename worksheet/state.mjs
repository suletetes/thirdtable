// Third Table · public evidence revision state for the private worksheet.
// The worksheet owns the authoritative revision. It accepts only complete,
// strictly validated, monotonically newer public snapshots. Accepted public
// facts are cumulative: a later snapshot, a source removal or a failed refresh
// can never erase knowledge that was already public. Only a reset clears it.
// This module never contacts the network and never messages the parent.

import {
  CONTROL_PROTOCOL, IMPORT_PROTOCOL, LIMITS,
  canonicalRecord, compareScope, observationKey, validateRelease, validateScope,
} from '../shared/release-contract.mjs';

const PROVENANCE_KEYS = Object.freeze(['origin', 'releasePathPrefix', 'retrievedAt', 'sourceId', 'archive']);
const SOURCE_ID = /^[A-Za-z0-9_-]{1,40}$/;

export function createReviewState() {
  return {
    revision: 0,
    local: 0,
    records: [],
    archiveKnown: false,
    incomplete: true,
    incompleteReason: 'No public snapshot has been imported.',
    lastSnapshotComplete: false,
    conflicts: [],
    history: [],
    adjudications: [],
    decision: null,
    superseded: [],
    resetCount: 0,
  };
}

function provenanceError(provenance) {
  if (!provenance || typeof provenance !== 'object' || Array.isArray(provenance)) return 'provenance must be an object';
  const keys = Object.keys(provenance);
  const extra = keys.filter((k) => !PROVENANCE_KEYS.includes(k));
  const missing = PROVENANCE_KEYS.filter((k) => !keys.includes(k));
  if (missing.length || extra.length) return `provenance must contain exactly ${PROVENANCE_KEYS.join(', ')}`;
  let origin;
  try { origin = new URL(provenance.origin).origin; } catch { return 'provenance.origin must be an origin'; }
  if (origin !== provenance.origin) return 'provenance.origin must be a bare origin';
  if (typeof provenance.releasePathPrefix !== 'string' || !/^\/[A-Za-z0-9._@/-]*$/.test(provenance.releasePathPrefix)) return 'provenance.releasePathPrefix is invalid';
  if (typeof provenance.retrievedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(provenance.retrievedAt)) return 'provenance.retrievedAt must be an ISO instant';
  if (typeof provenance.sourceId !== 'string' || !SOURCE_ID.test(provenance.sourceId)) return 'provenance.sourceId is invalid';
  if (typeof provenance.archive !== 'boolean') return 'provenance.archive must be boolean';
  return null;
}

function sameFacts(a, b) {
  const strip = (r) => { const { revision, ...rest } = r; return JSON.stringify(rest); };
  return strip(a) === strip(b);
}

// Apply a validated public snapshot. Returns {accepted, reason?, added, deduped,
// conflicts, incomplete}. The caller renders only from the returned state.
export function applyImport(state, snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return { accepted: false, reason: 'Snapshot must be an object' };
  if (snapshot.protocol !== IMPORT_PROTOCOL) return { accepted: false, reason: 'Unknown snapshot protocol' };
  const keys = Object.keys(snapshot);
  const expected = ['protocol', 'revision', 'scope', 'complete', 'archiveKnown', 'records'];
  if (keys.length !== expected.length || expected.some((k) => !keys.includes(k))) return { accepted: false, reason: `Snapshot must contain exactly ${expected.join(', ')}` };
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 1) return { accepted: false, reason: 'Snapshot revision must be a positive whole number' };
  if (snapshot.revision <= state.revision) return { accepted: false, reason: `Stale or repeated snapshot: revision ${snapshot.revision} is not newer than ${state.revision}` };
  if (typeof snapshot.complete !== 'boolean') return { accepted: false, reason: 'Snapshot complete flag must be boolean' };
  if (typeof snapshot.archiveKnown !== 'boolean') return { accepted: false, reason: 'Snapshot archiveKnown flag must be boolean' };
  let scope;
  try { scope = validateScope(snapshot.scope, 'snapshot.scope'); } catch (error) { return { accepted: false, reason: error.message }; }
  if (!Array.isArray(snapshot.records) || snapshot.records.length > LIMITS.maxConstraints) return { accepted: false, reason: `Snapshot records must be an array of at most ${LIMITS.maxConstraints}` };

  const validated = [];
  for (const item of snapshot.records) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return { accepted: false, reason: 'Each record entry must be an object' };
    if (Object.keys(item).length !== 2 || !('record' in item) || !('provenance' in item)) return { accepted: false, reason: 'Each record entry must contain exactly record and provenance' };
    const problem = provenanceError(item.provenance);
    if (problem) return { accepted: false, reason: problem };
    let record;
    try {
      record = validateRelease(item.record, {
        id: item.record.publisher,
        origin: item.provenance.origin,
        releasePathPrefix: item.provenance.releasePathPrefix,
      });
    } catch (error) {
      return { accepted: false, reason: `Rejected release: ${error.message}` };
    }
    const match = compareScope(record.scope, scope);
    if (match.status !== 'compatible') {
      return { accepted: false, reason: `Release ${record.id} is not compatible with the review scope (${match.status})` };
    }
    validated.push({ record, provenance: { ...item.provenance } });
  }

  const existing = new Map(state.records.map((entry) => [entry.key, entry]));
  const knownKeys = new Set(existing.keys());
  const incomingKeys = new Set();
  let added = 0;
  let deduped = 0;
  const newConflicts = [];

  for (const { record, provenance } of validated) {
    const key = observationKey(provenance.origin, record);
    incomingKeys.add(key);
    const prior = existing.get(key);
    if (prior) {
      if (canonicalRecord(prior.record) === canonicalRecord(record)) {
        deduped++;
        continue;
      }
      if (!state.conflicts.some((c) => c.key === key)) {
        newConflicts.push(Object.freeze({ key, sameKey: true, reason: 'The same observation identity now carries different facts. Halt until the reviewer adjudicates.', existing: prior.record, incoming: record }));
      }
      continue;
    }
    // A different revision of the same release: retain both versions; a changed
    // fact set is a provenance conflict, an identical one is a deduplication.
    const sameRelease = state.records.filter((entry) => entry.record.publisher === record.publisher && entry.record.id === record.id);
    const entry = Object.freeze({
      key,
      record: Object.freeze({ ...record }),
      provenance: Object.freeze({ ...provenance }),
    });
    existing.set(key, entry);
    state.records.push(entry);
    added++;
    if (sameRelease.some((old) => !sameFacts(old.record, record))) {
      newConflicts.push(Object.freeze({ key, sameKey: false, reason: `Revision ${record.revision} of ${record.id} changes previously published facts. Halt until the reviewer adjudicates.`, existing: sameRelease.at(-1).record, incoming: record }));
    } else if (sameRelease.length) {
      deduped++;
    }
  }

  state.conflicts.push(...newConflicts);
  const incomingArchive = validated.some((v) => v.provenance.archive);
  if (incomingArchive) state.archiveKnown = true;
  const missingKnown = [...knownKeys].filter((key) => !incomingKeys.has(key));
  const archiveMissing = state.archiveKnown && !incomingArchive;
  const complete = snapshot.complete && missingKnown.length === 0 && !archiveMissing && state.conflicts.length === 0;
  state.lastSnapshotComplete = snapshot.complete;
  state.incomplete = !complete;
  state.incompleteReason = !snapshot.complete
    ? 'A required source or consent is missing from the newest snapshot.'
    : archiveMissing
      ? 'A known archive is missing from the newest snapshot. Prior evidence is retained as historical.'
      : missingKnown.length
        ? 'A previously known public record is missing from the newest snapshot. It is retained until an explicit factual review.'
        : state.conflicts.length
          ? 'Evidence has an unresolved provenance conflict.'
          : '';
  state.revision = snapshot.revision;
  state.local += 1;
  state.decision = null;
  state.history.push(Object.freeze({
    revision: snapshot.revision,
    records: validated.length,
    archiveKnown: state.archiveKnown,
    complete,
    reason: state.incompleteReason,
    at: validated[0]?.provenance.retrievedAt ?? null,
  }));
  return { accepted: true, added, deduped, conflicts: newConflicts.length, incomplete: state.incomplete };
}

// An invalidation from the console clears any pending result before a refresh.
export function applyInvalidate(state, control) {
  if (!control || typeof control !== 'object' || Array.isArray(control)) return { accepted: false, reason: 'Invalid control message' };
  const keys = Object.keys(control);
  const expected = ['protocol', 'type', 'revision', 'reason'];
  if (keys.length !== expected.length || expected.some((k) => !keys.includes(k))) return { accepted: false, reason: `Control must contain exactly ${expected.join(', ')}` };
  if (control.protocol !== CONTROL_PROTOCOL || control.type !== 'invalidate') return { accepted: false, reason: 'Unknown control protocol' };
  if (!Number.isSafeInteger(control.revision) || control.revision < 1) return { accepted: false, reason: 'Control revision must be a positive whole number' };
  if (control.revision <= state.revision) return { accepted: false, reason: `Stale control: revision ${control.revision} is not newer than ${state.revision}` };
  if (typeof control.reason !== 'string' || !control.reason || control.reason.length > 200) return { accepted: false, reason: 'Control reason must be 1-200 characters' };
  state.revision = control.revision;
  state.incomplete = true;
  state.incompleteReason = control.reason;
  state.local += 1;
  state.decision = null;
  return { accepted: true };
}

export function beginComputation(state) {
  state.local += 1;
  return { publicRevision: state.revision, localRevision: state.local };
}

export function isCurrent(state, token) {
  return Boolean(token) && token.publicRevision === state.revision && token.localRevision === state.local;
}

export function acceptResult(state, token, result) {
  if (!isCurrent(state, token)) return { accepted: false, reason: 'A newer revision exists; the stale result was dropped.' };
  state.decision = Object.freeze({ token: Object.freeze({ ...token }), result: Object.freeze({ ...result }) });
  return { accepted: true };
}

export function supersedeDecision(state) {
  if (!state.decision) return false;
  state.superseded.unshift(Object.freeze({ ...state.decision, supersededAtRevision: state.revision }));
  state.decision = null;
  return true;
}

// Record a factual adjudication. Old knowledge is never silently deleted: the
// chosen evidence set and reason are both appended to an immutable log.
export function adjudicateConflict(state, key, decision, reason) {
  const index = state.conflicts.findIndex((c) => c.key === key);
  if (index < 0) return { accepted: false, reason: 'No such conflict' };
  if (decision !== 'existing' && decision !== 'incoming') return { accepted: false, reason: 'Decision must be existing or incoming' };
  if (typeof reason !== 'string' || reason.trim().length < 3 || reason.length > 300) return { accepted: false, reason: 'Record a reason of 3-300 characters' };
  const conflict = state.conflicts[index];
  if (decision === 'incoming') {
    if (conflict.sameKey) {
      const entryIndex = state.records.findIndex((e) => e.key === key);
      if (entryIndex >= 0) {
        state.records[entryIndex] = Object.freeze({ ...state.records[entryIndex], record: Object.freeze({ ...conflict.incoming }) });
      }
    } else {
      state.records = state.records.filter((e) => !(e.record.publisher === conflict.incoming.publisher && e.record.id === conflict.incoming.id && e.key !== key));
    }
  } else if (!conflict.sameKey) {
    state.records = state.records.filter((e) => e.key !== key);
  }
  state.conflicts.splice(index, 1);
  state.adjudications.unshift(Object.freeze({ key, decision, reason, at: new Date().toISOString() }));
  if (!state.conflicts.length && state.lastSnapshotComplete) {
    state.incomplete = false;
    state.incompleteReason = '';
  }
  state.local += 1;
  state.decision = null;
  return { accepted: true };
}

export function activeRows(state) {
  return state.records.map((entry) => {
    const groups = entry.record.groups;
    const mask = groups.reduce((m, g) => m + ({ g6: 1, g7: 2, g8: 4 }[g] || 0), 0);
    return { mask, lo: entry.record.lower, hi: entry.record.upper };
  });
}

export function recordSummary(entry) {
  const r = entry.record;
  return `${r.publisher} · ${r.id} · r${r.revision}`;
}

export function resetReviewState(state) {
  const fresh = createReviewState();
  fresh.resetCount = (state?.resetCount ?? 0) + 1;
  return fresh;
}
