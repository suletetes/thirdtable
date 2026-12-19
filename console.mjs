// Third Table · public review console.
// Page-owned collection only: no model call, no official agent runtime and no
// prefetch. Each publisher origin is contacted only after its own explicit
// consent, with credentials omitted, no referrer, redirects refused and a
// bounded, strictly validated response. Public records travel one way into the
// private worksheet; the console never receives private results.

import { CONFIG } from './shared/config.mjs';
import {
  CONTROL_PROTOCOL, IMPORT_PROTOCOL, LIMITS,
  compareScope, describeGroups, parseStrictJson, readBoundedBody, todayIso, validateCatalogue,
} from './shared/release-contract.mjs';

const $ = (id) => document.getElementById(id);
const worksheet = $('worksheet');

const state = {
  revision: 0,
  sources: new Map(CONFIG.publishers.map((config) => [config.id, {
    config, consent: 'none', status: 'unchecked', records: [], error: null, loadedAt: null, archiveKnown: false,
  }])),
  activity: [],
  worksheetConnected: false,
  importedRevision: null,
};

function nextRevision() { return ++state.revision; }

function catalogueUrl(source) {
  const base = String(source.basePath || '/').replace(/\/+$/, '');
  return new URL(`${base}/catalogue.json`, source.origin).href;
}

function log(action, detail, outcome = 'ok') {
  state.activity.unshift({ action, detail, outcome, at: new Date().toISOString() });
  if (state.activity.length > 60) state.activity.length = 60;
}

function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined && text !== null) el.textContent = String(text);
  if (className) el.className = className;
  parent.append(el);
  return el;
}

function clear(el) { el.replaceChildren(); }

function postToWorksheet(message) {
  if (!worksheet.contentWindow) return false;
  worksheet.contentWindow.postMessage(message, CONFIG.worksheetOrigin);
  return true;
}

// Invalidate the worksheet BEFORE any refresh. The old recommendation must not
// survive while new public evidence is in flight.
function invalidate(reason) {
  if (!state.worksheetConnected) return;
  const revision = nextRevision();
  postToWorksheet({ protocol: CONTROL_PROTOCOL, type: 'invalidate', revision, reason: reason.slice(0, 200) });
  log('invalidate', `${reason} · revision ${revision}`, 'sent');
}

async function fetchCatalogue(source) {
  const url = catalogueUrl(source);
  const response = await fetch(url, {
    mode: 'cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (response.redirected) throw new Error('Unexpected redirect');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = response.headers.get('content-type') || '';
  if (!/^application\/json(?:;|$)/i.test(type)) throw new Error(`Unexpected content type: ${type || 'none'}`);
  const text = await readBoundedBody(response, LIMITS.maxCatalogueBytes);
  const catalogue = parseStrictJson(text, LIMITS.maxCatalogueBytes);
  validateCatalogue(catalogue, {
    [source.id]: { id: source.id, origin: source.origin, releasePathPrefix: source.releasePathPrefix },
  }, { today: todayIso() });
  return { catalogue, url, bytes: new TextEncoder().encode(text).length };
}

async function allowSource(sourceId) {
  const entry = state.sources.get(sourceId);
  if (!entry) return;
  entry.consent = 'allowed';
  entry.status = 'loading';
  entry.error = null;
  renderSources();
  invalidate(`Refreshing public evidence from ${entry.config.name}`);
  try {
    const { catalogue, url, bytes } = await fetchCatalogue(entry.config);
    entry.records = catalogue.records.map((record) => ({ record, scope: compareScope(record.scope, CONFIG.reviewScope) }));
    entry.status = 'loaded';
    entry.loadedAt = new Date().toISOString();
    if (entry.config.archive) entry.archiveKnown = true;
    log('GET', `${url} → 200 · ${bytes} bytes`, 'validated');
    log('validate', `${catalogue.records.length} records · ${entry.records.filter((r) => r.scope.status === 'compatible').length} compatible · ${entry.records.filter((r) => r.scope.status !== 'compatible').length} excluded or blocked`, 'ok');
  } catch (error) {
    entry.status = 'failed';
    entry.error = error?.message || String(error);
    log('GET', `${catalogueUrl(entry.config)}`, `failed · ${entry.error}`);
  }
  renderSources();
  renderActivity();
}

function declineSource(sourceId) {
  const entry = state.sources.get(sourceId);
  if (!entry || entry.status === 'loaded') return;
  entry.consent = 'declined';
  entry.status = 'declined';
  log('consent', `Declined ${entry.config.name}`, 'no request sent');
  renderSources();
  renderActivity();
}

function withdrawSource(sourceId) {
  const entry = state.sources.get(sourceId);
  if (!entry || entry.config.archive) return;
  entry.consent = 'withdrawn';
  invalidate(`Consent withdrawn for ${entry.config.name}`);
  log('consent', `Withdrawn for ${entry.config.name} · prior public facts retained`, 'incomplete');
  renderSources();
  renderActivity();
}

function buildSnapshot() {
  const required = CONFIG.publishers.filter((p) => p.required);
  const missing = required.filter((p) => state.sources.get(p.id).status !== 'loaded');
  const archive = state.sources.get('archive');
  const archiveKnown = archive.archiveKnown;
  const failed = [...state.sources.values()].some((s) => s.status === 'failed');
  const complete = missing.length === 0 && !failed && (!archiveKnown || archive.status === 'loaded');
  const records = [];
  for (const entry of state.sources.values()) {
    for (const item of entry.records) {
      if (item.scope.status !== 'compatible') continue;
      records.push({
        record: item.record,
        provenance: {
          origin: entry.config.origin,
          releasePathPrefix: entry.config.releasePathPrefix,
          retrievedAt: entry.loadedAt || new Date().toISOString(),
          sourceId: entry.config.id,
          archive: Boolean(entry.config.archive),
        },
      });
    }
  }
  return {
    protocol: IMPORT_PROTOCOL,
    revision: nextRevision(),
    scope: CONFIG.reviewScope,
    complete,
    archiveKnown,
    records,
  };
}

function importToWorksheet() {
  if (!state.worksheetConnected) return;
  const snapshot = buildSnapshot();
  if (!postToWorksheet(snapshot)) return;
  state.importedRevision = snapshot.revision;
  log('import', `Public snapshot revision ${snapshot.revision} sent to the worksheet · ${snapshot.records.length} records · ${snapshot.complete ? 'complete' : 'incomplete'}`, 'sent');
  $('import-status').textContent = `Revision ${snapshot.revision} sent one way. The worksheet returns nothing.`;
  renderActivity();
}

function renderConsentFacts(card, source) {
  const facts = add(card, 'dl', null, 'consent-facts');
  const pairs = [
    ['Origin', source.origin],
    ['Named network', `${source.network} / ${source.guide}`],
    ['Public purpose', 'Locate the public enrolment release that covers the North District tutoring census.'],
    ['Exact request', `GET ${catalogueUrl(source)}`],
    ['Expected fields', 'Publisher, release IDs, revisions, scope codebook, grade groups, kind, bounds, source URL.'],
    ['Model provider', 'None in this offline slice. Page-only collection.'],
    ['Data excluded', 'Your draft total, minimum rule, possible values, decision, notes and anything you type in the private worksheet.'],
    ['Duration', 'This review only. Consent ends on reset or reload.'],
  ];
  for (const [term, value] of pairs) {
    add(facts, 'dt', term);
    add(facts, 'dd', value, term === 'Origin' || term === 'Exact request' ? 'mono' : null);
  }
}

function renderSources() {
  const list = $('source-list');
  clear(list);
  for (const entry of state.sources.values()) {
    const { config } = entry;
    const card = add(list, 'article', null, 'source-card');
    const head = add(card, 'div', null, 'source-head');
    add(head, 'h3', config.name);
    const badge = entry.status === 'loaded' ? 'Consented · loaded'
      : entry.status === 'loading' ? 'Requesting'
        : entry.status === 'failed' ? 'Refresh failed'
          : entry.status === 'declined' ? 'Declined'
            : entry.status === 'withdrawn' ? 'Withdrawn'
              : 'Not requested';
    add(head, 'span', badge, `badge ${entry.status}`);
    add(card, 'p', config.origin, 'mono origin');

    if (entry.consent === 'none' && !config.archive) {
      add(card, 'p', 'Public release catalogue. No request is made until you allow this origin.', 'meta');
      renderConsentFacts(card, config);
      const actions = add(card, 'div', null, 'actions');
      const allow = add(actions, 'button', 'Allow this lookup');
      allow.type = 'button';
      allow.addEventListener('click', () => allowSource(config.id));
      const decline = add(actions, 'button', 'Decline', 'secondary');
      decline.type = 'button';
      decline.addEventListener('click', () => declineSource(config.id));
    } else if (config.archive && !entry.archiveKnown) {
      add(card, 'p', 'Not checked in this review. The archive is optional until you ask for it; once checked it remains mandatory until reset.', 'meta');
      const actions = add(card, 'div', null, 'actions');
      const check = add(actions, 'button', 'Check archive');
      check.type = 'button';
      check.addEventListener('click', () => allowSource(config.id));
      if (entry.status === 'declined') add(card, 'p', 'Declined. Ask again only by your own action.', 'meta');
    } else {
      if (entry.status === 'loading') add(card, 'p', 'Request in progress. The prior result is already invalidated.', 'meta');
      if (entry.error) add(card, 'p', `Error: ${entry.error}. Prior evidence is retained as historical.`, 'warn');
      if (config.archive && entry.archiveKnown) add(card, 'p', 'Archive is known. It cannot be removed until reset.', 'meta');
      const actions = add(card, 'div', null, 'actions');
      if (entry.status === 'loaded' || entry.status === 'failed') {
        const refresh = add(actions, 'button', 'Refresh public record', 'secondary');
        refresh.type = 'button';
        refresh.addEventListener('click', () => allowSource(config.id));
      }
      if (!config.archive && entry.status === 'loaded') {
        const withdraw = add(actions, 'button', 'Withdraw consent', 'secondary');
        withdraw.type = 'button';
        withdraw.addEventListener('click', () => withdrawSource(config.id));
      }
    }

    if (entry.records.length) {
      const records = add(card, 'ul', null, 'record-list');
      for (const { record, scope } of entry.records) {
        const item = add(records, 'li', null, `record ${scope.status}`);
        add(item, 'strong', `${record.id} · revision ${record.revision}`);
        const groups = record.groups.map((g) => g.replace('g', 'Grade ')).join(' + ');
        const value = record.lower === record.upper ? String(record.lower) : `${record.lower}–${record.upper}`;
        add(item, 'span', `${groups}: ${value} · ${record.kind}`);
        if (scope.status === 'compatible') {
          add(item, 'span', 'Compatible with the declared scope.', 'ok');
        } else {
          const reason = scope.mismatches.map((m) => m.reason).join(' ');
          add(item, 'span', scope.status === 'incompatible' ? `Excluded · ${reason}` : `Blocked · ${reason}`, 'warn');
          add(item, 'span', `Declared: ${record.scope.measure} / ${record.scope.unit} / ${record.scope.census}`, 'meta');
        }
      }
    }
  }
  const compatible = [...state.sources.values()].flatMap((s) => s.records).filter((r) => r.scope.status === 'compatible').length;
  $('import').disabled = compatible === 0 || !state.worksheetConnected;
  if (compatible === 0) $('import-status').textContent = 'No compatible public records yet.';
  else if (state.importedRevision === null) $('import-status').textContent = `${compatible} compatible public record(s) ready. Nothing is sent until you use them in the worksheet.`;
}

function renderActivity() {
  const list = $('activity');
  clear(list);
  if (!state.activity.length) {
    add(list, 'li', 'No external requests made.');
    return;
  }
  for (const entry of state.activity) {
    const item = add(list, 'li', null, `activity-item ${entry.outcome}`);
    add(item, 'span', entry.action.toUpperCase(), 'mono');
    add(item, 'span', entry.detail);
    add(item, 'span', entry.at.slice(11, 19) + 'Z', 'mono');
  }
}

function renderScope() {
  const dl = $('scope-facts');
  clear(dl);
  const scope = CONFIG.reviewScope;
  const facts = [
    ['Census day', scope.census],
    ['District', scope.geography],
    ['Programme', scope.programme],
    ['Counted unit', `${scope.unit} · ${scope.measure}`],
    ['Deduplication', scope.dedup],
    ['Partition', scope.partition],
    ['Protected cell', 'Grade 7 (Grade 6 and Grade 8 are unreviewed)'],
    ['Reporting question', 'Did at least 30 pupils participate?'],
  ];
  for (const [term, value] of facts) {
    add(dl, 'dt', term);
    add(dl, 'dd', value);
  }
}

function setupWorksheet() {
  let origin;
  try { origin = new URL(CONFIG.worksheetOrigin); } catch { origin = null; }
  if (!origin) {
    $('worksheet-note').textContent = 'The worksheet origin is misconfigured. No private worksheet was loaded.';
    return;
  }
  if (origin.origin === location.origin) {
    $('worksheet-note').textContent = 'Refused: the worksheet must never be same-origin with this console.';
    return;
  }
  worksheet.src = origin.href;
  worksheet.addEventListener('load', () => {
    state.worksheetConnected = true;
    log('worksheet', `Private worksheet loaded from ${origin.origin} · one-way channel`, 'ready');
    renderSources();
    renderActivity();
  });
}

$('import').addEventListener('click', importToWorksheet);

const presetQuestion = $('preset-question');
const presetAll = $('preset-all');
if (presetQuestion) presetQuestion.addEventListener('click', () => {
  document.getElementById('sources-title').scrollIntoView({ block: 'start', behavior: 'smooth' });
  log('preset', 'Question: which releases cover this census? · page-owned catalogue listing', 'ok');
  renderActivity();
});
if (presetAll) presetAll.addEventListener('click', () => {
  const next = [...state.sources.values()].find((s) => s.consent === 'none' && !s.config.archive);
  if (next) allowSource(next.config.id);
  else document.getElementById('sources-title').scrollIntoView({ block: 'start' });
});

renderSources();
renderActivity();
renderScope();
setupWorksheet();

// Public page object shared by the assistant's site actions and the manual UI.
// It can read only public configuration and consent state. The private draft,
// the feasible sets and the decision live in the cross-origin worksheet and are
// unreachable from here by construction.
export const App = Object.freeze({
  page: Object.freeze({
    listCatalogues() {
      return {
        scope: { ...CONFIG.reviewScope },
        protectedCell: 'g7',
        catalogueCount: CONFIG.publishers.length,
        catalogues: CONFIG.publishers.map((publisher) => ({
          id: publisher.id,
          name: publisher.name,
          origin: publisher.origin,
          catalogueUrl: catalogueUrl(publisher),
          archive: publisher.archive,
          required: publisher.required,
          network: null,
          note: 'No agent network is published by this publisher in the offline slice; the public catalogue is a plain CORS-readable JSON read.',
        })),
        worksheetOrigin: CONFIG.worksheetOrigin,
        privateInputsExcluded: true,
      };
    },
    getPublicScope(catalogueId) {
      const publisher = CONFIG.publishers.find((p) => p.id === catalogueId);
      if (!publisher) return { ok: false, reason: `NOT_LISTED: no configured catalogue is named ${String(catalogueId)}` };
      return {
        ok: true,
        catalogueId: publisher.id,
        publisher: publisher.name,
        origin: publisher.origin,
        scope: { ...CONFIG.reviewScope },
        protectedCell: 'g7',
        unreviewedCells: ['g6', 'g8'],
        partition: 'grade-at-census-6-7-8-v1',
        rule: 'thirdtable.rule/1',
        limitations: 'A matching scope string is a declaration, not proof that two publishers share a register. A scoped review cannot certify anonymity.',
      };
    },
    getConsentState() {
      return [...state.sources.values()].map((s) => ({ id: s.config.id, consent: s.consent, status: s.status, recordsLoaded: s.records.length }));
    },
  }),
});
