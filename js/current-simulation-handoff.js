export const CURRENT_SIMULATION_HANDOFF_KEY = 'qlab-current-simulation-handoff-v1';

const validMonth = value => typeof value === 'string' && /^\\d{4}-(0[1-9]|1[0-2])$/.test(value);

export function createCurrentSimulationHandoff({ strategyName, market, dataSource, dataUpdated = null, priceMonth, targetWeights, prices }) {
  if (typeof strategyName !== 'string' || !strategyName.trim()) throw new TypeError('strategyName is required');
  if (!['us', 'kr'].includes(market)) throw new TypeError('market must be us or kr');
  if (typeof dataSource !== 'string' || !dataSource.trim()) throw new TypeError('dataSource is required');
  if (dataUpdated !== null && (typeof dataUpdated !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(dataUpdated))) throw new TypeError('invalid dataUpdated');
  if (!validMonth(priceMonth)) throw new TypeError('priceMonth must be YYYY-MM');
  if (!targetWeights || typeof targetWeights !== 'object' || Array.isArray(targetWeights) ||
      !prices || typeof prices !== 'object' || Array.isArray(prices)) throw new TypeError('weights and prices are required');
  const entries = Object.entries(targetWeights);
  if (!entries.length || entries.some(([ticker, weight]) => !ticker.trim() || !Number.isFinite(weight) || weight < 0)) {
    throw new TypeError('invalid target weights');
  }
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (total > 1.0000001) throw new RangeError('target weights exceed 100%');
  const missing = entries.filter(([ticker, weight]) => weight > 0 && (!Number.isFinite(prices[ticker]) || prices[ticker] <= 0)).map(([ticker]) => ticker);
  if (missing.length) {
    const error = new Error('missing or invalid prices for: ' + missing.join(', '));
    error.code = 'MISSING_HANDOFF_PRICE';
    error.tickers = missing;
    throw error;
  }
  return Object.freeze({
    schemaVersion: 1, strategyName: strategyName.trim(), market, dataSource,
    dataUpdated, priceMonth, targetWeights: Object.fromEntries(entries.filter(([, weight]) => weight > 0)),
    prices: Object.fromEntries(entries.filter(([, weight]) => weight > 0).map(([ticker]) => [ticker, prices[ticker]]))
  });
}

export function saveCurrentSimulationHandoff(storage, payload) {
  if (!storage || typeof storage.setItem !== 'function') throw new TypeError('storage is unavailable');
  const value = createCurrentSimulationHandoff(payload);
  storage.setItem(CURRENT_SIMULATION_HANDOFF_KEY, JSON.stringify(value));
  return value;
}

export function loadCurrentSimulationHandoff(storage) {
  if (!storage || typeof storage.getItem !== 'function') throw new TypeError('storage is unavailable');
  const raw = storage.getItem(CURRENT_SIMULATION_HANDOFF_KEY);
  if (raw == null || raw === '') return null;
  const value = JSON.parse(raw);
  if (!value || value.schemaVersion !== 1) throw new TypeError('invalid strategy handoff snapshot');
  return createCurrentSimulationHandoff(value);
}
