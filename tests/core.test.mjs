import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpus } from 'node:os';
import {
  MAX_ROWS, ReviewError, answersGoal, bruteForce, examplePopulations, explainWitness,
  review, row, solve,
} from '../worksheet/core.mjs';

const A = row(3, 17);
const B = row(6, 19);
const H = row(7, 34, 120);
const range = (n) => Array.from({ length: n }, (_, i) => i);

test('TT-01 canonical case is computed, not hardcoded', () => {
  const r = review([A, B], 34);
  assert.equal(r.baseline.possible.length, 18);
  assert.deepEqual(r.scenarios.map((s) => s.possible.length), [18, 7, 7, 1]);
  assert.equal(r.preferred, 'threshold');
  assert.equal(r.state, 'HOLD');
  assert.equal(r.headline, 'This would reveal one exact count.');
  assert.equal(r.exact.possible.length, 1);
  assert.deepEqual(r.exact.possible, [2]);
  assert.equal(r.exact.lost, 17);
});

test('archive recomputes 18 to 3 and yields no positive suggestion', () => {
  const before = review([A, B], 34);
  const after = review([A, B, H], 34);
  assert.equal(before.baseline.possible.length, 18);
  assert.equal(after.baseline.possible.length, 3);
  assert.deepEqual(after.scenarios.map((s) => s.possible.length), [3, 3, 3, 1]);
  assert.equal(after.state, 'PRIOR');
  assert.equal(after.preferred, null);
  assert.match(after.detail, /cannot repair prior exposure|reduce it further/i);
  assert.equal(after.exact.exactDisclosure, true);
});

test('contradictory public evidence and incompatible drafts are separate states', () => {
  const contradiction = review([row(3, 4), row(5, 4), row(6, 3)], 4);
  assert.equal(contradiction.state, 'CONFLICT');
  assert.equal(contradiction.headline, 'Conflicting evidence');
  assert.equal(contradiction.baseline.possible.length, 0);
  const incompatible = review([A, B], 37);
  assert.equal(incompatible.state, 'DRAFT');
  assert.equal(incompatible.headline, 'Check draft');
});

test('invalid input is rejected before analysis', () => {
  for (const bad of [row(0, 1), row(8, 0), row(7, -1), row(7, 3, 2), row(1, 1.5), row(1, '1'), row(7, 121)]) {
    assert.throws(() => solve([bad]), ReviewError);
  }
  assert.throws(() => solve(Array.from({ length: MAX_ROWS + 1 }, () => row(7, 0))), ReviewError);
  assert.throws(() => review([A, B], 3.2), ReviewError);
  assert.throws(() => review([A, B], -1), ReviewError);
  assert.throws(() => review([A, B], 121), ReviewError);
  assert.throws(() => review([A, B], 34, 1), ReviewError);
  assert.throws(() => review([A, B], 34, 42), ReviewError);
  assert.throws(() => review([A, B], NaN), ReviewError);
});

test('hand-calculated regression fixtures from the specification', () => {
  assert.equal(solve([]).possible.length, 41);
  assert.equal(solve([A]).possible.length, 18);
  assert.equal(review([A, B], 0).state, 'DRAFT');
  assert.equal(solve([A, B, row(7, 32, 120)]).possible.length, 5);
  assert.equal(solve([A, B, row(7, 33, 120)]).possible.length, 4);
  assert.deepEqual(solve([A, B, row(7, 0, 29)]).possible, range(18).slice(7));
  assert.deepEqual(solve([A, B, row(7, 30, 120)]).possible, range(7));
  assert.deepEqual(solve([A, B, row(7, 20, 29)]).possible, range(10).map((v) => v + 7));
  assert.deepEqual(solve([A, B, row(2, 0, 4)]).possible, [0, 1, 2, 3, 4]);
  assert.equal(answersGoal([A, B, row(7, 30, 120)]), true);
  assert.equal(answersGoal([A, B]), false);
  const prior = review([A, B, H], 34);
  assert.equal(prior.baseline.possible.length, 3);
  const marked = review([A, B, row(2, 0, 4)], 34);
  assert.equal(marked.baseline.possible.length, 5);
  assert.equal(marked.state, 'HOLD');
  assert.equal(review([A, B, row(2, 0, 3)], 34).state, 'PRIOR');
});

test('a public constraint can already settle the goal without overriding escalation', () => {
  const r = review([A, B, row(7, 30, 120)], 34);
  assert.equal(r.baselineAnswers, true);
  assert.equal(r.baseline.possible.length, 7);
  assert.equal(r.state, 'HOLD');
});

test('the exact total never becomes an observation in another scenario', () => {
  let checked = 0;
  for (let t = 19; t <= 36; t++) {
    const r = review([A, B], t);
    const baseline = range(18);
    const expected = {
      withhold: baseline,
      threshold: baseline.filter((y) => (36 - y >= 30) === (t >= 30)),
      band: baseline.filter((y) => Math.floor((36 - y) / 10) === Math.floor(t / 10)),
      exact: baseline.filter((y) => 36 - y === t),
    };
    for (const scenario of r.scenarios) {
      assert.deepEqual(scenario.possible, expected[scenario.name], `total ${t} · ${scenario.name}`);
      assert(scenario.possible.includes(36 - t));
      checked++;
    }
  }
  assert.equal(checked, 18 * 4);
});

test('independent exhaustive oracle over 1000 generated cases', () => {
  let seed = 20261219;
  const rand = (n) => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed % n; };
  let empty = 0; let unique = 0; let multiple = 0;
  for (let i = 0; i < 1000; i++) {
    const cap = 1 + rand(9);
    const x = rand(cap + 1); const y = rand(cap + 1); const z = rand(cap + 1);
    const sums = [0, x, y, x + y, z, x + z, y + z, x + y + z];
    const rows = Array.from({ length: 1 + rand(8) }, () => {
      const mask = 1 + rand(7);
      const target = i % 2 ? sums[mask] : rand(3 * cap + 1);
      return row(mask, Math.max(0, target - rand(3)), Math.min(3 * cap, target + rand(3)));
    });
    const solved = solve(rows, cap);
    const brute = bruteForce(rows, cap);
    assert.deepEqual(solved.possible, brute.possible);
    assert.equal(solved.populations, brute.populations);
    solved.witnesses.forEach(([a, b, c], index) => {
      assert.equal(b, solved.possible[index]);
      const sums2 = [0, a, b, a + b, c, a + c, b + c, a + b + c];
      for (const r of rows) assert(r.lo <= sums2[r.mask] && sums2[r.mask] <= r.hi);
    });
    // Permutation invariance and monotonicity.
    assert.deepEqual(solve(rows.slice().reverse(), cap).possible, solved.possible);
    assert(solve([...rows, row(7, 0, cap)], cap).possible.every((v) => solved.possible.includes(v)));
    if (!solved.possible.length) empty++; else if (solved.possible.length === 1) unique++; else multiple++;
  }
  assert.equal(empty + unique + multiple, 1000);
});

test('witnesses are real and the archive removes the earlier example', () => {
  const baseline = solve([A, B]);
  assert.deepEqual(baseline.witnesses[6], [11, 6, 13]);
  assert.equal(examplePopulations(baseline).length, 2);
  const archived = solve([A, B, H]);
  assert.deepEqual(archived.witnesses.at(-1), [15, 2, 17]);
  const sums = [0, 11, 6, 11 + 6, 13, 11 + 13, 6 + 13, 11 + 6 + 13];
  assert(sums[6] >= 19 && sums[6] <= 19);
  assert(!(sums[7] >= 34), 'the second example no longer satisfies the archive');
  for (const item of explainWitness([11, 6, 13], [A, B])) assert.equal(item.ok, true);
  assert.equal(examplePopulations(solve([A, B, row(7, 34)])).length, 1);
  assert.equal(examplePopulations(solve([row(3, 4), row(5, 4), row(6, 3)])).length, 0);
});

test('edge capacity zero is valid and exact', () => {
  assert.deepEqual(solve([], 0).possible, [0]);
  assert.equal(solve([], 0).populations, 1);
  assert.deepEqual(solve([row(7, 0)], 0).possible, [0]);
  assert.throws(() => solve([row(7, 1)], 0), ReviewError);
});

test('N05: TT-01 review p95 stays under 250 ms over 100 warm runs', () => {
  const times = [];
  for (let i = 0; i < 100; i++) {
    const start = performance.now();
    review([A, B], 34);
    review([A, B, H], 34);
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const p95 = times[Math.ceil(times.length * 0.95) - 1];
  const median = times[50];
  console.log(`N05 hardware: ${cpus()[0]?.model ?? 'unknown CPU'} · median ${median.toFixed(2)} ms · p95 ${p95.toFixed(2)} ms`);
  assert(p95 < 250, `p95 ${p95.toFixed(2)} ms`);
});
