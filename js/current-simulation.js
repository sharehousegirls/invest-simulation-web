// Monthly, forward-only paper portfolio ledger. It never fabricates future prices.
const clone = value => JSON.parse(JSON.stringify(value));
const freeze = value => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
};
const validMonth = value => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const nextMonth = month => {
  const [y, m] = month.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
};
const finitePositive = value => Number.isFinite(value) && value > 0;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const validDataContext = (context, expectedMonth) => isRecord(context) &&
  ['us', 'kr'].includes(context.market) && typeof context.source === 'string' && context.source.trim() &&
  validMonth(context.priceMonth) && context.priceMonth === expectedMonth &&
  (context.dataUpdated === null || (typeof context.dataUpdated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(context.dataUpdated)));

export function createCurrentSimulation({ id, name, startMonth, initialCapital, targetWeights, initialPrices, feeRate = 0, dataContext = null }) {
  if (!id || !name || !validMonth(startMonth)) throw new TypeError('id, name and YYYY-MM startMonth are required');
  if (!finitePositive(initialCapital)) throw new RangeError('initialCapital must be positive');
  if (!Number.isFinite(feeRate) || feeRate < 0 || feeRate >= 1) throw new RangeError('feeRate must be in [0, 1)');
  if (!targetWeights || typeof targetWeights !== 'object' || Array.isArray(targetWeights)) throw new TypeError('targetWeights is required');
  const entries = Object.entries(targetWeights);
  if (!entries.length || entries.some(([ticker, weight]) => !ticker || !Number.isFinite(weight) || weight < 0)) throw new TypeError('invalid target weights');
  const weightTotal = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (weightTotal > 1.0000001) throw new RangeError('target weights must not exceed 100%');
  if (!initialPrices || typeof initialPrices !== 'object') throw new TypeError('initialPrices are required');
  if (dataContext !== null && !validDataContext(dataContext, startMonth)) throw new TypeError('invalid data context for initial prices');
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
    history: [{ month: startMonth, value: initialCapital, return: null, cash: initialCapital - invested, fees: 0,
      ...(dataContext ? { dataContext: clone(dataContext) } : {}) }],
    status: 'active',
    ...(dataContext ? { dataContext: clone(dataContext) } : {})
  };
  return freeze(state);
}

export function advanceCurrentSimulation(previous, { month, prices, cashRate = null, dataContext = null }) {
  if (!previous || previous.schemaVersion !== 1 || previous.status !== 'active') throw new TypeError('active simulation state is required');
  if (!validMonth(month) || month !== nextMonth(previous.currentMonth)) throw new RangeError('only the next calendar month can be recorded');
  if (!prices || typeof prices !== 'object') throw new TypeError('valid prices are required');
  if (previous.cash > 0 && cashRate === null) {
    const error = new Error('cash monthly return is missing; enter an explicit assumption, including 0% if cash earns no return');
    error.code = 'MISSING_CASH_RETURN';
    throw error;
  }
  if (cashRate !== null && (!Number.isFinite(cashRate) || cashRate < -1)) {
    throw new TypeError('cashRate must be an explicit finite monthly return greater than or equal to -100%');
  }
  if (dataContext !== null && !validDataContext(dataContext, month)) throw new TypeError('invalid data context for monthly prices');
  const missing = Object.keys(previous.positions).filter(ticker => !finitePositive(prices[ticker]));
  if (missing.length) {
    const error = new Error('missing monthly prices; no snapshot was written');
    error.code = 'MISSING_PRICE';
    error.tickers = missing;
    throw error;
  }
  const next = clone(previous);
  for (const [ticker, position] of Object.entries(next.positions)) position.lastPrice = prices[ticker];
  const cashReturn = previous.cash > 0 ? { status: 'assumed', monthlyRate: cashRate } : { status: 'not_applicable' };
  next.cash *= 1 + (cashRate ?? 0);
  const investedValue = Object.values(next.positions).reduce((sum, position) => sum + position.shares * position.lastPrice, 0);
  next.currentValue = investedValue + next.cash;
  const priorValue = previous.currentValue;
  const periodReturn = priorValue > 0 ? next.currentValue / priorValue - 1 : null;
  next.currentMonth = month;
  next.history.push({ month, value: next.currentValue, return: periodReturn, cash: next.cash, fees: 0, cashReturn,
    ...(dataContext ? { dataContext: clone(dataContext) } : {}) });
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
  if (!finitePositive(equity) || previous.cash < 0) throw new RangeError('portfolio equity and cash must be non-negative before rebalancing');

  // Solve fees against post-fee target holdings. Since total target weight
  // is at most 100% and feeRate is below 100%, this monotonic equation has
  // a unique solution in [0, equity].
  const calculateAtFee = feeAmount => {
    const investableEquity = equity - feeAmount;
    const desiredValues = Object.fromEntries(entries.map(([ticker, weight]) => [ticker, investableEquity * weight]));
    let turnover = 0;
    for (const ticker of required) turnover += Math.abs((desiredValues[ticker] || 0) - (currentValues[ticker] || 0));
    return { desiredValues, feeEstimate: turnover * feeRate };
  };
  let lowFee = 0;
  let highFee = equity;
  for (let iteration = 0; iteration < 100; iteration += 1) {
    const candidateFee = (lowFee + highFee) / 2;
    const candidate = calculateAtFee(candidateFee);
    if (candidate.feeEstimate > candidateFee) lowFee = candidateFee;
    else highFee = candidateFee;
  }
  const fees = highFee;
  const desired = calculateAtFee(fees).desiredValues;
  const investedAfterFees = Object.values(desired).reduce((a, b) => a + b, 0);
  let cashAfterFees = equity - fees - investedAfterFees;
  if (cashAfterFees < -Math.max(1e-8, equity * 1e-10)) {
    throw new RangeError('rebalance would create a negative cash balance');
  }
  if (cashAfterFees < 0) cashAfterFees = 0;
  const next = clone(previous);
  next.positions = {};
  for (const [ticker, value] of Object.entries(desired)) {
    if (value > 0) next.positions[ticker] = { shares: value / prices[ticker], lastPrice: prices[ticker], weight: targetWeights[ticker] };
  }
  next.cash = cashAfterFees;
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
  const isRecord = item => item !== null && typeof item === 'object' && !Array.isArray(item);
  const nonNegative = number => Number.isFinite(number) && number >= 0;
  const positive = number => Number.isFinite(number) && number > 0;
  if (!isRecord(value) || value.schemaVersion !== 1 || value.frequency !== 'monthly' || value.status !== 'active') {
    throw new TypeError('invalid current simulation snapshot metadata');
  }
  if (typeof value.id !== 'string' || !value.id || typeof value.name !== 'string' || !value.name ||
      !validMonth(value.startMonth) || !validMonth(value.currentMonth) ||
      !positive(value.initialCapital) ||
      !positive(value.currentValue) || !nonNegative(value.cash) || !Number.isFinite(value.feeRate) || value.feeRate < 0 || value.feeRate >= 1) {
    throw new TypeError('invalid current simulation snapshot values');
  }
  if (!isRecord(value.targetWeights) || !Object.keys(value.targetWeights).length || !isRecord(value.positions) ||
      !Array.isArray(value.history) || !value.history.length) {
    throw new TypeError('invalid current simulation snapshot collections');
  }
  if (value.dataContext !== undefined && !validDataContext(value.dataContext, value.startMonth)) {
    throw new TypeError('invalid data context in snapshot');
  }
  const weights = Object.entries(value.targetWeights);
  if (weights.some(([ticker, weight]) => !ticker.trim() || !nonNegative(weight))) {
    throw new TypeError('invalid target weights in snapshot');
  }
  if (weights.reduce((sum, [, weight]) => sum + weight, 0) > 1.0000001) {
    throw new RangeError('snapshot target weights exceed 100%');
  }
  for (const [ticker, position] of Object.entries(value.positions)) {
    if (!Object.hasOwn(value.targetWeights, ticker) || !isRecord(position) ||
        !positive(position.shares) || !positive(position.lastPrice) ||
        !nonNegative(position.weight) || position.weight !== value.targetWeights[ticker]) {
      throw new TypeError('invalid position in snapshot: ' + ticker);
    }
  }
  let expectedMonth = value.startMonth;
  for (let index = 0; index < value.history.length; index += 1) {
    const row = value.history[index];
    if (!isRecord(row) || row.month !== expectedMonth || !positive(row.value) ||
        !nonNegative(row.cash) || !nonNegative(row.fees) ||
        !(row.return === null || (Number.isFinite(row.return) && row.return > -1)) ||
        (row.dataContext !== undefined && !validDataContext(row.dataContext, row.month)) ||
        (row.cashReturn !== undefined && (!isRecord(row.cashReturn) ||
          (row.cashReturn.status === 'not_applicable' ? Object.hasOwn(row.cashReturn, 'monthlyRate') :
            row.cashReturn.status === 'assumed' ? (!Number.isFinite(row.cashReturn.monthlyRate) || row.cashReturn.monthlyRate < -1) : true)))) {
      throw new TypeError('invalid or non-sequential history row at index ' + index);
    }
    expectedMonth = nextMonth(expectedMonth);
  }
  const finalRow = value.history.at(-1);
  if (finalRow.month !== value.currentMonth || finalRow.value !== value.currentValue || finalRow.cash !== value.cash) {
    throw new TypeError('snapshot summary does not match final history row');
  }
  return freeze(value);
}
