import { createCurrentSimulation, advanceCurrentSimulation, serializeCurrentSimulation, parseCurrentSimulation } from './current-simulation.js';
import { currentSimulationCsv } from './current-simulation-export.js';
import { saveCurrentSimulation, loadCurrentSimulation } from './current-simulation-storage.js';
import { loadCurrentSimulationHandoff } from './current-simulation-handoff.js';
const $ = id => document.getElementById(id);
let state = null;
const money = n => new Intl.NumberFormat('ko-KR',{maximumFractionDigits:0}).format(n);
const json = id => { try { return JSON.parse($(id).value); } catch { throw new Error($(id).labels?.[0]?.textContent + ' JSON 형식을 확인해 주세요.'); } };
function persist() {
  try { if (state) saveCurrentSimulation(window.localStorage, state); }
  catch { $('message').textContent += ' (브라우저 자동 저장은 실패했습니다. JSON 스냅샷을 별도로 저장해 주세요.)'; }
}
function render() {
  $('status').textContent = state ? state.currentMonth + ' 기준 · ' + (state.status === 'active' ? '진행 중' : state.status) + (state.dataContext ? ' · ' + state.dataContext.market.toUpperCase() + ' · ' + state.dataContext.source + ' · 가격 기준 ' + state.dataContext.priceMonth + (state.dataContext.dataUpdated ? ' · 갱신 ' + state.dataContext.dataUpdated : ' · 갱신일 미제공') : '') : '아직 실행을 시작하지 않았습니다.';
  $('value').textContent = state ? money(state.currentValue) : '—';
  $('cash').textContent = state ? money(state.cash) : '—';
  $('return').textContent = state && state.history.length > 1 ? ((state.currentValue/state.initialCapital-1)*100).toFixed(2)+'%' : '—';
  const body = $('history'); body.replaceChildren();
  if (state) for (const row of state.history) {
    const tr = document.createElement('tr');
    for (const value of [row.month, money(row.value), row.return == null ? '—' : (row.return*100).toFixed(2)+'%', money(row.cash), money(row.fees || 0)]) {
      const td = document.createElement('td'); td.textContent = value; tr.append(td);
    }
    body.append(tr);
  }
  $('advance').disabled = !state; $('export').disabled = !state; $('csv').disabled = !state;
}
function download(name, content, type) {
  const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
  a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url);
}
$('load-strategy-handoff').addEventListener('click', () => {
  try {
    const handoff = loadCurrentSimulationHandoff(window.localStorage);
    if (!handoff) throw new Error('전달된 백테스트 전략이 없습니다. 과거 백테스트에서 먼저 전략을 전달해 주세요.');
    $('name').value = handoff.strategyName;
    $('startMonth').value = handoff.priceMonth;
    $('weights').value = JSON.stringify(handoff.targetWeights, null, 2);
    $('initialPrices').value = JSON.stringify(handoff.prices, null, 2);
    window.currentSimulationDataContext = {
      market: handoff.market, source: handoff.dataSource,
      dataUpdated: handoff.dataUpdated, priceMonth: handoff.priceMonth
    };
    $('message').textContent = '백테스트 전략을 불러왔습니다. 기준 월 ' + handoff.priceMonth +
      ' · ' + handoff.market.toUpperCase() + ' · ' + handoff.dataSource +
      (handoff.dataUpdated ? ' · 데이터 갱신일 ' + handoff.dataUpdated : ' · 갱신일 미제공') +
      '. 가격은 해당 월말 기준이며 다음 달부터 수동으로 진행합니다.';
  } catch (error) { $('message').textContent = '전략 불러오기 실패: ' + error.message; }
});
\n$('start').addEventListener('click', () => {
  try {
    state=createCurrentSimulation({id:'paper-'+Date.now(),name:$('name').value || '내 가상 전략',startMonth:$('startMonth').value,initialCapital:Number($('capital').value),feeRate:Number($('fee').value)/100,targetWeights:json('weights'),initialPrices:json('initialPrices'),dataContext:window.currentSimulationDataContext || null});
    window.currentSimulationDataContext = null;
    $('message').textContent='가상 포트폴리오를 시작했습니다. 실제 거래는 발생하지 않습니다.'; persist(); render();
  } catch(e) { $('message').textContent=e.message; }
});
$('advance').addEventListener('click', () => {
  try {
    state=advanceCurrentSimulation(state,{month:$('nextMonth').value,prices:json('nextPrices'),cashRate:Number($('cashRate').value)/100});
    $('message').textContent='다음 월의 가격을 반영했습니다.'; persist(); render();
  } catch(e) { $('message').textContent=e.message + (e.tickers ? ' · 누락: '+e.tickers.join(', ') : ''); }
});
$('export').addEventListener('click',()=>{ if(state) download('current-simulation-'+state.id+'.json',serializeCurrentSimulation(state),'application/json'); });
$('csv').addEventListener('click',()=>{ try { if(state) download('current-simulation-'+state.id+'.csv',currentSimulationCsv(state.history),'text/csv;charset=utf-8'); } catch(e) { $('message').textContent='CSV 내보내기 실패: '+e.message; } });
$('restore').addEventListener('click',()=>{try{state=parseCurrentSimulation($('snapshot').value);$('message').textContent='스냅샷을 복원했습니다.';persist();render();}catch(e){$('message').textContent='복원 실패: '+e.message;}});
try {
  state = loadCurrentSimulation(window.localStorage);
  if (state) $('message').textContent = '이 브라우저에 저장된 마지막 시뮬레이션을 복원했습니다.';
} catch {
  $('message').textContent = '자동 저장 데이터를 읽지 못했습니다. JSON 스냅샷으로 복원할 수 있습니다.';
}
render();
