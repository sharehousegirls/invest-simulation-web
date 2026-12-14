// Monthly, forward-only paper portfolio ledger. It never fabricates future prices.
const clone = value => JSON.parse(JSON.stringify(value));
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
};
const validMonth = value => typeof value === 'string' && /^\\d{4}-(0[1-9]|1[0-2])$/.test(value);
const nextMonth = month => {
  const [y, m] = month.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
};
const finitePositive = value => Number.isFinite(value) && value > 0;

export function createCurrentSimulation({ id, name, startMonth, initialCapital, targetWeights, initialPrices, feeRate = 0 }) {
  if (!id || !name || !validMonth(startMonth)) throw new TypeError('id, name and YYYY-MM startMonth are required');
  if (!finitePositive(initialCapital)) throw new RangeError('initialCapital must be positive');
  if (!Number.isFinite(feeRate) || feeRate < 0 || feeRate >= 1) throw new RangeError('feeRate must be in [0, 1)');
  if (!targetWeights || typeof targetWeights !== 'object' || Array.isArray(targetWeights)) throw new TypeError('targetWeights is required');
  const entries = Object.entries(targetWeights);
  if (!entries.length || entries.some(([ticker, weight]) => !ticker || !Number.isFinite(weight) || weight < 0)) throw new TypeError('invalid target weights');
  const weightTotal = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (weightTotal > 1.0000001) throw new RangeError('target weights must not exceed 100%');
  if (!initialPrices || typeof initialPrices !== 'object') throw new TypeError('initialPrices are required');
  const positions = {};
  let invested = 0;
  for (const [ticker, weight] of entries) {
    const price = initialPrices[ticker];
    if (!finitePositive(price)) throw new RangeError(`missing or invalid initial price: ${ticker}`);
    const amount = initialCapital * weight;
    positions[ticker] = { shares: amount / price, lastPrice: price, weight };
    invested += amount;
  }
  const state = {
    schemaVersion: 1, id, name, frequency: 'monthly', startMonth, currentMonth: startMonth,
    initialCapital, feeRate, targetWeights: clone(targetWeights), positions,
    cash: initialCapital - invested, currentValue: initialCapital,
    history: [{ month: startMonth, value: initialCapital, return: null, cash: initialCapital - invested, fees: 0 }],
    status: 'active'
  };
  return freeze(state);
}

export function advanceCurrentSimulation(previous, { month, prices, cashRate = 0 }) {
  if (!previous || previous.schemaVersion !== 1 || previous.status !== 'active') throw new TypeError('active simulation state is required');
  if (!validMonth(month) || month !== nextMonth(previous.currentMonth)) throw new RangeError('only the next calendar month can be recorded');
  if (!prices || typeof prices !== 'object' || !Number.isFinite(cashRate) || cashRate < -1) throw new TypeError('valid prices and cashRate are required');
  const missing = Object.keys(previous.positions).filter(ticker => !finitePositive(prices[ticker]));
  if (missing.length) {
    const error = new Error('missing monthly prices; no snapshot was written');
    error.code = 'MISSING_PRICE';
    error.tickers = missing;
    throw error;
  }
  const next = clone(previous);
  for (const [ticker, position] of Object.entries(next.positions)) position.lastPrice = prices[ticker];
  next.cash *= 1 + cashRate;
  const investedValue = Object.values(next.positions).reduce((sum, position) => sum + position.shares * position.lastPrice, 0);
  next.currentValue = investedValue + next.cash;
  const priorValue = previous.currentValue;
  const periodReturn = priorValue > 0 ? next.currentValue / priorValue - 1 : null;
  next.currentMonth = month;
  next.history.push({ month, value: next.currentValue, return: periodReturn, cash: next.cash, fees: 0 });
  return freeze(next);
}

export function rebalanceCurrentSimulation(previous, { month, prices, targetWeights, feeRate = previous?.feeRate }) {
  if (!previous || previous.schemaVersion !== 1 || previous.status !== 'active') throw new TypeError('active simulation state is required');
  if (month !== previous.currentMonth) throw new RangeError('rebalance month must equal current simulation month');
  if (!targetWeights || typeof targetWeights !== 'object' || Array.isArray(targetWeights)) throw new TypeError('targetWeights is required');
  if (!Number.isFinite(feeRate) || feeRate < 0 || feeRate >= 1) throw new RangeError('feeRate must be in [0, 1)');
  const entries = Object.entries(targetWeights);
  if (!entries.length || entries.some(([ticker, weight]) => !ticker || !Number.isFinite(weight) || weight < 0)) throw new TypeError('invalid target weights');
  const totalWeight = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (totalWeight > 1.0000001) throw new RangeError('target weights must not exceed 100%');
  const required = new Set([...Object.keys(previous.positions), ...entries.map(([ticker]) => ticker)]);
  const missing = [...required].filter(ticker => !finitePositive(prices?.[ticker]));
  if (missing.length) {
    const error = new Error('missing monthly prices; rebalance was not applied');
    error.code = 'MISSING_PRICE'; error.tickers = missing; throw error;
  }
  const currentValues = {};
  for (const ticker of required) currentValues[ticker] = (previous.positions[ticker]?.shares || 0) * prices[ticker];
  const equity = previous.cash + Object.values(currentValues).reduce((a, b) => a + b, 0);
  const desired = Object.fromEntries(entries.map(([ticker, weight]) => [ticker, equity * weight]));
  let turnover = 0;
  for (const ticker of required) turnover += Math.abs((desired[ticker] || 0) - (currentValues[ticker] || 0));
  const fees = turnover * feeRate;
  const next = clone(previous);
  next.positions = {};
  for (const [ticker, value] of Object.entries(desired)) {
    if (value > 0) next.positions[ticker] = { shares: value / prices[ticker], lastPrice: prices[ticker], weight: targetWeights[ticker] };
  }
  next.cash = equity - Object.values(desired).reduce((a, b) => a + b, 0) - fees;
  next.currentValue = equity - fees;
  next.targetWeights = clone(targetWeights);
  next.feeRate = feeRate;
  const last = next.history.at(-1);
  last.value = next.currentValue; last.cash = next.cash; last.fees = (last.fees || 0) + fees;
  return freeze(next);
}

export function serializeCurrentSimulation(state) {
  if (!state || state.schemaVersion !== 1) throw new TypeError('unsupported simulation state');
  return JSON.stringify(state, null, 2);
}
export function parseCurrentSimulation(serialized) {
  const value = JSON.parse(serialized);
  if (value?.schemaVersion !== 1 || value.frequency !== 'monthly' || !Array.isArray(value.history)) throw new TypeError('invalid current simulation snapshot');
  return freeze(value);
}
