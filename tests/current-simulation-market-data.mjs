import assert from 'node:assert/strict';
import { latestMarketMonth, resolveMonthlyMarketPrices } from '../js/current-simulation-market-data.js';

const data = {
  source: 'real', market: 'us', updated: '2026-12-11',
  meta: { price_source: 'Licensed test fixture', price_redistribution_allowed: true },
  dates: [[2026, 10], [2026, 11]],
  P: { AAA: [10, 11], BBB: [20, 21] }
};
assert.equal(latestMarketMonth(data), '2026-11');
const resolved = resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-11', tickers: ['AAA', 'BBB'] });
assert.deepEqual(resolved.prices, { AAA: 11, BBB: 21 });
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-11', tickers: ['AAA', 'AAA'] }), /중복 티커/);
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-11', tickers: [' AAA'] }), /공백이 없는/);
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-11', tickers: [''] }), /공백이 없는/);
assert.deepEqual(resolved.dataContext, {
  market: 'us', source: 'Licensed test fixture', dataUpdated: '2026-12-11', priceMonth: '2026-11'
});
assert.throws(() => resolveMonthlyMarketPrices({ ...data, source: 'sample' }, { market: 'us', month: '2026-11', tickers: ['AAA'] }), /실제 월간 가격 데이터/);
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'kr', month: '2026-11', tickers: ['AAA'] }), /시장과 실제 가격 데이터 시장/);
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-12', tickers: ['AAA'] }), /관측치가 없습니다/);
assert.throws(() => resolveMonthlyMarketPrices(data, { market: 'us', month: '2026-11', tickers: ['MISSING'] }), error => error.code === 'MISSING_MARKET_PRICE' && error.tickers[0] === 'MISSING');
assert.throws(() => resolveMonthlyMarketPrices({ ...data, dates: [[2026, 10], [2026, 10]] }, { market: 'us', month: '2026-10', tickers: ['AAA'] }), /중복되거나 정렬되지 않았습니다/);
assert.throws(() => resolveMonthlyMarketPrices({ ...data, meta: { price_source: 'Yahoo Finance' } }, { market: 'us', month: '2026-11', tickers: ['AAA'] }), /재배포 허가가 확인되지 않아/);
assert.throws(() => resolveMonthlyMarketPrices({ ...data, meta: { price_redistribution_allowed: true } }, { market: 'us', month: '2026-11', tickers: ['AAA'] }), /출처 메타데이터/);
assert.throws(() => resolveMonthlyMarketPrices({ ...data, updated: 'yesterday' }, { market: 'us', month: '2026-11', tickers: ['AAA'] }), /갱신일 메타데이터/);
assert.throws(() => latestMarketMonth({ ...data, source: 'sample' }), /실제 월간 가격 데이터/);
console.log('current simulation market data tests passed');
