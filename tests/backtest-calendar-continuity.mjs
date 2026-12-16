import assert from 'node:assert/strict';
import { D, loadFromObject } from '../js/data.js';
import { run } from '../js/engine.js';

const meta = {
  updated: '2026-12-15',
  dates: ['2007-01', '2007-02', '2009-04', '2009-05'],
  assets: {},
  stocks: { AAA: { n: 'Example Corp', s: 'Technology', u: 1 } }
};
const px = { AAA: [100, 110, 121, 133.1] };
loadFromObject({ meta, px }, 'kr');

// A historical interval crossing the missing 23 calendar months must not
// compress a multi-year price change into a single monthly observation.
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 3, 1, 0),
  /calendar-month gap: 2007-02 → 2009-04/
);

// Continuous subranges on either side of the gap remain usable.
assert.doesNotThrow(() => run(() => ({ AAA: 1 }), 0, 1, 1, 0));
assert.doesNotThrow(() => run(() => ({ AAA: 1 }), 2, 3, 1, 0));

// Duplicate, reversed, or malformed month labels are rejected as well.
D.dates = [[2024, 1], [2024, 1], [2024, 2]];
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 2, 1, 0),
  /calendar-month gap/
);
D.dates = [[2024, 1], [2024, 13]];
assert.throws(
  () => run(() => ({ AAA: 1 }), 0, 1, 1, 0),
  /valid calendar-month dates/
);

console.log('historical backtest calendar continuity tests passed');
