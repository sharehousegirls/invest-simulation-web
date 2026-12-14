import { serializeCurrentSimulation, parseCurrentSimulation } from './current-simulation.js';

export const CURRENT_SIMULATION_STORAGE_KEY = 'qlab-current-simulation-v1';

export function saveCurrentSimulation(storage, state) {
  if (!storage || typeof storage.setItem !== 'function') throw new TypeError('storage is unavailable');
  const serialized = serializeCurrentSimulation(state);
  storage.setItem(CURRENT_SIMULATION_STORAGE_KEY, serialized);
  return serialized;
}

export function loadCurrentSimulation(storage) {
  if (!storage || typeof storage.getItem !== 'function') throw new TypeError('storage is unavailable');
  const serialized = storage.getItem(CURRENT_SIMULATION_STORAGE_KEY);
  return serialized == null || serialized === '' ? null : parseCurrentSimulation(serialized);
}
