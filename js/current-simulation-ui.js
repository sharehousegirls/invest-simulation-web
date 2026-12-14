import { createCurrentSimulation, advanceCurrentSimulation, serializeCurrentSimulation, parseCurrentSimulation } from './js/current-simulation.js';

const $ = id => document.getElementById(id);
let state = null;
const money = n => new Intl.NumberFormat('ko-KR',{maximumFractionDigits:0}).format(n);
const json = id => { try { return JSON.parse($(id).value); } catch { throw new Error($(id).labels?.[0]?.textContent + ' JSON 형식을 확인해 주세요.'); } };
function render() {
  $('status').textContent = state ? `${state.currentMonth} 기준 · ${state.status === 'active' ? '진행 중' : state.status}` : '아직 실행을 시작하지 않았습니다.';
  $('value').textContent = state ? money(state.currentValue) : '—';
  $('cash').textContent = state ? money(state.cash) : '—';
  $('return').textContent = state && state.history.length > 1 ? ((state.currentValue/state.initialCapital-1)*100).toFixed(2)+'%' : '—';
  $('history').innerHTML = state ? state.history.map(row => `<tr><td>${row.month}</td><td>${money(row.value)}</td><td>${row.return == null ? '—' : (row.return*100).toFixed(2)+'%'}</td><td>${money(row.cash)}</td><td>${money(row.fees || 0)}</td></tr>`).join('') : '';
  $('advance').disabled = !state;
  $('export').disabled = !state;
  $('csv').disabled = !state;
}
function download(name, content, type) {
  const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
  a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url);
}
$('start').addEventListener('click', () => {
  try {
    state=createCurrentSimulation({id:'paper-'+Date.now(),name:$('name').value || '내 가상 전략',startMonth:$('startMonth').value,initialCapital:Number($('capital').value),feeRate:Number($('fee').value)/100,targetWeights:json('weights'),initialPrices:json('initialPrices')});
    $('message').textContent='가상 포트폴리오를 시작했습니다. 실제 거래는 발생하지 않습니다.'; render();
  } catch(e) { $('message').textContent=e.message; }
});
$('advance').addEventListener('click', () => {
  try {
    state=advanceCurrentSimulation(state,{month:$('nextMonth').value,prices:json('nextPrices'),cashRate:Number($('cashRate').value)/100});
    $('message').textContent='다음 월의 가격을 반영했습니다.'; render();
  } catch(e) { $('message').textContent=e.message + (e.tickers ? ' · 누락: '+e.tickers.join(', ') : ''); }
});
$('export').addEventListener('click',()=>{ if(state) download('current-simulation-'+state.id+'.json',serializeCurrentSimulation(state),'application/json'); });
$('csv').addEventListener('click',()=>{ if(state){const rows=[['month','value','return','cash','fees'],...state.history.map(x=>[x.month,x.value,x.return ?? '',x.cash,x.fees || 0])];download('current-simulation-'+state.id+'.csv',rows.map(r=>r.join(',')).join('\n'),'text/csv;charset=utf-8');} });
$('restore').addEventListener('click',()=>{try{state=parseCurrentSimulation($('snapshot').value);$('message').textContent='스냅샷을 복원했습니다.';render();}catch(e){$('message').textContent='복원 실패: '+e.message;}});
render();
