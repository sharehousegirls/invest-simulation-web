// Immutable, versioned record of the exact inputs and candidate set used by a simulation run.
function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

export function createExecutionSnapshot(input) {
  if (!input || typeof input !== 'object') throw new TypeError('snapshot input must be an object');
  const copy = JSON.parse(JSON.stringify(input));
  if (!Array.isArray(copy.period?.start) || !Array.isArray(copy.period?.end)) {
    throw new TypeError('snapshot period must include start and end dates');
  }
  if (!Array.isArray(copy.rebalanceSnapshots)) throw new TypeError('rebalanceSnapshots must be an array');
  copy.allocationSnapshots ??= []; // Backward-compatible with schemaVersion 1 snapshots created before allocation capture.
  if (!Array.isArray(copy.allocationSnapshots)) throw new TypeError('allocationSnapshots must be an array');
  for (const row of copy.allocationSnapshots) {
    if (!Number.isInteger(row.index) || !Array.isArray(row.date) || !row.weights || typeof row.weights !== 'object' || Array.isArray(row.weights)) {
      throw new TypeError('invalid allocation snapshot');
    }
    let total = 0;
    for (const [ticker, weight] of Object.entries(row.weights)) {
      if (!ticker || !Number.isFinite(weight) || weight < 0) throw new TypeError('invalid allocation weight');
      total += weight;
    }
    if (total > 1.000001) throw new TypeError('allocation weights exceed 100%');
  }
  for (const row of copy.rebalanceSnapshots) {
    if (!Number.isInteger(row.index) || !Array.isArray(row.date) || !Array.isArray(row.candidates) || !Array.isArray(row.selectedTickers)) {
      throw new TypeError('invalid rebalance snapshot');
    }
    const seen = new Set();
    for (const candidate of row.candidates) {
      if (!candidate || typeof candidate.ticker !== 'string' || !candidate.ticker.trim() || candidate.ticker !== candidate.ticker.trim() || !Number.isFinite(candidate.score) || seen.has(candidate.ticker)) {
        throw new TypeError('invalid or duplicate candidate ticker');
      }
      seen.add(candidate.ticker);
    }
    if (new Set(row.selectedTickers).size !== row.selectedTickers.length ||
        row.selectedTickers.some(ticker => typeof ticker !== 'string' || !seen.has(ticker))) {
      throw new TypeError('selected tickers must be unique members of the captured candidate set');
    }
    if (row.excludedCandidates !== undefined) {
      if (!Array.isArray(row.excludedCandidates)) throw new TypeError('excludedCandidates must be an array');
      const excludedSeen = new Set();
      for (const excluded of row.excludedCandidates) {
        if (!excluded || typeof excluded.ticker !== 'string' || !excluded.ticker.trim() ||
            excluded.ticker !== excluded.ticker.trim() || typeof excluded.reason !== 'string' ||
            !excluded.reason.trim() || seen.has(excluded.ticker) || excludedSeen.has(excluded.ticker)) {
          throw new TypeError('invalid, duplicate, or overlapping excluded candidate');
        }
        excludedSeen.add(excluded.ticker);
      }
    }
  }
  if (copy.candidateScope === 'full-filter-pass-at-each-rebalance' && copy.rebalanceSnapshots.length === 0) {
    throw new TypeError('full candidate scope requires at least one rebalance snapshot');
  }
  if (copy.candidateScope === 'not-captured-for-this-strategy' && copy.rebalanceSnapshots.length > 0) {
    throw new TypeError('uncaptured candidate scope cannot contain candidate snapshots');
  }
  if (copy.candidateScope !== undefined &&
      !['full-filter-pass-at-each-rebalance', 'not-captured-for-this-strategy'].includes(copy.candidateScope)) {
    throw new TypeError('unknown candidate snapshot scope');
  }
  return deepFreeze({ schemaVersion: 1, ...copy });
}

export function serializeExecutionSnapshot(snapshot) {
  return JSON.stringify(createExecutionSnapshot(snapshot), null, 2);
}
