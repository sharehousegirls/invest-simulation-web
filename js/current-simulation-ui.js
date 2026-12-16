import { createCurrentSimulation, advanceCurrentSimulation, serializeCurrentSimulation, parseCurrentSimulation } from './current-simulation.js';
import { currentSimulationCsv } from './current-simulation-export.js';
import { saveCurrentSimulation, loadCurrentSimulation } from './current-simulation-storage.js';
import { loadCurrentSimulationHandoff } from './current-simulation-handoff.js';
import { D, loadData } from './data.js';
import { latestMarketMonth, resolveMonthlyMarketPrices } from './current-simulation-market-data.js';

const $ = id => document.getElementById(id);
let state = null;
let marketDataMarket = null;
const money = n => new Intl.NumberFormat('ko-KR',{maximumFractionDigits:0}).format(n);
const json = id => { try { return JSON.parse($(id).value); } catch { throw new Error($(id).labels?.[0]?.textContent + ' JSON 형식을 확인해 주세요.'); } };
const manualContext = month => ({ market: $('market').value, source: '수동 입력 (출처 미검증)', dataUpdated: null, priceMonth: month });
const nextCalendarMonth = month => {
  const [year, monthNumber] = month.split('-').map(Number);
  return monthNumber === 12 ? String(year + 1).padStart(4, '0') + '-01' :
    String(year).padStart(4, '0') + '-' + String(monthNumber + 1).padStart(2, '0');
};
function persist() {
  try { if (state) saveCurrentSimulation(window.localStorage, state); }
  catch { $('message').textContent += ' (브라우저 자동 저장은 실패했습니다. JSON 스냅샷을 별도로 저장해 주세요.)'; }
}
function render() {
  const context = state?.history?.at(-1)?.dataContext || state?.dataContext;
  $('status').textContent = state ? state.currentMonth + ' 기준 · ' + (state.status === 'active' ? '진행 중' : state.status) +
    (context ? ' · ' + context.market.toUpperCase() + ' · ' + context.source + ' · 가격 기준 ' + context.priceMonth +
      (context.dataUpdated ? ' · 갱신 ' + context.dataUpdated : ' · 갱신일 미제공') : ' · 가격 출처 미기록') :
    '아직 실행을 시작하지 않았습니다.';
  $('value').textContent = state ? money(state.currentValue) : '—';
  $('cash').textContent = state ? money(state.cash) : '—';
  $('return').textContent = state && state.history.length > 1 ? ((state.currentValue/state.initialCapital-1)*100).toFixed(2)+'%' : '—';
  const body = $('history'); body.replaceChildren();
  if (state) for (const row of state.history) {
    const tr = document.createElement('tr');
    const source = row.dataContext ? row.dataContext.source + (row.dataContext.dataUpdated ? ' · ' + row.dataContext.dataUpdated : ' · 갱신일 미제공') : '수동 입력/출처 미기록';
    const cashReturn = row.cashReturn?.status === 'assumed' ? '가정 ' + (row.cashReturn.monthlyRate*100).toFixed(2) + '%' : row.cashReturn?.status === 'not_applicable' ? '현금 없음' : '기록 없음';
    for (const value of [row.month, money(row.value), row.return == null ? '—' : (row.return*100).toFixed(2)+'%', money(row.cash), cashReturn, money(row.fees || 0), source]) {
      const td = document.createElement('td'); td.textContent = value; tr.append(td);
    }
    body.append(tr);
  }
  $('advance').disabled = !state; $('export').disabled = !state; $('csv').disabled = !state; $('market').disabled = !!state;
}
function download(name, content, type) {
  const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
  a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url);
}
async function ensureMarketData() {
  const market = $('market').value;
  if (marketDataMarket !== market || D.market !== market || D.source !== 'real') {
    $('market-data-status').textContent = market.toUpperCase() + ' 실제 월간 가격 데이터를 불러오는 중…';
    const ok = await loadData(market);
    if (!ok || D.source !== 'real') {
      marketDataMarket = null;
      throw new Error(market.toUpperCase() + ' 실제 가격 데이터를 불러오지 못했습니다. 샘플 데이터는 가상 시뮬레이션에 사용하지 않습니다.');
    }
    marketDataMarket = market;
  }
  $('market-data-status').textContent = D.market.toUpperCase() + ' · ' + D.meta.price_source +
    ' · 갱신 ' + (D.updated || '미제공') + ' · 최신 가격 월 ' + latestMarketMonth(D) + ' · 재배포 허가 ' + (D.meta.price_redistribution_allowed === true ? '확인됨' : '미확인');
  return D;
}
$('fill-initial-prices').addEventListener('click', async () => {
  try {
    const weights = json('weights');
    const tickers = Object.entries(weights).filter(([, weight]) => weight > 0).map(([ticker]) => ticker);
    const data = await ensureMarketData();
    const result = resolveMonthlyMarketPrices(data, { market: $('market').value, month: $('startMonth').value, tickers });
    $('initialPrices').value = JSON.stringify(result.prices, null, 2);
    window.currentSimulationDataContext = result.dataContext;
    $('message').textContent = '실제 월간 가격을 시작 가격에 반영했습니다. ' + result.dataContext.source +
      ' · 기준 ' + result.dataContext.priceMonth + ' · 갱신 ' + (result.dataContext.dataUpdated || '미제공');
  } catch (error) {
    window.currentSimulationDataContext = null;
    $('message').textContent = '시작 가격 조회 실패: ' + error.message + (error.tickers ? ' · 누락: ' + error.tickers.join(', ') : '');
  }
});
$('fill-next-prices').addEventListener('click', async () => {
  try {
    if (!state) throw new Error('먼저 가상 시뮬레이션을 시작해 주세요.');
    const data = await ensureMarketData();
    if ($('nextMonth').value !== nextCalendarMonth(state.currentMonth)) throw new Error('다음 달은 ' + nextCalendarMonth(state.currentMonth) + '이어야 합니다.');
    const stateMarket = state.dataContext?.market || state.history.at(-1)?.dataContext?.market;
    if (stateMarket && stateMarket !== $('market').value) throw new Error('시뮬레이션 시작 시장과 다른 시장의 가격은 사용할 수 없습니다.');
    const tickers = Object.keys(state.positions);
    const result = resolveMonthlyMarketPrices(data, { market: $('market').value, month: $('nextMonth').value, tickers });
    $('nextPrices').value = JSON.stringify(result.prices, null, 2);
    window.nextSimulationDataContext = result.dataContext;
    $('message').textContent = '실제 월간 가격을 다음 달 입력에 반영했습니다. ' + result.dataContext.source +
      ' · 기준 ' + result.dataContext.priceMonth + ' · 갱신 ' + (result.dataContext.dataUpdated || '미제공');
  } catch (error) {
    window.nextSimulationDataContext = null;
    $('message').textContent = '다음 월 가격 조회 실패: ' + error.message + (error.tickers ? ' · 누락: ' + error.tickers.join(', ') : '');
  }
});
$('load-strategy-handoff').addEventListener('click', () => {
  try {
    const handoff = loadCurrentSimulationHandoff(window.localStorage);
    if (!handoff) throw new Error('전달된 백테스트 전략이 없습니다. 과거 백테스트에서 먼저 전략을 전달해 주세요.');
    $('name').value = handoff.strategyName;
    $('market').value = handoff.market;
    marketDataMarket = null;
    $('startMonth').value = handoff.priceMonth;
    $('weights').value = JSON.stringify(handoff.targetWeights, null, 2);
    $('initialPrices').value = JSON.stringify(handoff.prices, null, 2);
    window.currentSimulationDataContext = {
      market: handoff.market, source: handoff.dataSource,
      dataUpdated: handoff.dataUpdated, priceMonth: handoff.priceMonth
    };
    window.nextSimulationDataContext = null;
    $('message').textContent = '백테스트 전략을 불러왔습니다. 기준 월 ' + handoff.priceMonth +
      ' · ' + handoff.market.toUpperCase() + ' · ' + handoff.dataSource +
      (handoff.dataUpdated ? ' · 데이터 갱신일 ' + handoff.dataUpdated : ' · 갱신일 미제공') +
      '. 가격은 해당 월말 기준이며 다음 달부터 실제 데이터 조회 또는 수동 입력으로 진행합니다.';
  } catch (error) { $('message').textContent = '전략 불러오기 실패: ' + error.message; }
});
$('market').addEventListener('change', () => {
  marketDataMarket = null;
  window.currentSimulationDataContext = null;
  window.nextSimulationDataContext = null;
  $('market-data-status').textContent = '실제 월간 가격 데이터를 아직 불러오지 않았습니다.';
});
for (const id of ['startMonth', 'weights', 'initialPrices']) {
  $(id).addEventListener('input', () => { window.currentSimulationDataContext = null; });
}
for (const id of ['nextMonth', 'nextPrices']) {
  $(id).addEventListener('input', () => { window.nextSimulationDataContext = null; });
}
$('start').addEventListener('click', () => {
  try {
    const startMonth = $('startMonth').value;
    const context = window.currentSimulationDataContext &&
      window.currentSimulationDataContext.market === $('market').value &&
      window.currentSimulationDataContext.priceMonth === startMonth
      ? window.currentSimulationDataContext : manualContext(startMonth);
    state=createCurrentSimulation({id:'paper-'+Date.now(),name:$('name').value || '내 가상 전략',startMonth,initialCapital:Number($('capital').value),feeRate:Number($('fee').value)/100,targetWeights:json('weights'),initialPrices:json('initialPrices'),dataContext:context});
    window.currentSimulationDataContext = null;
    window.nextSimulationDataContext = null;
    $('message').textContent='가상 포트폴리오를 시작했습니다. 실제 거래는 발생하지 않으며 가격 출처 상태를 원장에 보존합니다.'; persist(); render();
  } catch(e) { $('message').textContent=e.message; }
});
$('advance').addEventListener('click', () => {
  try {
    const month = $('nextMonth').value;
    const context = window.nextSimulationDataContext &&
      window.nextSimulationDataContext.market === $('market').value &&
      window.nextSimulationDataContext.priceMonth === month
      ? window.nextSimulationDataContext : manualContext(month);
    const cashRateText = $('cashRate').value.trim();
    const cashRate = cashRateText === '' ? null : Number(cashRateText) / 100;
    state=advanceCurrentSimulation(state,{month,prices:json('nextPrices'),cashRate,dataContext:context});
    window.nextSimulationDataContext = null;
    $('message').textContent='다음 월의 가격과 출처 상태를 원장에 반영했습니다.'; persist(); render();
  } catch(e) { $('message').textContent=e.message + (e.tickers ? ' · 누락: '+e.tickers.join(', ') : ''); }
});
$('export').addEventListener('click',()=>{ if(state) download('current-simulation-'+state.id+'.json',serializeCurrentSimulation(state),'application/json'); });
$('csv').addEventListener('click',()=>{ try { if(state) download('current-simulation-'+state.id+'.csv',currentSimulationCsv(state.history),'text/csv;charset=utf-8'); } catch(e) { $('message').textContent='CSV 내보내기 실패: '+e.message; } });
$('restore').addEventListener('click',()=>{try{state=parseCurrentSimulation($('snapshot').value);if(state.dataContext?.market || state.history.at(-1)?.dataContext?.market)$('market').value=state.dataContext?.market || state.history.at(-1).dataContext.market;marketDataMarket=null;$('message').textContent='스냅샷을 복원했습니다.';persist();render();}catch(e){$('message').textContent='복원 실패: '+e.message;}});
try {
  state = loadCurrentSimulation(window.localStorage);
  if (state) { if(state.dataContext?.market)$('market').value=state.dataContext.market; $('message').textContent = '이 브라우저에 저장된 마지막 시뮬레이션을 복원했습니다.'; }
} catch {
  $('message').textContent = '자동 저장 데이터를 읽지 못했습니다. JSON 스냅샷으로 복원할 수 있습니다.';
}
render();
