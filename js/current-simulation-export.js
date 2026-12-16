// Safe, deterministic CSV serialization for current-simulation history.
export function csvCell(value) {
  if (value === null || value === undefined) return '';
  return '"' + String(value).replace(/"/g, '""') + '"';
}
export function currentSimulationCsv(history) {
  if (!Array.isArray(history)) throw new TypeError('history must be an array');
  const rows = [['month', 'value', 'return', 'cash', 'fees', 'cash_return_status', 'cash_monthly_return_assumption', 'price_source', 'data_updated', 'price_month'], ...history.map(row => {
    if (!row || typeof row.month !== 'string' || !Number.isFinite(row.value) || !Number.isFinite(row.cash)) throw new TypeError('invalid simulation history row');
    if (row.return !== null && row.return !== undefined && !Number.isFinite(row.return)) throw new TypeError('invalid period return');
    const fees = row.fees ?? 0;
    if (!Number.isFinite(fees) || fees < 0) throw new TypeError('invalid fees');
    const context = row.dataContext;
    if (context !== undefined && (!context || !['us', 'kr'].includes(context.market) ||
        typeof context.source !== 'string' || !context.source.trim() || context.priceMonth !== row.month ||
        !(context.dataUpdated === null || (typeof context.dataUpdated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(context.dataUpdated))))) {
      throw new TypeError('invalid price source context');
    }
    const cashReturn = row.cashReturn;
    if (cashReturn !== undefined && (!cashReturn || !['assumed', 'not_applicable'].includes(cashReturn.status) ||
        (cashReturn.status === 'assumed' && (!Number.isFinite(cashReturn.monthlyRate) || cashReturn.monthlyRate < -1)))) {
      throw new TypeError('invalid cash return assumption');
    }
    return [row.month, row.value, row.return ?? '', row.cash, fees,
      cashReturn?.status ?? 'not_recorded', cashReturn?.status === 'assumed' ? cashReturn.monthlyRate : '',
      context?.source ?? '수동 입력/출처 미기록', context?.dataUpdated ?? '', context?.priceMonth ?? row.month];
  })];
  return '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
