import assert from 'node:assert/strict';
import { filterAndSortCompanies } from '../js/company-logic.js';

const rows = [
  { key: 'AAA', name: 'Alpha Corp', sector: 'Tech', total: 90, cap: 100, per: 20, roe: 12, factors: { momentum: 80 } },
  { key: 'BBB', name: 'Beta Ltd', sector: 'Finance', total: 75, cap: 300, per: 10, roe: 8, factors: { momentum: 60 } },
  { key: 'CCC', name: 'Gamma Inc', sector: 'Tech', total: 60, cap: null, per: null, roe: null, factors: { momentum: null } },
  { key: 'DDD', name: 'Delta PLC', sector: 'Tech', total: 85, cap: 200, per: 15, roe: 20, factors: { momentum: 90 } },
];

assert.deepEqual(filterAndSortCompanies(rows).map(x => x.key), ['AAA', 'DDD', 'BBB', 'CCC']);
assert.deepEqual(filterAndSortCompanies(rows, { query: 'beta' }).map(x => x.key), ['BBB']);
assert.deepEqual(filterAndSortCompanies(rows, { query: 'ccc' }).map(x => x.key), ['CCC']);
assert.deepEqual(filterAndSortCompanies(rows, { sector: 'Tech', minScore: 80 }).map(x => x.key), ['AAA', 'DDD']);
assert.deepEqual(filterAndSortCompanies(rows, { sort: 'cap' }).map(x => x.key), ['BBB', 'DDD', 'AAA', 'CCC']);
assert.deepEqual(filterAndSortCompanies(rows, { sort: 'per' }).map(x => x.key), ['BBB', 'DDD', 'AAA', 'CCC']);
assert.deepEqual(filterAndSortCompanies(rows, { sort: 'roe' }).map(x => x.key), ['DDD', 'AAA', 'BBB', 'CCC']);
assert.deepEqual(filterAndSortCompanies(rows, { sort: 'momentum' }).map(x => x.key), ['DDD', 'AAA', 'BBB', 'CCC']);
assert.deepEqual(filterAndSortCompanies([], { query: 'x' }), []);
console.log('company discovery logic tests passed');
