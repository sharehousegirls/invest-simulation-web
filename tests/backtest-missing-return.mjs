import assert from 'node:assert/strict';
import { D } from '../js/data.js';
import { run, stats } from '../js/engine.js';

function setup({ returns, dates = [[2024, 1], [2024, 2]], holdings = { AAA: 1 } }) {
  for (const key of Object.keys(D)) delete D[key];
  Object.assign(D, {
    R: returns,
    dates,
    N: dates.length,
    P: {},
    SK: Object.keys(returns),
    ETF: [],
    CASH: 'CASH',
    meta: {}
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


setup({ returns: { AAA: [0, 0.1, -0.05] }, dates: [[2024, 1], [2024, 2], [2024, 3]] });
D.meta.risk_free_return = { status: 'available', frequency: 'monthly', source: 'test fixture', ticker: 'CASH' };
D.R.CASH = [0, NaN, 0.01];
const missingRiskFree = stats([1, 1.1, 1.0], 0);
assert.equal(missingRiskFree.riskFreeAvailable, false, 'missing cash return data must not be assumed to be zero');
assert.equal(missingRiskFree.sharpe, null, 'Sharpe ratio must be unavailable when any risk-free month is missing');
assert.deepEqual(missingRiskFree.missingRiskFreeMonths, [1]);

D.R.CASH = [0, 0, 0];
const genuineZeroRiskFree = stats([1, 1.1, 1.0], 0);
assert.equal(genuineZeroRiskFree.riskFreeAvailable, true, 'a genuine numeric zero cash return is valid');
assert.equal(genuineZeroRiskFree.rf, 0);
assert.ok(Number.isFinite(genuineZeroRiskFree.sharpe));

D.R.CASH = [0, 0.01, 0.02];
const validRiskFree = stats([1, 1.1, 1.0], 0);
assert.equal(validRiskFree.riskFreeAvailable, true);
assert.ok(Math.abs(validRiskFree.rf - 0.015) < 1e-12);
assert.ok(Number.isFinite(validRiskFree.sharpe));

D.R.CASH = [0, -1.1, 0.01];
const invalidRiskFree = stats([1, 1.1, 1.0], 0);
assert.equal(invalidRiskFree.riskFreeAvailable, false, 'risk-free returns below -100% are invalid');
assert.equal(invalidRiskFree.sharpe, null);


D.meta = {};
D.R.SHY = [0, 0.001, 0.001];
const undocumentedProxy = stats([1, 1.1, 1.0], 0);
assert.equal(undocumentedProxy.riskFreeAvailable, false, 'an ETF proxy must not be treated as a documented risk-free series');
assert.equal(undocumentedProxy.sharpe, null);
assert.match(undocumentedProxy.riskFreeReason, /No documented monthly risk-free return series/);

console.log('historical backtest missing-return guard tests passed');
