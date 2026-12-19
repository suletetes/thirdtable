// Third Table · portable public record contract (release protocol v1)
// Single source of truth: imported by the review console, inlined into the
// private worksheet bundle by tools/build-worksheet.mjs, and exercised by
// tests/contract.test.mjs. No dependencies, no network, no DOM.

export class ContractError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ContractError';
    this.field = field;
  }
}

export const LIMITS = Object.freeze({
  maxCatalogueRecords: 24,
  maxCatalogueBytes: 65536,
  maxFixtureBytes: 16384,
  maxConstraints: 24,
  maxScopeLength: 64,
  maxIdLength: 40,
  maxConfiguredOrigins: 8,
  maxOrigins: 8,
});

export const RELEASE_VERSION = 'tt.release/1';
export const CATALOGUE_VERSION = 'tt.catalogue/1';
export const IMPORT_PROTOCOL = 'tt.import/1';
export const CONTROL_PROTOCOL = 'tt.control/1';

export const SCOPE_FIELDS = Object.freeze([
  'universe', 'programme', 'geography', 'census',
  'unit', 'measure', 'dedup', 'partition',
]);

export const GROUP_BITS = Object.freeze({ g6: 1, g7: 2, g8: 4 });
export const GROUPS = Object.freeze(['g6', 'g7', 'g8']);
export const KINDS = Object.freeze(['exact', 'interval', 'at-least', 'at-most']);

const RELEASE_KEYS = Object.freeze([
  'version', 'publisher', 'id', 'revision', 'published', 'source',
  'scope', 'groups', 'kind', 'lower', 'upper',
]);
const CATALOGUE_KEYS = Object.freeze(['version', 'publisher', 'records']);
const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const CODEBOOK_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------------------
// Strict JSON: rejects duplicate keys, trailing content, invalid numbers and
// oversized payloads before anything is trusted. Never uses eval.
// ---------------------------------------------------------------------------

export function parseStrictJson(text, maxBytes = LIMITS.maxCatalogueBytes) {
  if (typeof text !== 'string') throw new ContractError('JSON input must be text');
  const bytes = new TextEncoder().encode(text).length;
  if (bytes > maxBytes) throw new ContractError(`JSON input is ${bytes} bytes; the limit is ${maxBytes}`);
  let i = 0;
  const fail = (message) => { throw new ContractError(`${message} (offset ${i})`); };
  const skip = () => {
    while (i < text.length) {
      const c = text.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13) i++; else break;
    }
  };
  function str() {
    i++;
    let out = '';
    for (;;) {
      if (i >= text.length) fail('Unterminated string');
      const c = text.charCodeAt(i);
      if (c === 34) { i++; return out; }
      if (c < 0x20) fail('Raw control character in string');
      if (c === 92) {
        i++;
        const e = text[i];
        const simple = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
        if (e === 'u') {
          const hex = text.slice(i + 1, i + 5);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail('Invalid unicode escape');
          out += String.fromCharCode(parseInt(hex, 16));
          i += 5;
          continue;
        }
        if (!(e in simple)) fail('Invalid escape');
        out += simple[e];
        i++;
        continue;
      }
      out += text[i];
      i++;
    }
  }
  function num() {
    const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
    if (!m) fail('Invalid number');
    i += m[0].length;
    const n = Number(m[0]);
    if (!Number.isFinite(n)) fail('Number is not finite');
    return n;
  }
  function value(depth) {
    if (depth > 32) fail('Nesting is too deep');
    skip();
    const c = text[i];
    if (c === '{') {
      i++;
      const obj = {};
      const seen = new Set();
      skip();
      if (text[i] === '}') { i++; return obj; }
      for (;;) {
        skip();
        if (text[i] !== '"') fail('Expected a string key');
        const key = str();
        if (seen.has(key)) fail(`Duplicate key ${JSON.stringify(key)}`);
        seen.add(key);
        skip();
        if (text[i] !== ':') fail('Expected a colon');
        i++;
        const v = value(depth + 1);
        Object.defineProperty(obj, key, { value: v, enumerable: true, configurable: true, writable: true });
        skip();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return obj; }
        fail('Expected a comma or closing brace');
      }
    }
    if (c === '[') {
      i++;
      const arr = [];
      skip();
      if (text[i] === ']') { i++; return arr; }
      for (;;) {
        arr.push(value(depth + 1));
        skip();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return arr; }
        fail('Expected a comma or closing bracket');
      }
    }
    if (c === '"') return str();
    if (c === '-' || (c >= '0' && c <= '9')) return num();
    if (text.startsWith('true', i)) { i += 4; return true; }
    if (text.startsWith('false', i)) { i += 5; return false; }
    if (text.startsWith('null', i)) { i += 4; return null; }
    fail('Unexpected token');
  }
  const result = value(0);
  skip();
  if (i !== text.length) fail('Trailing content after JSON value');
  return result;
}

// Read a response body with a hard byte cap, aborting while streaming.
export async function readBoundedBody(response, maxBytes = LIMITS.maxCatalogueBytes) {
  if (!response || !response.body || typeof response.body.getReader !== 'function') {
    const text = await response.text();
    if (new TextEncoder().encode(text).length > maxBytes) throw new ContractError('Response exceeds the byte limit');
    return text;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new ContractError(`Response exceeds ${maxBytes} bytes`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock?.();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder('utf-8', { fatal: true }).decode(merged);
}

// ---------------------------------------------------------------------------
// Structural and semantic validation
// ---------------------------------------------------------------------------

export function assertObject(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ContractError(`${label} must be an object`, label);
  }
  return value;
}

export function assertExactKeys(value, keys, label) {
  assertObject(value, label);
  const actual = Object.keys(value);
  const missing = keys.filter((k) => !actual.includes(k));
  const extra = actual.filter((k) => !keys.includes(k));
  if (missing.length || extra.length) {
    const parts = [];
    if (missing.length) parts.push(`missing ${missing.join(', ')}`);
    if (extra.length) parts.push(`unexpected ${extra.join(', ')}`);
    throw new ContractError(`${label}: ${parts.join('; ')}`, label);
  }
  return value;
}

export function isCalendarDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function todayIso(now = new Date()) {
  return new Date(now).toISOString().slice(0, 10);
}

export function validateScope(scope, label = 'scope') {
  assertExactKeys(scope, SCOPE_FIELDS, label);
  for (const field of SCOPE_FIELDS) {
    const value = scope[field];
    if (field === 'census') {
      if (!isCalendarDate(value)) throw new ContractError(`${label}.census must be an ISO calendar date`, `${label}.census`);
    } else if (typeof value !== 'string' || !CODEBOOK_PATTERN.test(value)) {
      throw new ContractError(`${label}.${field} must be an exact codebook string of 1-64 characters`, `${label}.${field}`);
    }
  }
  return scope;
}

export function validateGroups(groups, label = 'groups') {
  if (!Array.isArray(groups) || groups.length < 1 || groups.length > 3) {
    throw new ContractError(`${label} must list one to three grade groups`, label);
  }
  const seen = new Set();
  for (const group of groups) {
    if (typeof group !== 'string' || !(group in GROUP_BITS)) throw new ContractError(`${label} contains an unknown group`, label);
    if (seen.has(group)) throw new ContractError(`${label} repeats ${group}`, label);
    seen.add(group);
  }
  return groups;
}

export function maskOf(groups) {
  validateGroups(groups);
  return groups.reduce((mask, group) => mask + GROUP_BITS[group], 0);
}

export function groupCount(groups) {
  return validateGroups(groups).length;
}

export function describeGroups(groups) {
  validateGroups(groups);
  const names = { g6: 'Grade 6', g7: 'Grade 7', g8: 'Grade 8' };
  const labels = groups.map((g) => names[g]);
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}`;
}

function validateInteger(value, min, max, label) {
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new ContractError(`${label} must be a whole number from ${min} to ${max}`, label);
  }
  return value;
}

// config: { id, origin, releasePathPrefix }
export function validateRelease(record, config, { today = todayIso() } = {}) {
  assertExactKeys(record, RELEASE_KEYS, 'release');
  if (!config || typeof config !== 'object' || !config.id || !config.origin) {
    throw new ContractError('A publisher configuration is required', 'publisher');
  }
  if (record.version !== RELEASE_VERSION) throw new ContractError(`release.version must be ${RELEASE_VERSION}`, 'version');
  if (typeof record.publisher !== 'string' || !ID_PATTERN.test(record.publisher)) throw new ContractError('release.publisher is invalid', 'publisher');
  if (record.publisher !== config.id) throw new ContractError(`release.publisher ${record.publisher} is not bound to this origin`, 'publisher');
  if (typeof record.id !== 'string' || !ID_PATTERN.test(record.id)) throw new ContractError('release.id is invalid', 'id');
  validateInteger(record.revision, 1, Number.MAX_SAFE_INTEGER, 'revision');
  validateScope(record.scope);
  validateGroups(record.groups);
  const count = record.groups.length;
  if (!KINDS.includes(record.kind)) throw new ContractError('release.kind is unsupported', 'kind');
  validateInteger(record.lower, 0, 40 * count, 'lower');
  validateInteger(record.upper, 0, 40 * count, 'upper');
  if (record.lower > record.upper) throw new ContractError('release.lower exceeds release.upper', 'lower');
  if (record.kind === 'exact' && record.lower !== record.upper) throw new ContractError('An exact release requires lower === upper', 'upper');
  if (record.kind === 'at-least' && record.upper !== 40 * count) throw new ContractError('An at-least release requires the full group maximum as upper', 'upper');
  if (record.kind === 'at-most' && record.lower !== 0) throw new ContractError('An at-most release requires zero as lower', 'lower');
  if (!isCalendarDate(record.published)) throw new ContractError('release.published must be an ISO calendar date', 'published');
  if (!isCalendarDate(record.scope.census)) throw new ContractError('release.scope.census must be an ISO calendar date', 'scope.census');
  if (record.published < record.scope.census) throw new ContractError('release.published precedes the census date', 'published');
  if (today && record.published > today) throw new ContractError('A future release cannot count as public evidence', 'published');

  let url;
  try { url = new URL(record.source); } catch { throw new ContractError('release.source must be an absolute URL', 'source'); }
  if (!/^https?:$/.test(url.protocol)) throw new ContractError('release.source must use http(s)', 'source');
  if (url.username || url.password || url.search || url.hash) throw new ContractError('release.source must not contain credentials, a query or a fragment', 'source');
  if (url.origin !== config.origin) throw new ContractError('release.source does not match the configured publisher origin', 'source');
  const prefix = config.releasePathPrefix || '/releases/';
  if (!url.pathname.startsWith(prefix)) throw new ContractError(`release.source must be under ${prefix}`, 'source');
  return record;
}

export function validateCatalogue(catalogue, configs, options = {}) {
  assertExactKeys(catalogue, CATALOGUE_KEYS, 'catalogue');
  if (catalogue.version !== CATALOGUE_VERSION) throw new ContractError(`catalogue.version must be ${CATALOGUE_VERSION}`, 'version');
  if (typeof catalogue.publisher !== 'string' || !ID_PATTERN.test(catalogue.publisher)) throw new ContractError('catalogue.publisher is invalid', 'publisher');
  const config = configs instanceof Map ? configs.get(catalogue.publisher) : configs?.[catalogue.publisher];
  if (!config) throw new ContractError(`No configured origin for publisher ${catalogue.publisher}`, 'publisher');
  if (!Array.isArray(catalogue.records)) throw new ContractError('catalogue.records must be an array', 'records');
  if (catalogue.records.length > LIMITS.maxCatalogueRecords) throw new ContractError(`catalogue.records exceeds ${LIMITS.maxCatalogueRecords} entries`, 'records');
  catalogue.records.forEach((record) => validateRelease(record, config, options));
  return catalogue;
}

// ---------------------------------------------------------------------------
// Scope matching: compatible, explained exclusion, or blocker
// ---------------------------------------------------------------------------

// Fields whose difference is a known, explainable exclusion versus a blocker
// (missing / unknown version / ambiguous definition / unresolved overlap).
const INCOMPATIBLE_FIELDS = new Set(['unit', 'measure', 'census', 'geography', 'programme']);
const BLOCKED_FIELDS = new Set(['universe', 'partition', 'dedup']);

export function compareScope(recordScope, reviewScope) {
  validateScope(recordScope, 'record.scope');
  validateScope(reviewScope, 'review.scope');
  const mismatches = [];
  for (const field of SCOPE_FIELDS) {
    const expected = reviewScope[field];
    const actual = recordScope[field];
    if (!actual) {
      mismatches.push({ field, expected, actual: null, class: 'blocked', reason: `The release does not declare ${field}.` });
      continue;
    }
    if (actual === expected) continue;
    if (INCOMPATIBLE_FIELDS.has(field)) {
      mismatches.push({ field, expected, actual, class: 'incompatible', reason: `Different declared ${field}: ${actual} is not ${expected}.` });
    } else if (BLOCKED_FIELDS.has(field)) {
      mismatches.push({ field, expected, actual, class: 'blocked', reason: `Unverified ${field} version or definition: ${actual} is not ${expected}.` });
    } else {
      mismatches.push({ field, expected, actual, class: 'blocked', reason: `Ambiguous difference in ${field}.` });
    }
  }
  const status = mismatches.some((m) => m.class === 'blocked')
    ? 'blocked'
    : mismatches.length ? 'incompatible' : 'compatible';
  return { status, mismatches };
}

export function observationKey(origin, record) {
  return `${origin}|${record.publisher}|${record.id}|${record.revision}`;
}

export function canonicalRecord(record) {
  return JSON.stringify(record);
}

export function recordRow(record) {
  return { mask: maskOf(record.groups), lo: record.lower, hi: record.upper };
}
