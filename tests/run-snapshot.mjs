import assert from 'node:assert/strict';
import { createExecutionSnapshot, serializeExecutionSnapshot } from '../js/run-snapshot.js';

const input = {
  createdAt: '2026-12-13T12:00:00.000Z',
  market: 'us',
  dataSource: 'real',
  dataUpdated: '2026-12-01',
  frequency: 'monthly',
  period: { start: [2020, 1], end: [2025, 12] },
  strategy: { id: 'multi', name: 'multi', parameters: { w: { value: 1 }, min: {} } },
  universe: { label: 'all', marketPolicy: 'all', companySelection: [] },
  filters: { sector: 'Technology' },
  rebalanceMonths: 3,
  transactionCost: 0.001,
  benchmark: 'SPY',
  candidateScope: 'full-filter-pass-at-each-rebalance',
  allocationScope: 'actual-portfolio-weights-at-each-rebalance',\n  allocationSnapshots: [{ index: 12, date: [2021, 1], weights: { AAA: 0.6, BBB: 0.4 } }],\n  rebalanceSnapshots: [{ index: 12, date: [2021, 1], candidates: [{ ticker: 'AAA', score: 88 }, { ticker: 'BBB', score: 77 }], selectedTickers: ['AAA', 'BBB'] }]
};
const snapshot = createExecutionSnapshot(input);
assert.equal(snapshot.schemaVersion, 1);
const exported = JSON.parse(serializeExecutionSnapshot(snapshot));
assert.equal(exported.schemaVersion, 1);
assert.deepEqual(exported.rebalanceSnapshots[0].candidates, snapshot.rebalanceSnapshots[0].candidates);
assert.equal(snapshot.rebalanceSnapshots[0].candidates.length, 2);\nassert.deepEqual(exported.allocationSnapshots[0].weights, { AAA: 0.6, BBB: 0.4 });\nassert.throws(() => createExecutionSnapshot({ ...input, allocationSnapshots: [{ index: 1, date: [2020, 1], weights: { AAA: 1.2 } }] }), /exceed 100%/);\nassert.throws(() => createExecutionSnapshot({ ...input, allocationSnapshots: [{ index: 1, date: [2020, 1], weights: { AAA: -0.1 } }] }), /invalid allocation weight/);
assert.ok(Object.isFrozen(snapshot));
assert.ok(Object.isFrozen(snapshot.rebalanceSnapshots[0].candidates[0]));
input.rebalanceSnapshots[0].candidates[0].ticker = 'CHANGED';
assert.equal(snapshot.rebalanceSnapshots[0].candidates[0].ticker, 'AAA');
assert.throws(() => createExecutionSnapshot({ ...input, rebalanceSnapshots: [{ index: 1, date: [2020, 1], candidates: [{ ticker: 'X', score: 1 }, { ticker: 'X', score: 2 }], selectedTickers: [] }] }), /duplicate/);
assert.throws(() => createExecutionSnapshot({ period: {}, rebalanceSnapshots: [] }), /period/);
console.log('execution snapshot tests passed');
