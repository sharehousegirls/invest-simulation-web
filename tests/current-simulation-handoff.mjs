import assert from 'node:assert/strict';
import {
  CURRENT_SIMULATION_HANDOFF_KEY, createCurrentSimulationHandoff,
  saveCurrentSimulationHandoff, loadCurrentSimulationHandoff
} from '../js/current-simulation-handoff.js';

const payload = createCurrentSimulationHandoff({
  strategyName: 'Quality momentum', market: 'us', dataSource: 'Yahoo Finance adjusted monthly close',
  dataUpdated: '2026-12-14', priceMonth: '2026-11',
  targetWeights: { AAA: 0.6, BBB: 0.3 }, prices: { AAA: 100, BBB: 50 }
});
assert.equal(payload.priceMonth, '2026-11');
assert.ok(Math.abs(Object.values(payload.targetWeights).reduce((a,b)=>a+b,0) - 0.9) < 1e-12);
assert.throws(() => createCurrentSimulationHandoff({ ...payload, prices: { AAA: 100 } }), error => error.code === 'MISSING_HANDOFF_PRICE' && error.tickers.includes('BBB'));
assert.throws(() => createCurrentSimulationHandoff({ ...payload, targetWeights: { AAA: 1.1 } }), /100%/);
const map = new Map();
const storage = { setItem(k,v){map.set(k,String(v));}, getItem(k){return map.get(k) ?? null;} };
assert.equal(loadCurrentSimulationHandoff(storage), null);
saveCurrentSimulationHandoff(storage, payload);
assert.deepEqual(loadCurrentSimulationHandoff(storage), payload);
assert.ok(map.has(CURRENT_SIMULATION_HANDOFF_KEY));
map.set(CURRENT_SIMULATION_HANDOFF_KEY, '{bad');
assert.throws(() => loadCurrentSimulationHandoff(storage));
console.log('current simulation strategy handoff tests passed');
