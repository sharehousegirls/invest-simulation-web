import assert from 'node:assert/strict';
import { csvCell, currentSimulationCsv } from '../js/current-simulation-export.js';
assert.equal(csvCell('a,b'), '"a,b"');
assert.equal(csvCell('a"b'), '"a""b"');
assert.equal(csvCell('a\nb'), '"a\nb"');
assert.equal(csvCell(null), '');
const csv = currentSimulationCsv([
  { month: '2026-12', value: 1000, return: null, cash: 100, fees: 0 },
  { month: '2027-01', value: 1010, return: 0.01, cash: 90, fees: 2, cashReturn: { status: 'assumed', monthlyRate: 0 }, dataContext: { market: 'us', source: 'Yahoo Finance', dataUpdated: '2026-12-11', priceMonth: '2027-01' } }
]);
assert.ok(csv.startsWith('\uFEFF'));
assert.ok(csv.includes('\r\n'));
assert.match(csv, /"2027-01","1010","0\.01","90","2","assumed","0","Yahoo Finance","2026-12-11","2027-01"/);
assert.throws(() => currentSimulationCsv([{ month: '2027-01', value: NaN, cash: 0 }]), /invalid/);
assert.throws(() => currentSimulationCsv({}), /array/);
assert.throws(() => currentSimulationCsv([{ month: '2027-01', value: 1, cash: 0, dataContext: { market: 'us', source: 'Yahoo Finance', dataUpdated: null, priceMonth: '2026-12' } }]), /price source context/);
console.log('current simulation CSV tests passed');
