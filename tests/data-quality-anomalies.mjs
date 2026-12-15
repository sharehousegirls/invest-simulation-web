import assert from 'node:assert/strict';
import { D, loadFromObject } from '../js/data.js';

const meta = {
  updated: '2026-12-15',
  dates: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05'],
  assets: {},
  stocks: { AAA: { n: 'Example Corp', s: 'Technology', u: 1 } }
};
const prices = { AAA: [100, 500, 500, 10, 11] };
loadFromObject({ meta, px: prices }, 'us');

// Raw source prices remain intact for audit; analysis prices do not use flagged observations.
assert.deepEqual(D.P_RAW.AAA, [100, 500, 500, 10, 11]);
assert.ok(Number.isNaN(D.P.AAA[1]), 'the suspicious price must not enter technical indicators');
assert.equal(D.P.AAA[2], 500, 'the original unflagged price remains available to analysis');
assert.ok(Number.isNaN(D.P.AAA[3]), 'the second suspicious price is excluded from analysis');
assert.equal(D.P.AAA[4], 11);
assert.ok(Number.isNaN(D.R.AAA[1]), 'a +400% monthly jump is missing, not 0%');
assert.ok(Number.isNaN(D.R.AAA[2]), 'a return based on a flagged prior price is also missing');
assert.ok(Number.isNaN(D.R.AAA[3]), 'a -98% monthly move is flagged for review');
assert.ok(Number.isNaN(D.R.AAA[4]), 'a return based on a flagged prior price is also missing');
assert.equal(D.BADPX.length, 2);
assert.deepEqual(D.BADPX.map(row => row.reason), [
  'monthly_return_above_300_percent',
  'monthly_return_below_minus_95_percent'
]);
assert.deepEqual(D.BADPX.map(row => row.ticker), ['AAA', 'AAA']);
assert.deepEqual(D.BADPX.map(row => row.date), [[2024, 2], [2024, 4]]);
assert.equal(D.BADPX[0].previousPrice, 100);
assert.equal(D.BADPX[0].currentPrice, 500);
assert.equal(D.BADPX[0].observedReturn, 4);

// A genuine 0% month remains a valid zero return when both source prices are valid.
loadFromObject({ meta: { ...meta, dates: ['2024-01', '2024-02', '2024-03'] }, px: { AAA: [100, 100, 110] } }, 'us');
assert.deepEqual(D.P_RAW.AAA, [100, 100, 110]);
assert.deepEqual(D.P.AAA, [100, 100, 110]);
assert.equal(D.R.AAA[1], 0);
assert.ok(Math.abs(D.R.AAA[2] - 0.1) < 1e-12, 'valid decimal returns use a floating-point tolerance');
assert.deepEqual(D.BADPX, []);

console.log('data quality anomaly audit tests passed');
