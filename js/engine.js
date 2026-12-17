// 지표 계산과 백테스트 엔진. 모든 함수는 시점 t까지의 데이터만 사용한다.
import { D } from './data.js';

export const sma = (k, t, n) => {
  if (t < n - 1) return NaN;
  let s = 0;
  for (let i = t - n + 1; i <= t; i++) s += D.P[k][i];
  return s / n; // 중간에 NaN이 있으면 NaN
};
export const mom = (k, t, n) => (t < n ? NaN : D.P[k][t] / D.P[k][t - n] - 1);
export const rsi = (k, t, n) => {
  if (t < n) return NaN;
  let g = 0, l = 0;
  for (let i = t - n + 1; i <= t; i++) { const r = D.R[k][i]; if (!isFinite(r)) return NaN; r > 0 ? g += r : l -= r; }
  return l === 0 ? 100 : 100 - 100 / (1 + g / l);
};
export const vol = (k, t, n) => {
  if (t < n) return NaN;
  const a = [];
  for (let i = t - n + 1; i <= t; i++) a.push(D.R[k][i]);
  const m = a.reduce((x, y) => x + y, 0) / n;
  return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (n - 1)) * Math.sqrt(12);
};
export const score13612 = (k, t) => 12 * mom(k, t, 1) + 4 * mom(k, t, 3) + 2 * mom(k, t, 6) + mom(k, t, 12);
export const best = (ks, f, t) => ks.reduce((a, k) => (f(k, t) > f(a, t) ? k : a), ks[0]);

// 그 시점 시가총액이 최소 기준 미만인 종목은 제외(지금 살아남은 큰 회사의 과거 초소형 시절을 사는 미래 정보 편향 방지)
export const bigEnough = (k, t) => { const c = D.CAP[k]?.[t]; return !(D.MINCAP > 0) || (Number.isFinite(c) && c >= D.MINCAP); };
// 점수 상위 n개 동일 비중
export const topN = (f, t, n) => {
  const a = D.SK.filter(k => (!D.ALLOW || D.ALLOW.has(k)) && bigEnough(k, t)).map(k => [k, f(k, t)]).filter(x => isFinite(x[1]) && D.P[x[0]][t] > 0)
    .sort((p, q) => q[1] - p[1]).slice(0, n);
  const w = {}; a.forEach(x => (w[x[0]] = 1 / a.length));
  return w;
};
// 점수 순위(0이 최고). 점수가 없는 종목은 제외
export const rankOf = (f, t) => {
  const a = D.SK.filter(k => (!D.ALLOW || D.ALLOW.has(k)) && bigEnough(k, t)).map(k => [k, f(k, t)]).filter(x => isFinite(x[1])).sort((p, q) => q[1] - p[1]);
  const r = {}; a.forEach((x, i) => (r[x[0]] = i));
  return r;
};

function assertContinuousMonthlyRange(start, end) {
  for (let t = start; t < end; t++) {
    const previous = D.dates?.[t];
    const current = D.dates?.[t + 1];
    const valid = date => Array.isArray(date) && Number.isInteger(date[0]) && Number.isInteger(date[1]) && date[1] >= 1 && date[1] <= 12;
    if (!valid(previous) || !valid(current)) {
      throw new RangeError(`Historical backtest requires valid calendar-month dates at indexes ${t} and ${t + 1}`);
    }
    const monthDelta = (current[0] - previous[0]) * 12 + current[1] - previous[1];
    if (monthDelta !== 1) {
      const label = date => `${date[0]}-${String(date[1]).padStart(2, '0')}`;
      throw new RangeError(`Historical backtest cannot cross a calendar-month gap: ${label(previous)} → ${label(current)} (expected one month)`);
    }
  }
}

// wf(t) → {자산: 비중}. s~e 구간을 월 단위로 돌린다. reb: 리밸런싱 주기(개월)
// fee: 숫자면 거래금액 대비 비율, {per, size, slip}이면 거래 1건당 고정 금액(per) ÷ 그때 계좌 평가액(size × 누적 배수) + 체결 손실 비율(slip)
export function run(wf, s, e, reb, fee, log = null) {
  assertContinuousMonthlyRange(s, e);
  let w = {}, v = 1;
  const eq = [1];
  for (let t = s; t < e; t++) {
    let c = 0;
    if ((t - s) % reb === 0) {
      const nw = wf(t) || {};
      let to = 0;
      let trades = 0;
      for (const k of new Set([...Object.keys(w), ...Object.keys(nw)])) { const d = Math.abs((nw[k] || 0) - (w[k] || 0)); to += d; if (d > .001) trades++; }
      c = typeof fee === 'number' ? to * fee : Math.min(.5, trades * fee.per / (fee.size * v)) + to * (fee.slip || 0);
      if (log) log.push([t, { ...nw }]);
      w = { ...nw };
    }
    let r = 0;
    const nextIndex = t + 1;
    const nextDate = D.dates?.[nextIndex];
    for (const k in w) {
      if (w[k] === 0) continue;
      const series = D.R?.[k];
      const assetReturn = series?.[nextIndex];
      if (!Number.isFinite(assetReturn) || assetReturn < -1) {
        const month = Array.isArray(nextDate) ? `${nextDate[0]}-${String(nextDate[1]).padStart(2, '0')}` : `index ${nextIndex}`;
        throw new RangeError(`Historical backtest cannot calculate ${k} at ${month}: monthly return is missing or invalid`);
      }
      r += w[k] * assetReturn;
    }
    v *= (1 + r) * (1 - c);
    eq.push(v);
    if (r > -1) for (const k in w) {
      if (w[k] === 0) continue;
      w[k] = w[k] * (1 + D.R[k][nextIndex]) / (1 + r);
    }
  }
  return { eq, last: w };
}

export function stats(eq, s) {
  const n = eq.length - 1, rs = [];
  for (let i = 1; i <= n; i++) rs.push(eq[i] / eq[i - 1] - 1);
  const mu = rs.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(rs.reduce((a, b) => a + (b - mu) ** 2, 0) / Math.max(1, n - 1)) * Math.sqrt(12);
  const riskFreeConfig = D.meta?.risk_free_return;
  const riskFreeTicker = riskFreeConfig?.ticker;
  const riskFreeDeclared = riskFreeConfig?.status === 'available' && riskFreeConfig?.frequency === 'monthly' && typeof riskFreeConfig?.source === 'string' && riskFreeConfig.source.trim().length > 0 && typeof riskFreeTicker === 'string' && riskFreeTicker.length > 0;
  const cashReturns = riskFreeDeclared ? D.R?.[riskFreeTicker] : null;
  const missingRiskFreeMonths = [];
  let rfSum = 0;
  for (let i = 1; i <= n; i++) {
    const value = cashReturns?.[s + i];
    if (!Number.isFinite(value) || value < -1) missingRiskFreeMonths.push(s + i);
    else rfSum += value;
  }
  const riskFreeAvailable = riskFreeDeclared && missingRiskFreeMonths.length === 0;
  const rf = riskFreeAvailable ? rfSum / n : null;
  const riskFreeReason = !riskFreeDeclared ? 'No documented monthly risk-free return series is configured for this market.' : (riskFreeAvailable ? null : 'The configured monthly risk-free return series has missing or invalid observations.');
  let pk = 1, dd = 0;
  for (const v of eq) { pk = Math.max(pk, v); dd = Math.min(dd, v / pk - 1); }
  const yr = {};
  for (let i = 1; i <= n; i++) { const y = D.dates[s + i][0]; yr[y] = (yr[y] || 1) * (1 + rs[i - 1]); }
  const ye = Object.entries(yr).map(([y, x]) => [+y, x - 1]);
  const bestE = ye.reduce((a, b) => (b[1] > a[1] ? b : a)), worstE = ye.reduce((a, b) => (b[1] < a[1] ? b : a));
  return { cagr: eq[n] ** (12 / n) - 1, vol: sd, rf, riskFreeAvailable, riskFreeSource: riskFreeDeclared ? riskFreeConfig.source : null, riskFreeReason, missingRiskFreeMonths, sharpe: riskFreeAvailable ? (sd ? (mu - rf) * 12 / sd : 0) : null, mdd: dd, fin: eq[n],
    bestY: bestE[1], bestYr: bestE[0], worstY: worstE[1], worstYr: worstE[0] };
}

// 모든 필터 통과 후보를 포트폴리오 크기 제한 없이 비중화한다.
export function weightsForAll(rows, mode = 'eq') {
  const eligible = (Array.isArray(rows) ? rows : []).filter(r => Array.isArray(r) && r.length >= 2 && typeof r[0] === 'string' && Number.isFinite(r[1]));
  if (!eligible.length) return {};
  if (mode === 'score') {
    const total = eligible.reduce((sum, row) => sum + Math.max(0, row[1]), 0);
    if (total > 0) return Object.fromEntries(eligible.map(([ticker, score]) => [ticker, Math.max(0, score) / total]).filter(([, weight]) => weight > 0));
  }
  const weight = 1 / eligible.length;
  return Object.fromEntries(eligible.map(([ticker]) => [ticker, weight]));
}
