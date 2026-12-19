// Third Table · exact bounded integer solver and private review policy.
// The solver is the specification's kernel: bit 1 = Grade 6, bit 2 = Grade 7,
// bit 4 = Grade 8, each 0..cap, and every accepted row is an inclusive bound on
// the sum of its selected grades. The policy never reuses the private exact
// total as an observation in an alternative scenario.

import { LIMITS } from '../shared/release-contract.mjs';

export const MAX_GRADE = 40;
export const MAX_TOTAL = 120;
export const MAX_ROWS = 25;
export const MIN_RULE = 2;
export const MAX_RULE = 41;
export const RULE_VERSION = 'thirdtable.rule/1';

export const STATUS = Object.freeze({
  CONFLICT: 'Conflicting evidence',
  DRAFT: 'Check draft',
  PRIOR: 'Already exposed under this rule',
  HOLD: 'Hold this draft',
  GOAL: 'Insufficient for the reporting goal',
  MEETS: 'Meets this example rule for the reviewed sources',
});

export const METHOD_NOTE_FILENAME = 'third-table-method.txt';
export const METHOD_NOTE = [
  'Third Table · Review method',
  `Version 1.0 · Rule ${RULE_VERSION}`,
  '',
  'Third Table uses declared population definitions and bounded integer counts to compare possible releases.',
  'A reviewer must establish comparable sources, examine omitted publications and approve any real release separately.',
  'This method note contains no case decision and provides no privacy certification.',
  '',
  'Limitations: the five-value example rule is an illustrative policy, not a measure of re-identification risk,',
  'differential privacy or legal compliance. A scoped review cannot account for information outside the reviewed sources.',
  '',
].join('\n');

export class ReviewError extends Error {
  constructor(message, field = null) {
    super(message);
    this.name = 'ReviewError';
    this.field = field;
  }
}

export const row = (mask, lo, hi = lo) => ({ mask, lo, hi });

function validateRows(rows, cap, maxRows = MAX_ROWS) {
  if (!Array.isArray(rows) || rows.length > maxRows) throw new ReviewError(`At most ${maxRows} constraints are supported.`, 'rows');
  if (!Number.isInteger(cap) || cap < 0 || cap > MAX_GRADE) throw new ReviewError(`The grade bound must be a whole number from 0 to ${MAX_GRADE}.`, 'cap');
  for (const r of rows) {
    if (!r || Object.keys(r).sort().join() !== 'hi,lo,mask') throw new ReviewError('A constraint has unexpected fields.', 'rows');
    if (![r.mask, r.lo, r.hi].every(Number.isSafeInteger)) throw new ReviewError('A constraint must use whole numbers.', 'rows');
    if (r.mask < 1 || r.mask > 7) throw new ReviewError('A constraint selects an unknown grade group.', 'rows');
    if (r.lo < 0 || r.lo > r.hi || r.hi > 3 * cap) throw new ReviewError('A constraint bound is outside the public domain.', 'rows');
  }
  return rows;
}

// Exact projection of the protected Grade 7 value over all feasible triples.
// Returns distinct protected values, one witness per value, and the number of
// compatible populations (triples) for the caller's own diagnostics.
export function solve(rows, cap = MAX_GRADE) {
  validateRows(rows, cap);
  const possible = [];
  const witnesses = [];
  let populations = 0;
  for (let b = 0; b <= cap; b++) {
    let first = null;
    for (let a = 0; a <= cap; a++) {
      let low = 0;
      let high = cap;
      for (const { mask, lo, hi } of rows) {
        const base = (mask & 1 ? a : 0) + (mask & 2 ? b : 0);
        if (mask & 4) {
          low = Math.max(low, lo - base);
          high = Math.min(high, hi - base);
        } else if (base < lo || base > hi) {
          high = -1;
        }
        if (low > high) break;
      }
      if (low <= high) {
        populations += high - low + 1;
        first ??= [a, b, low];
      }
    }
    if (first) { possible.push(b); witnesses.push(first); }
  }
  return { possible, witnesses, populations };
}

// Independent exhaustive comparator, kept only for tests and documentation.
export function bruteForce(rows, cap = MAX_GRADE) {
  validateRows(rows, cap);
  const seen = new Set();
  let populations = 0;
  for (let a = 0; a <= cap; a++) {
    for (let b = 0; b <= cap; b++) {
      for (let c = 0; c <= cap; c++) {
        const sums = [0, a, b, a + b, c, a + c, b + c, a + b + c];
        if (rows.every((r) => sums[r.mask] >= r.lo && sums[r.mask] <= r.hi)) {
          populations++;
          seen.add(b);
        }
      }
    }
  }
  return { possible: [...seen].sort((x, y) => x - y), populations };
}

export function compatible(rows, cap = MAX_GRADE) {
  return solve(rows, cap).populations > 0;
}

export function validateDraft(total, minimum) {
  if (!Number.isSafeInteger(total) || total < 0 || total > MAX_TOTAL) {
    throw new ReviewError(`The proposed total must be a whole number from 0 to ${MAX_TOTAL}.`, 'total');
  }
  if (!Number.isSafeInteger(minimum) || minimum < MIN_RULE || minimum > MAX_RULE) {
    throw new ReviewError(`The minimum rule must be a whole number from ${MIN_RULE} to ${MAX_RULE}.`, 'minimum');
  }
}

const SCENARIO_ORDER = Object.freeze(['withhold', 'threshold', 'band', 'exact']);
const SCENARIO_LABEL = Object.freeze({
  exact: 'Exact total',
  band: 'Fixed decade band',
  threshold: 'Threshold statement',
  withhold: 'Withhold the count',
});

function scenarioRows(name, total) {
  const lower = Math.floor(total / 10) * 10;
  switch (name) {
    case 'exact': return [row(7, total)];
    case 'band': return [row(7, lower, Math.min(MAX_TOTAL, lower + 9))];
    case 'threshold': return [total >= 30 ? row(7, 30, MAX_TOTAL) : row(7, 0, 29)];
    case 'withhold': return [];
    default: throw new ReviewError('Unknown scenario.', 'scenario');
  }
}

// Full private review with the product's decision precedence.
// The exact draft is checked only for local compatibility and for its own
// scenario; no alternative ever observes the exact total.
export function review(rows, total, minimum = 5) {
  validateRows(rows, MAX_GRADE, LIMITS.maxConstraints);
  validateDraft(total, minimum);

  const baseline = solve(rows);
  if (!baseline.possible.length) {
    return {
      state: 'CONFLICT', headline: STATUS.CONFLICT, baseline, scenarios: [], preferred: null,
      baselineAnswers: false,
      detail: 'The reviewed public constraints contradict one another. This is not evidence of protection or disclosure.',
      ruleVersion: RULE_VERSION, minimum, testedPredicate: 'Did at least 30 pupils participate?',
    };
  }

  const exactSolution = solve([...rows, row(7, total)]);
  if (!exactSolution.populations) {
    return {
      state: 'DRAFT', headline: STATUS.DRAFT, baseline, scenarios: [], preferred: null,
      baselineAnswers: goalAnswered(rows),
      detail: `No population is compatible with both the reviewed sources and a total of ${total}. Correct the draft or the sources.`,
      ruleVersion: RULE_VERSION, minimum, testedPredicate: 'Did at least 30 pupils participate?',
    };
  }

  const baselineAnswers = goalAnswered(rows);
  const scenarios = SCENARIO_ORDER.map((name) => {
    const extra = scenarioRows(name, total);
    const facts = [...rows, ...extra];
    const result = solve(facts);
    const yes = solve([...facts, row(7, 30, MAX_TOTAL)]).populations > 0;
    const no = solve([...facts, row(7, 0, 29)]).populations > 0;
    if (!result.possible.length) throw new ReviewError(`Contradictory candidate: ${name}`, 'scenario');
    const answers = yes !== no;
    let status;
    if (baseline.possible.length < minimum) status = 'PRIOR';
    else if (result.possible.length < minimum) status = 'HOLD';
    else if (!answers) status = 'GOAL';
    else status = 'MEETS';
    return {
      name,
      label: SCENARIO_LABEL[name],
      constraints: extra,
      possible: result.possible,
      witnesses: result.witnesses,
      populations: result.populations,
      answers,
      exactDisclosure: result.possible.length === 1,
      lost: baseline.possible.length - result.possible.length,
      status,
      statusText: status === 'PRIOR' ? STATUS.PRIOR
        : status === 'HOLD' ? STATUS.HOLD
          : status === 'GOAL' ? STATUS.GOAL
            : STATUS.MEETS,
    };
  });

  const exact = scenarios.find((s) => s.name === 'exact');
  const preferred = scenarios
    .filter((s) => s.status === 'MEETS')
    .sort((a, b) => b.possible.length - a.possible.length || SCENARIO_ORDER.indexOf(a.name) - SCENARIO_ORDER.indexOf(b.name))[0]?.name ?? null;

  let state;
  let headline;
  let detail;
  if (baseline.possible.length < minimum) {
    state = 'PRIOR';
    headline = STATUS.PRIOR;
    detail = `The reviewed sources already leave only ${baseline.possible.length} possible Grade 7 values. Withholding a new count cannot repair prior exposure.`;
    if (exact.possible.length < baseline.possible.length) {
      detail += ` The exact draft would reduce it further, to ${exact.possible.length}.`;
    }
  } else if (exact.possible.length < minimum) {
    state = 'HOLD';
    headline = exact.possible.length === 1 ? 'This would reveal one exact count.' : STATUS.HOLD;
    detail = exact.possible.length === 1
      ? 'A single Grade 7 value remains possible once this exact total is public.'
      : `Only ${exact.possible.length} Grade 7 values remain possible; the example rule requires ${minimum}.`;
  } else {
    state = exact.answers ? 'MEETS' : 'GOAL';
    headline = exact.statusText;
    detail = exact.answers
      ? 'The exact draft answers the reporting question without falling below the example rule.'
      : 'The exact draft stays above the example rule but does not answer the reporting question.';
  }

  return {
    state, headline, detail, baseline, baselineAnswers, exact, scenarios, preferred,
    ruleVersion: RULE_VERSION, minimum,
    testedPredicate: 'Did at least 30 pupils participate?',
  };
}

export function answersGoal(rows) {
  return goalAnswered(rows);
}

function goalAnswered(rows) {
  const yes = solve([...rows, row(7, 30, MAX_TOTAL)]).populations > 0;
  const no = solve([...rows, row(7, 0, 29)]).populations > 0;
  return yes !== no;
}

// The pair of example populations shown side by side: first and last
// compatible witnesses. A singleton shows one; a contradiction shows none.
export function examplePopulations(result) {
  if (!result || !result.witnesses || !result.witnesses.length) return [];
  const first = result.witnesses[0];
  const last = result.witnesses.at(-1);
  return first === last ? [first] : [first, last];
}

// Explain why one witness satisfies every reviewed constraint.
export function explainWitness(witness, constraints) {
  const [a, b, c] = witness;
  const sums = [0, a, b, a + b, c, a + c, b + c, a + b + c];
  return constraints.map((r) => ({
    mask: r.mask,
    sum: sums[r.mask],
    lo: r.lo,
    hi: r.hi,
    ok: sums[r.mask] >= r.lo && sums[r.mask] <= r.hi,
  }));
}

// Grade 6 and 8 follow from the sum rows for a given protected value only when
// the rows pin them; the witness is the authoritative compatible example.
export function witnessLabel(witness) {
  return witness.map((v, i) => `Grade ${i + 6}: ${v}`).join(' · ');
}
