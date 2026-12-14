// Safe, deterministic CSV serialization for current-simulation history.
export function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  // Quote every cell so commas, quotes, and line breaks cannot shift columns.
  return '"' + text.replace(/"/g, '""') + '"';
}

export function currentSimulationCsv(history) {
  if (!Array.isArray(history)) throw new TypeError('history must be an array');
  const rows = [['month', 'value', 'return', 'cash', 'fees'], ...history.map(row => {
    if (!row || typeof row.month !== 'string' || !Number.isFinite(row.value) || !Number.isFinite(row.cash)) {
      throw new TypeError('invalid simulation history row');
    }
    if (row.return !== null && row.return !== undefined && !Number.isFinite(row.return)) {
      throw new TypeError('invalid period return');
    }
    const fees = row.fees ?? 0;
    if (!Number.isFinite(fees) || fees < 0) throw new TypeError('invalid fees');
    return [row.month, row.value, row.return ?? '', row.cash, fees];
  })];
  return '\\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\\r\\n') + '\\r\\n';
}
