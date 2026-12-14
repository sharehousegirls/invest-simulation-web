import assert from 'node:assert/strict';
import { createCurrentSimulation, advanceCurrentSimulation, rebalanceCurrentSimulation, serializeCurrentSimulation, parseCurrentSimulation } from '../js/current-simulation.js';

const initial = createCurrentSimulation({
  id: 'paper-1', name: 'Monthly value portfolio', startMonth: '2026-01',
  initialCapital: 10000, targetWeights: { AAA: 0.5, BBB: 0.3 }, initialPrices: { AAA: 100, BBB: 100 }, feeRate: 0.001
});
assert.equal(initial.cash, 2000);
assert.equal(initial.history.length, 1);
const feb = advanceCurrentSimulation(initial, { month: '2026-02', prices: { AAA: 110, BBB: 90 } });
assert.equal(initial.currentMonth, '2026-01', 'previous snapshots must remain immutable');
assert.equal(feb.currentMonth, '2026-02');
assert.equal(feb.currentValue, 10200);
assert.equal(feb.history.length, 2);
assert.throws(() => advanceCurrentSimulation(feb, { month: '2026-04', prices: { AAA: 110, BBB: 90 } }), /next calendar month/);
assert.throws(() => advanceCurrentSimulation(feb, { month: '2026-03', prices: { AAA: 110 } }), error => error.code === 'MISSING_PRICE' && error.tickers.includes('BBB'));
assert.equal(feb.currentMonth, '2026-02', 'missing data must not mutate the previous state');
const rebalanced = rebalanceCurrentSimulation(feb, { month: '2026-02', prices: { AAA: 110, BBB: 90 }, targetWeights: { AAA: 0.6, BBB: 0.2 }, feeRate: 0.001 });
assert.ok(rebalanced.currentValue < feb.currentValue);
assert.equal(rebalanced.currentMonth, '2026-02');
assert.ok(Number.isFinite(rebalanced.cash));
const fullyInvested = rebalanceCurrentSimulation(initial, { month: '2026-01', prices: { AAA: 100, BBB: 100 }, targetWeights: { AAA: 1 }, feeRate: 0.001 });
assert.ok(fullyInvested.cash < 0, 'fees may create a small negative cash balance when the target allocation is fully invested');
assert.equal(parseCurrentSimulation(serializeCurrentSimulation(fullyInvested)).cash, fullyInvested.cash);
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
assert.throws(() => createCurrentSimulation({ id:'x', name:'bad', startMonth:'2026-01', initialCapital:100, targetWeights:{AAA:1.1}, initialPrices:{AAA:10} }), /100%/);
console.log('current simulation ledger tests passed');
