import assert from 'node:assert/strict';
import { auditMonthlyCoverage } from '../js/monthly-data-audit.js';

const report = auditMonthlyCoverage({
  dates: ['2007-01', '2007-02', '2009-04', '2009-05'],
  prices: { AAA: [100, 110, 121, 0], BBB: [100, null, 120, 130] }
});
assert.equal(report.frequency, 'monthly');
assert.equal(report.observedMonthCount, 4);
assert.deepEqual(report.calendarGaps, [{
  after: '2007-02', before: '2009-04', missingCount: 25,
  missingMonths: Array.from({ length: 25 }, (_, i) => {
    const n = 2007 * 12 + 2 + i;
    return `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`;
  })
}]);
assert.deepEqual(report.tickerCoverage.AAA, { observedMonths: 3, missingCount: 1, missingMonths: ['2009-05'] });
assert.deepEqual(report.tickerCoverage.BBB, { observedMonths: 3, missingCount: 1, missingMonths: ['2007-02'] });
assert.throws(() => auditMonthlyCoverage({ dates: ['2024-02', '2024-02'] }), /중복되거나 정렬/);
assert.throws(() => auditMonthlyCoverage({ dates: ['2024-13'] }), /YYYY-MM/);
assert.throws(() => auditMonthlyCoverage({ dates: ['2024-01'], prices: { AAA: 'bad' } }), /배열/);
console.log('monthly data coverage audit tests passed');
