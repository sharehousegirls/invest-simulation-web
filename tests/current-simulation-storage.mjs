import assert from 'node:assert/strict';
import { createCurrentSimulation } from '../js/current-simulation.js';
import { CURRENT_SIMULATION_STORAGE_KEY, saveCurrentSimulation, loadCurrentSimulation } from '../js/current-simulation-storage.js';

const values = new Map();
const storage = {
  setItem(key, value) { values.set(key, String(value)); },
  getItem(key) { return values.has(key) ? values.get(key) : null; }
};
assert.equal(loadCurrentSimulation(storage), null);
const state = createCurrentSimulation({
  id: 'persist-1', name: 'Saved paper strategy', startMonth: '2026-12',
  initialCapital: 100000, targetWeights: { AAA: 0.6 }, initialPrices: { AAA: 100 }, feeRate: 0.001
});
saveCurrentSimulation(storage, state);
const restored = loadCurrentSimulation(storage);
assert.equal(restored.id, state.id);
assert.equal(restored.currentMonth, state.currentMonth);
assert.equal(restored.currentValue, state.currentValue);
assert.ok(values.has(CURRENT_SIMULATION_STORAGE_KEY));
values.set(CURRENT_SIMULATION_STORAGE_KEY, '{invalid');
assert.throws(() => loadCurrentSimulation(storage));
assert.throws(() => saveCurrentSimulation(null, state), /unavailable/);
console.log('current simulation local persistence tests passed');
