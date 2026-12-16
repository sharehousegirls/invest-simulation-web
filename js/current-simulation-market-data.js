const validMonth = value => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const positive = value => Number.isFinite(value) && value > 0;

function monthKey(value) {
  if (!Array.isArray(value) || value.length !== 2) throw new TypeError('invalid market data month');
  const [year, month] = value;
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new TypeError('invalid market data month');
  }
  return String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0');
}

function realMonths(data) {
  if (!data || data.source !== 'real' || !Array.isArray(data.dates) || !data.dates.length) {
    throw new TypeError('실제 월간 가격 데이터가 필요합니다. 샘플 데이터는 사용할 수 없습니다.');
  }
  const months = data.dates.map(monthKey);
  if (new Set(months).size !== months.length || months.some((month, index) => index > 0 && month <= months[index - 1])) {
    throw new RangeError('월간 가격 데이터의 날짜가 중복되거나 정렬되지 않았습니다.');
  }
  return months;
}

export function latestMarketMonth(data) {
  return realMonths(data).at(-1);
}

export function resolveMonthlyMarketPrices(data, { market, month, tickers }) {
  if (!['us', 'kr'].includes(market) || data?.market !== market) {
    throw new TypeError('선택한 시장과 실제 가격 데이터 시장이 일치하지 않습니다.');
  }
  if (!validMonth(month)) throw new TypeError('기준 월은 YYYY-MM 형식이어야 합니다.');
  if (!Array.isArray(tickers) || !tickers.length || tickers.some(ticker => typeof ticker !== 'string' || !ticker.trim() || ticker !== ticker.trim())) {
    throw new TypeError('가격 조회 티커는 공백이 없는 비어 있지 않은 문자열이어야 합니다.');
  }
  if (new Set(tickers).size !== tickers.length) {
    throw new TypeError('중복 티커가 포함되어 있습니다. 각 티커를 한 번씩만 입력하세요.');
  }
  if (data.meta?.price_redistribution_allowed !== true) throw new Error('가격 데이터 재배포 허가가 확인되지 않아 자동 가격 입력을 차단했습니다.');
  const months = realMonths(data);
  const matches = months.flatMap((value, index) => value === month ? [index] : []);
  if (matches.length !== 1) throw new RangeError('선택한 월의 실제 가격 관측치가 없습니다: ' + month);
  const index = matches[0];
  const prices = {};
  const missing = [];
  for (const ticker of tickers) {
    const series = data.P?.[ticker];
    const price = Array.isArray(series) ? series[index] : null;
    if (!positive(price)) missing.push(ticker);
    else prices[ticker] = price;
  }
  if (missing.length) {
    const error = new Error('선택한 월의 가격이 없거나 유효하지 않습니다: ' + missing.join(', '));
    error.code = 'MISSING_MARKET_PRICE';
    error.tickers = missing;
    throw error;
  }
  const source = data.meta?.price_source;
  if (typeof source !== 'string' || !source.trim()) throw new TypeError('가격 출처 메타데이터가 없습니다.');
  const dataUpdated = data.updated ?? null;
  if (dataUpdated !== null && (typeof dataUpdated !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dataUpdated))) {
    throw new TypeError('가격 데이터 갱신일 메타데이터가 올바르지 않습니다.');
  }
  return {
    prices,
    dataContext: { market, source, dataUpdated, priceMonth: month }
  };
}
