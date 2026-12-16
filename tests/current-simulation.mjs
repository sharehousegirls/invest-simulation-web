import assert from 'node:assert/strict';
import { createCurrentSimulation, advanceCurrentSimulation, rebalanceCurrentSimulation, serializeCurrentSimulation, parseCurrentSimulation } from '../js/current-simulation.js';

const initial = createCurrentSimulation({
  id: 'paper-1', name: 'Monthly value portfolio', startMonth: '2026-01',
  initialCapital: 10000, targetWeights: { AAA: 0.5, BBB: 0.3 }, initialPrices: { AAA: 100, BBB: 100 }, feeRate: 0.001
});
assert.equal(initial.cash, 2000);
assert.equal(initial.history.length, 1);
const feb = advanceCurrentSimulation(initial, { month: '2026-02', prices: { AAA: 110, BBB: 90 }, cashRate: 0 });
assert.equal(initial.currentMonth, '2026-01', 'previous snapshots must remain immutable');
assert.equal(feb.currentMonth, '2026-02');
assert.equal(feb.currentValue, 10200);
assert.equal(feb.history.length, 2);
assert.throws(() => advanceCurrentSimulation(feb, { month: '2026-04', prices: { AAA: 110, BBB: 90 } }), /next calendar month/);
assert.throws(() => advanceCurrentSimulation(feb, { month: '2026-03', prices: { AAA: 110 }, cashRate: 0 }), error => error.code === 'MISSING_PRICE' && error.tickers.includes('BBB'));
assert.throws(() => advanceCurrentSimulation(initial, { month: '2026-02', prices: { AAA: 110, BBB: 90 } }),
  error => error.code === 'MISSING_CASH_RETURN', 'cash growth must not silently default to 0%');
const assumedZeroCash = advanceCurrentSimulation(initial, {
  month: '2026-02', prices: { AAA: 110, BBB: 90 }, cashRate: 0
});
assert.deepEqual(assumedZeroCash.history.at(-1).cashReturn, { status: 'assumed', monthlyRate: 0 });
const fullyInvestedNoCash = createCurrentSimulation({
  id: 'paper-no-cash', name: 'Fully invested', startMonth: '2026-01',
  initialCapital: 10000, targetWeights: { AAA: 1 }, initialPrices: { AAA: 100 }
});
const noCashAdvance = advanceCurrentSimulation(fullyInvestedNoCash, {
  month: '2026-02', prices: { AAA: 101 }
});
assert.deepEqual(noCashAdvance.history.at(-1).cashReturn, { status: 'not_applicable' });
assert.equal(feb.currentMonth, '2026-02', 'missing data must not mutate the previous state');
const rebalanced = rebalanceCurrentSimulation(feb, { month: '2026-02', prices: { AAA: 110, BBB: 90 }, targetWeights: { AAA: 0.6, BBB: 0.2 }, feeRate: 0.001 });
assert.ok(rebalanced.currentValue < feb.currentValue);
assert.equal(rebalanced.currentMonth, '2026-02');
assert.ok(rebalanced.cash >= 0, 'rebalancing must not create negative cash');
const fullyInvested = rebalanceCurrentSimulation(initial, { month: '2026-01', prices: { AAA: 100, BBB: 100 }, targetWeights: { AAA: 1 }, feeRate: 0.001 });
assert.ok(fullyInvested.cash >= 0, 'fees must be reserved before allocating the full portfolio');
assert.ok(Math.abs(fullyInvested.cash) < 1e-8, '100% allocation should leave no negative cash');
assert.ok(Math.abs(fullyInvested.currentValue - (10000 - fullyInvested.history[0].fees)) < 1e-8);
assert.equal(parseCurrentSimulation(serializeCurrentSimulation(fullyInvested)).cash, fullyInvested.cash);
const noFee = rebalanceCurrentSimulation(initial, { month: '2026-01', prices: { AAA: 100, BBB: 100 }, targetWeights: { AAA: 1 }, feeRate: 0 });
assert.equal(noFee.cash, 0);
assert.equal(noFee.currentValue, 10000);
const repeated = rebalanceCurrentSimulation(fullyInvested, { month: '2026-01', prices: { AAA: 100, BBB: 100 }, targetWeights: { AAA: 1 }, feeRate: 0.001 });
assert.ok(repeated.cash >= 0, 'repeated rebalancing must preserve non-negative cash');
assert.ok(Math.abs(repeated.cash) < 1e-8, 'unchanged fully invested weights should not consume another fee reserve');
const sourced = createCurrentSimulation({
  id: 'paper-source', name: 'Sourced strategy', startMonth: '2026-11',
  initialCapital: 10000, targetWeights: { AAA: 1 }, initialPrices: { AAA: 100 },
  dataContext: { market: 'us', source: 'Yahoo Finance', dataUpdated: '2026-12-14', priceMonth: '2026-11' }
});
assert.deepEqual(parseCurrentSimulation(serializeCurrentSimulation(sourced)).dataContext, sourced.dataContext);

const monthlySource = { market: 'us', source: 'Yahoo Finance', dataUpdated: '2026-12-14', priceMonth: '2026-12' };
const sourcedNext = advanceCurrentSimulation(sourced, {
  month: '2026-12', prices: { AAA: 101 }, dataContext: monthlySource
});
assert.deepEqual(sourcedNext.history.at(-1).dataContext, monthlySource);
assert.deepEqual(parseCurrentSimulation(serializeCurrentSimulation(sourcedNext)).history.at(-1).dataContext, monthlySource);
assert.deepEqual(parseCurrentSimulation(serializeCurrentSimulation(sourcedNext)).history.at(-1).cashReturn, { status: 'not_applicable' });
const badMonthlySource = JSON.parse(serializeCurrentSimulation(sourcedNext));
badMonthlySource.history.at(-1).dataContext.priceMonth = '2026-11';
assert.throws(() => parseCurrentSimulation(JSON.stringify(badMonthlySource)), /non-sequential/);
assert.throws(() => advanceCurrentSimulation(sourced, {
  month: '2026-12', prices: { AAA: 101 },
  dataContext: { market: 'us', source: 'Yahoo Finance', dataUpdated: null, priceMonth: '2026-11' }
}), /invalid data context/);
const badContext = JSON.parse(serializeCurrentSimulation(sourced));
badContext.dataContext.priceMonth = '2026-10';
assert.throws(() => parseCurrentSimulation(JSON.stringify(badContext)), /invalid data context/);
const restored = parseCurrentSimulation(serializeCurrentSimulation(rebalanced));
assert.equal(restored.currentValue, rebalanced.currentValue);
assert.equal(restored.history.at(-1).fees, rebalanced.history.at(-1).fees);
const malformed = JSON.parse(serializeCurrentSimulation(rebalanced));
malformed.positions.AAA.shares = -1;
assert.throws(() => parseCurrentSimulation(JSON.stringify(malformed)), /invalid position/);
const discontinuous = JSON.parse(serializeCurrentSimulation(rebalanced));
discontinuous.history[1].month = '2026-04';
assert.throws(() => parseCurrentSimulation(JSON.stringify(discontinuous)), /non-sequential/);
const inconsistent = JSON.parse(serializeCurrentSimulation(rebalanced));
inconsistent.currentValue += 1;
assert.throws(() => parseCurrentSimulation(JSON.stringify(inconsistent)), /does not match/);
const negativeCash = JSON.parse(serializeCurrentSimulation(rebalanced));
negativeCash.cash = -0.01;
negativeCash.history.at(-1).cash = -0.01;
assert.throws(() => parseCurrentSimulation(JSON.stringify(negativeCash)), /invalid current simulation snapshot values/);
assert.throws(() => createCurrentSimulation({ id:'x', name:'bad', startMonth:'2026-01', initialCapital:100, targetWeights:{AAA:1.1}, initialPrices:{AAA:10} }), /100%/);
console.log('current simulation ledger tests passed');
