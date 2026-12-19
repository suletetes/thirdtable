// Third Table · private worksheet UI.
// Runs only inside the isolated worksheet origin. Never contacts the network,
// never uses storage or cookies, and never sends a message to the parent.
// It accepts one-way public snapshots from the review console.

const CONSOLE_ORIGINS = Object.freeze(['http://127.0.0.1:8080', 'http://localhost:8080', 'https://suletetes.github.io', 'https://console-five-omega.vercel.app']);
const FIXTURE_RETRIEVED_AT = '2026-12-19T09:00:00Z';
const PUBLISHER_ORIGINS = Object.freeze({
  foundation: 'http://127.0.0.1:8081',
  community: 'http://127.0.0.1:8082',
  archive: 'http://127.0.0.1:8083',
});
const EXERCISE_SCOPE = Object.freeze({
  universe: 'north-2026-tutoring-register-v1',
  programme: 'tutoring',
  geography: 'district-north-v1',
  census: '2026-10-01',
  unit: 'unique-pupil',
  measure: 'enrolled',
  dedup: 'one-per-census',
  partition: 'grade-at-census-6-7-8-v1',
});
const PROTECTED_GRADE = 'Grade 7';

const FIXTURES = Object.freeze([
  Object.freeze({
    record: Object.freeze({
      version: 'tt.release/1', publisher: 'foundation', id: 'F1', revision: 1,
      published: '2026-10-15', source: 'http://127.0.0.1:8081/releases/F1-1.html',
      scope: EXERCISE_SCOPE, groups: ['g6', 'g7'], kind: 'exact', lower: 17, upper: 17,
    }),
    provenance: Object.freeze({ origin: PUBLISHER_ORIGINS.foundation, releasePathPrefix: '/releases/', retrievedAt: FIXTURE_RETRIEVED_AT, sourceId: 'foundation', archive: false }),
  }),
  Object.freeze({
    record: Object.freeze({
      version: 'tt.release/1', publisher: 'community', id: 'C1', revision: 1,
      published: '2026-11-02', source: 'http://127.0.0.1:8082/releases/C1-1.html',
      scope: EXERCISE_SCOPE, groups: ['g7', 'g8'], kind: 'exact', lower: 19, upper: 19,
    }),
    provenance: Object.freeze({ origin: PUBLISHER_ORIGINS.community, releasePathPrefix: '/releases/', retrievedAt: FIXTURE_RETRIEVED_AT, sourceId: 'community', archive: false }),
  }),
  Object.freeze({
    record: Object.freeze({
      version: 'tt.release/1', publisher: 'archive', id: 'H1', revision: 1,
      published: '2026-11-20', source: 'http://127.0.0.1:8083/releases/H1-1.html',
      scope: EXERCISE_SCOPE, groups: ['g6', 'g7', 'g8'], kind: 'at-least', lower: 34, upper: 120,
    }),
    provenance: Object.freeze({ origin: PUBLISHER_ORIGINS.archive, releasePathPrefix: '/releases/', retrievedAt: FIXTURE_RETRIEVED_AT, sourceId: 'archive', archive: true }),
  }),
]);

const $ = (id) => document.getElementById(id);
const totalInput = $('total');
const minimumInput = $('minimum');
const totalError = $('total-error');
const minimumError = $('minimum-error');

let state = createReviewState();
state.mode = 'fixture';

function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined && text !== null) el.textContent = String(text);
  if (className) el.className = className;
  parent.append(el);
  return el;
}

function clear(el) { el.replaceChildren(); }

function fixtureSnapshot(includeArchive) {
  return {
    protocol: IMPORT_PROTOCOL,
    revision: includeArchive ? 2 : 1,
    scope: EXERCISE_SCOPE,
    complete: true,
    archiveKnown: includeArchive,
    records: FIXTURES.filter((f) => includeArchive || !f.provenance.archive).map((f) => ({ record: { ...f.record }, provenance: { ...f.provenance } })),
  };
}

function loadFixture(includeArchive = false) {
  if (state.mode !== 'fixture') {
    state = resetReviewState(state);
    state.mode = 'fixture';
  }
  if (state.archiveKnown && !includeArchive) return;
  const snapshot = fixtureSnapshot(includeArchive || state.archiveKnown);
  applyImport(state, snapshot);
  renderAll();
  compare();
}

function summarize(values) {
  if (!values.length) return 'No possible value';
  const parts = [];
  let start = values[0];
  let prev = values[0];
  for (let i = 1; i <= values.length; i++) {
    const v = values[i];
    if (v === prev + 1) { prev = v; continue; }
    parts.push(start === prev ? String(start) : `${start}–${prev}`);
    if (v !== undefined) { start = v; prev = v; }
  }
  return `${parts.join(', ')} (${values.length} ${values.length === 1 ? 'value' : 'values'})`;
}

function parseWholeNumber(text) {
  const trimmed = text.trim();
  if (!/^\d{1,3}$/.test(trimmed)) return null;
  return Number(trimmed);
}

function setFieldError(input, errorEl, message) {
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
    input.focus();
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

function compare() {
  setFieldError(totalInput, totalError, null);
  setFieldError(minimumInput, minimumError, null);
  if (state.incomplete || state.conflicts.length) { renderBlocked(); return; }
  const total = parseWholeNumber(totalInput.value);
  if (total === null || total > 120) { setFieldError(totalInput, totalError, 'Enter a whole number from 0 to 120, with no sign, fraction or separator.'); return; }
  const minimum = parseWholeNumber(minimumInput.value);
  if (minimum === null || minimum < MIN_RULE || minimum > MAX_RULE) { setFieldError(minimumInput, minimumError, `Enter a whole number from ${MIN_RULE} to ${MAX_RULE}.`); return; }
  const token = beginComputation(state);
  let result;
  try {
    result = review(activeRows(state), total, minimum);
  } catch (error) {
    renderBlocked('Calculation incomplete', error.message);
    return;
  }
  const accepted = acceptResult(state, token, result);
  if (!accepted.accepted) { renderBlocked('Rechecking evidence', accepted.reason); return; }
  renderDecision(result);
  renderHistory();
}

function renderAll() {
  renderEvidence();
  renderBlockedIfNeeded();
  renderHistory();
}

function renderBlockedIfNeeded() {
  if (state.incomplete || state.conflicts.length) renderBlocked();
}

function renderBlocked(headline = 'Review incomplete', detail = state.incompleteReason) {
  const section = $('result-section');
  section.hidden = false;
  const decision = $('decision');
  clear(decision);
  add(decision, 'p', headline, 'decision-headline hold');
  add(decision, 'p', detail || 'A required source is missing.');
  add(decision, 'p', 'Remediation: reconnect the source, adjudicate the conflict, or reset the worksheet.', 'meta');
  if (state.conflicts.length) {
    const list = add(decision, 'div', null, 'conflict-list');
    for (const conflict of state.conflicts) {
      const card = add(list, 'div', null, 'conflict');
      add(card, 'h3', 'Provenance conflict');
      add(card, 'p', conflict.reason);
      add(card, 'p', `Existing: ${describeRecord(conflict.existing)}`, 'meta');
      add(card, 'p', `Incoming: ${describeRecord(conflict.incoming)}`, 'meta');
      const reason = document.createElement('input');
      reason.type = 'text';
      reason.placeholder = 'Reason for adjudication';
      reason.setAttribute('aria-label', 'Reason for adjudication');
      const keepOld = add(card, 'button', 'Keep existing evidence');
      keepOld.type = 'button';
      const keepNew = add(card, 'button', 'Accept incoming revision');
      keepNew.type = 'button';
      const resolve = (choice) => {
        const outcome = adjudicateConflict(state, conflict.key, choice, reason.value.trim());
        if (!outcome.accepted) { add(card, 'p', outcome.reason, 'error'); return; }
        renderAll();
        compare();
      };
      keepOld.addEventListener('click', () => resolve('existing'));
      keepNew.addEventListener('click', () => resolve('incoming'));
      card.append(reason);
    }
  }
  clear($('result'));
  $('decision-scope').textContent = '';
}

function describeRecord(r) {
  const groups = r.groups.map((g) => g.replace('g', 'Grade ')).join(' + ');
  return `${r.publisher} ${r.id} r${r.revision}: ${groups} = ${r.lower}${r.upper === r.lower ? '' : `–${r.upper}`}`;
}

function renderEvidence() {
  const list = $('evidence-list');
  clear(list);
  if (!state.records.length) {
    add(list, 'li', 'Nothing imported.');
  } else {
    for (const entry of state.records) {
      const item = add(list, 'li', null, 'evidence-item');
      add(item, 'strong', describeRecord(entry.record));
      add(item, 'span', `${entry.provenance.origin} · retrieved ${entry.provenance.retrievedAt}`, 'meta');
    }
  }
  $('archive-status').textContent = state.archiveKnown
    ? 'Archive H1 known and retained until reset.'
    : 'Archive not checked in this review.';
  $('archive').disabled = state.mode !== 'fixture' || state.archiveKnown;
  $('mode-label').textContent = state.mode === 'fixture'
    ? 'Offline example · no agent calls · fictional data'
    : 'Imported public records · page-only collection · no live agents';
  $('revision-label').textContent = `Public revision ${state.revision} · local revision ${state.local}`;
  $('download').disabled = state.incomplete || state.conflicts.length > 0;
}

function renderDecision(result) {
  const section = $('result-section');
  section.hidden = false;
  const decision = $('decision');
  const root = $('result');
  clear(decision);
  clear(root);
  $('decision-scope').textContent = `Scope: North District tutoring census ${EXERCISE_SCOPE.census} · protected cell ${PROTECTED_GRADE} · rule ${result.ruleVersion}`;

  const metricWrap = add(decision, 'div', null, 'decision-metric');
  add(metricWrap, 'p', String(result.baseline.possible.length), 'metric');
  add(metricWrap, 'p', `Possible ${PROTECTED_GRADE} counts before publication`);
  const headline = add(decision, 'h3', result.headline, ['decision-headline', result.state === 'PRIOR' || result.state === 'HOLD' ? 'hold' : result.state === 'MEETS' ? 'meets' : 'neutral'].filter(Boolean).join(' '));
  add(decision, 'p', result.detail);

  if (result.state === 'CONFLICT' || result.state === 'DRAFT') return;

  // Aligned marks: baseline, exact draft and the threshold alternative share
  // one x-axis. Filled marks mean one distinct possible count; a dash is an
  // excluded value. The text summary is the accessible alternative.
  const marks = add(root, 'div', null, 'marks-panel');
  add(marks, 'h3', 'Possible protected counts, aligned');
  const rowsToShow = [
    { label: 'Baseline', values: result.baseline.possible },
    { label: 'Exact draft', values: result.exact.possible },
    { label: 'Threshold statement', values: result.scenarios.find((s) => s.name === 'threshold').possible },
  ];
  for (const rowData of rowsToShow) {
    const rowEl = add(marks, 'div', null, 'mark-row');
    const head = add(rowEl, 'div', null, 'mark-head');
    add(head, 'strong', rowData.label);
    add(head, 'span', summarize(rowData.values), 'meta');
    const grid = add(rowEl, 'div', null, 'mark-grid');
    grid.setAttribute('aria-hidden', 'true');
    const set = new Set(rowData.values);
    for (let v = 0; v <= 40; v++) {
      const cell = add(grid, 'span', set.has(v) ? '■' : '·', set.has(v) ? 'mark on' : 'mark off');
      cell.title = String(v);
    }
    add(rowEl, 'p', `Axis: Grade 7 count 0–40. Filled square = possible; dot = excluded.`, 'sr-only');
  }
  add(marks, 'p', 'Marks show distinct possible values, not probabilities. Holes are real gaps.', 'meta');

  // Alternatives table
  const tableWrap = add(root, 'div', null, 'table-panel');
  add(tableWrap, 'h3', 'Alternative wordings');
  const table = add(tableWrap, 'table');
  const caption = add(table, 'caption', 'Each alternative is recomputed from public facts only. The private exact total is never an observation in another scenario.');
  caption.className = 'sr-only';
  const thead = add(table, 'thead');
  const headRow = add(thead, 'tr');
  for (const label of ['Candidate wording', 'Possible counts', 'Answers the question', 'Decision', 'Reason']) add(headRow, 'th', label).scope = 'col';
  const tbody = add(table, 'tbody');
  for (const scenario of result.scenarios) {
    const tr = add(tbody, 'tr');
    const th = add(tr, 'th', scenario.label);
    th.scope = 'row';
    add(tr, 'td', summarize(scenario.possible));
    add(tr, 'td', scenario.answers ? 'Yes' : 'No');
    add(tr, 'td', scenario.statusText);
    add(tr, 'td', `${scenario.lost} possibilities removed${scenario.exactDisclosure ? '; exact disclosure' : ''}.`);
  }
  add(tableWrap, 'p', result.preferred
    ? `Preferred hypothetical format among sufficient options: ${result.scenarios.find((s) => s.name === result.preferred).label}. This is a private comparison, not a publication action.`
    : 'No positive suggestion. Refer for review.', result.preferred ? 'meta' : 'meta warn');

  // Witness comparison for the selected alternative.
  const selected = result.scenarios.find((s) => s.name === (result.preferred || 'threshold'));
  const witnessPanel = add(root, 'div', null, 'witness-panel');
  add(witnessPanel, 'h3', 'Compatible example populations');
  if (!selected || !selected.witnesses.length) {
    add(witnessPanel, 'p', 'No compatible population exists.');
  } else {
    const examples = examplePopulations(selected);
    const wt = add(witnessPanel, 'table');
    const wthead = add(wt, 'thead');
    const whr = add(wthead, 'tr');
    for (const label of ['Grade 6', 'Grade 7', 'Grade 8', 'Total']) {
      const th = add(whr, 'th', label);
      th.scope = 'col';
    }
    const wtbody = add(wt, 'tbody');
    for (const witness of examples) {
      const tr = add(wtbody, 'tr');
      witness.forEach((value, index) => {
        const td = add(tr, 'td', value, index === 1 ? 'protected' : null);
        td.dataset.grade = index + 6;
      });
      add(tr, 'td', witness[0] + witness[1] + witness[2]);
    }
    add(witnessPanel, 'p', examples.length === 1
      ? 'Only one population is compatible with the selected wording.'
      : 'Both rows satisfy every reviewed report. Neither row is the actual register.', 'meta');
    const details = add(witnessPanel, 'details');
    add(details, 'summary', 'Why do both fit?');
    for (const witness of examples) {
      add(details, 'p', witnessLabel(witness), 'meta');
      const explained = explainWitness(witness, selected.constraints.length ? [...activeRows(state), ...selected.constraints] : activeRows(state));
      for (const item of explained) {
        add(details, 'p', `Grades ${maskLabel(item.mask)}: ${item.sum} within ${item.lo}–${item.hi}`, item.ok ? 'ok' : 'error');
      }
    }
  }

  // Required scope and limitations line.
  const scopeLine = add(root, 'div', null, 'scope-line');
  add(scopeLine, 'h3', 'Scope and limitations');
  add(scopeLine, 'p', `Tested predicate: ${result.testedPredicate}. Protected cell: ${PROTECTED_GRADE}. Census ${EXERCISE_SCOPE.census}. Rule ${result.ruleVersion}, minimum ${result.minimum}. Evidence as of ${state.records.map((r) => r.provenance.retrievedAt).sort().at(-1) ?? 'no records'}.`);
  add(scopeLine, 'p', `Unreviewed cells: Grade 6 and Grade 8 are not protected by this exercise. Missing optional sources: archive ${state.archiveKnown ? 'known' : 'not checked'}.`);
  add(scopeLine, 'p', 'A scoped review cannot certify anonymity. The five-value rule is illustrative: it does not measure re-identification probability, differential privacy or legal compliance.');
}

function maskLabel(mask) {
  const parts = [];
  if (mask & 1) parts.push('6');
  if (mask & 2) parts.push('7');
  if (mask & 4) parts.push('8');
  return parts.join('+');
}

function renderHistory() {
  const list = $('history');
  clear(list);
  const entries = [];
  for (const adjudication of state.adjudications) entries.push(`Adjudication ${adjudication.decision}: ${adjudication.reason} (${adjudication.key})`);
  for (const revision of [...state.history].reverse()) entries.push(`Revision ${revision.revision}: ${revision.records} records, archive ${revision.archiveKnown ? 'known' : 'not checked'}, ${revision.complete ? 'complete' : 'incomplete'}${revision.reason ? ` · ${revision.reason}` : ''}`);
  for (const superseded of state.superseded) entries.push(`Superseded result (public revision ${superseded.token.publicRevision}): ${superseded.result.status || superseded.result.headline || 'decision'}`);
  if (!entries.length) add(list, 'li', 'No evidence revisions.');
  else for (const text of entries) add(list, 'li', text);
}

function resetEverything() {
  state = resetReviewState(state);
  state.mode = 'fixture';
  totalInput.value = '34';
  minimumInput.value = '5';
  setFieldError(totalInput, totalError, null);
  setFieldError(minimumInput, minimumError, null);
  $('result-section').hidden = true;
  clear($('result'));
  clear($('decision'));
  loadFixture(false);
}

function markDraftChanged() {
  if (state.decision) {
    supersedeDecision(state);
    state.local += 1;
    $('result-section').hidden = true;
    clear($('result'));
    clear($('decision'));
    renderHistory();
  }
}

// One-way import: validated public snapshots in, nothing out.
addEventListener('message', (event) => {
  if (event.source !== window.parent) return;
  if (!CONSOLE_ORIGINS.includes(event.origin)) return;
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (state.mode !== 'live') {
    state = resetReviewState(state);
    state.mode = 'live';
  }
  if (data.protocol === IMPORT_PROTOCOL) {
    const outcome = applyImport(state, data);
    if (!outcome.accepted) { renderBlocked('Snapshot rejected', outcome.reason); return; }
    renderAll();
    compare();
  } else if (data.protocol === CONTROL_PROTOCOL) {
    const outcome = applyInvalidate(state, data);
    if (!outcome.accepted) return;
    renderAll();
    renderBlocked('Rechecking evidence', state.incompleteReason);
  }
});

$('compare').addEventListener('click', compare);
$('archive').addEventListener('click', () => {
  if (state.mode !== 'fixture' || state.archiveKnown) return;
  loadFixture(true);
});
$('reset').addEventListener('click', resetEverything);
$('download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([METHOD_NOTE], { type: 'text/plain' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = METHOD_NOTE_FILENAME;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
for (const input of [totalInput, minimumInput]) {
  input.addEventListener('input', markDraftChanged);
}
addEventListener('pagehide', () => {
  state = resetReviewState(state);
  state.mode = 'fixture';
  totalInput.value = '';
  minimumInput.value = '';
  clear($('result'));
  clear($('decision'));
});
addEventListener('pageshow', (event) => {
  if (event.persisted) resetEverything();
});

loadFixture(false);
