import assert from 'node:assert/strict';
import { D } from '../js/data.js';
import { run } from '../js/engine.js';

function setup({ returns, dates = [[2024, 1], [2024, 2]], holdings = { AAA: 1 } }) {
  for (const key of Object.keys(D)) delete D[key];
  Object.assign(D, {
    R: returns,
    dates,
    N: dates.length,
    P: {},
    SK: Object.keys(returns),
    ETF: [],
    CASH: 'CASH'
  });
}

setup({ returns: { AAA: [0, NaN] } });
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 1, 1, 0),
  /AAA at 2024-02: monthly return is missing or invalid/,
  'a missing held-asset return must not be treated as a zero return'
);

setup({ returns: { AAA: [0] } });
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 1, 1, 0),
  /AAA at 2024-02: monthly return is missing or invalid/,
  'a missing return series element must be rejected'
);

setup({ returns: { AAA: [0, 0] } });
const zeroReturn = run(() => ({ AAA: 1 }), 0, 1, 1, 0);
assert.deepEqual(zeroReturn.eq, [1, 1], 'a genuine numeric zero return remains valid');

setup({ returns: { AAA: [0, -1] } });
const totalLoss = run(() => ({ AAA: 1 }), 0, 1, 1, 0);
assert.deepEqual(totalLoss.eq, [1, 0], 'a -100% return is a valid total loss');

setup({ returns: { AAA: [0, -1.01] } });
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 1, 1, 0),
  /monthly return is missing or invalid/,
  'returns below -100% must be rejected as invalid'
);

setup({ returns: { AAA: [0, 0], BBB: [0, NaN] } });
const unheldMissing = run(() => ({ AAA: 1 }), 0, 1, 1, 0);
assert.deepEqual(unheldMissing.eq, [1, 1], 'missing data for an unheld asset must not affect the portfolio');
const zeroWeightMissing = run(() => ({ AAA: 1, BBB: 0 }), 0, 1, 1, 0);
assert.deepEqual(zeroWeightMissing.eq, [1, 1], 'zero-weight assets are not holdings and must not require returns');

setup({ returns: { AAA: [0, 0.1], BBB: [0, NaN] } });
assert.throws(
  () => run(() => ({ AAA: 0.5, BBB: 0.5 }), 0, 1, 1, 0),
  /BBB at 2024-02/,
  'every held asset must have a valid next-month return'
);

console.log('historical backtest missing-return guard tests passed');
