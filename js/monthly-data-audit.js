const monthIndex = value => {
  if (typeof value !== 'string' || !/^\\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new TypeError('월 라벨은 YYYY-MM 형식이어야 합니다.');
  }
  const [year, month] = value.split('-').map(Number);
  return year * 12 + month - 1;
};

const monthLabel = index => `${String(Math.floor(index / 12)).padStart(4, '0')}-${String(index % 12 + 1).padStart(2, '0')}`;

/** Read-only audit of observed monthly dates and per-ticker price coverage. */
export function auditMonthlyCoverage({ dates, prices = {} } = {}) {
  if (!Array.isArray(dates) || !dates.length) throw new TypeError('월간 관측 날짜가 필요합니다.');
  if (!prices || typeof prices !== 'object' || Array.isArray(prices)) throw new TypeError('가격 시계열 객체가 올바르지 않습니다.');
  const indices = dates.map(monthIndex);
  for (let i = 1; i < indices.length; i += 1) {
    if (indices[i] <= indices[i - 1]) throw new RangeError('월간 관측 날짜가 중복되거나 정렬되지 않았습니다.');
  }
  const calendarGaps = [];
  for (let i = 1; i < indices.length; i += 1) {
    const missingCount = indices[i] - indices[i - 1] - 1;
    if (missingCount > 0) {
      calendarGaps.push({
        after: dates[i - 1], before: dates[i], missingCount,
        missingMonths: Array.from({ length: missingCount }, (_, offset) => monthLabel(indices[i - 1] + offset + 1))
      });
    }
  }
  const tickerCoverage = Object.fromEntries(Object.entries(prices).map(([ticker, series]) => {
    if (!Array.isArray(series)) throw new TypeError(`가격 시계열 배열이 아닙니다: ${ticker}`);
    const missingMonths = dates.filter((_, index) => !Number.isFinite(series[index]) || series[index] <= 0);
    return [ticker, { observedMonths: dates.length - missingMonths.length, missingCount: missingMonths.length, missingMonths }];
  }));
  return Object.freeze({
    frequency: 'monthly', observedMonthCount: dates.length,
    firstObservedMonth: dates[0], lastObservedMonth: dates.at(-1),
    calendarGaps, tickerCoverage
  });
}
