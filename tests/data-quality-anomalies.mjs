import assert from 'node:assert/strict';
import { D, loadFromObject } from '../js/data.js';

const meta = {
  updated: '2026-12-15',
  dates: ['2024-01', '2024-02', '2024-03', '2024-04'],
  assets: {},
  stocks: { AAA: { n: 'Example Corp', s: 'Technology', u: 1 } }
};
const prices = { AAA: [100, 500, 500, 10] };
loadFromObject({ meta, px: prices }, 'us');

// The source series is immutable from the loader's perspective: no synthetic
// price is written back to replace a suspicious observation.
assert.deepEqual(D.P.AAA, [100, 500, 500, 10]);
assert.equal(D.R.AAA[1], NaN, 'a +400% monthly jump is marked missing, not 0%');
assert.equal(D.R.AAA[2], 0, 'a genuine unchanged-price month remains a valid 0% return');
assert.ok(Number.isNaN(D.R.AAA[3]), 'a -98% monthly move is flagged for review');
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

loadFromObject({ meta: { ...meta, dates: ['2024-01', '2024-02'] }, px: { AAA: [100, 100] } }, 'us');
assert.deepEqual(D.P.AAA, [100, 100]);
assert.equal(D.R.AAA[1], 0);
assert.deepEqual(D.BADPX, []);

console.log('data quality anomaly audit tests passed');
