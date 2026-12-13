// Saved-filter storage, isolation, naming, and failure regression tests.
import assert from 'node:assert/strict';
import { readSavedFilters, saveNamedFilter, deleteNamedFilter, getNamedFilter, nextSavedFilterName } from '../js/filter-storage.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

const storage = memoryStorage();
assert.deepEqual(readSavedFilters(storage), {});
assert.equal(nextSavedFilterName({}), '내 필터 1');
assert.equal(nextSavedFilterName({ '내 필터 1': {}, '내 필터 3': {} }), '내 필터 2');
assert.equal(saveNamedFilter('저PER 우량주', { per: '0', quality: '2', sector: 'KOSPI' }, storage).ok, true);
assert.equal(saveNamedFilter('고ROE', { roe: '3' }, storage).ok, true);
assert.deepEqual(getNamedFilter('저PER 우량주', storage), { per: '0', quality: '2', sector: 'KOSPI' });
assert.deepEqual(Object.keys(readSavedFilters(storage)).sort(), ['고ROE', '저PER 우량주'].sort());

// Returned values are detached copies; editing them must not mutate stored state.
const detached = getNamedFilter('저PER 우량주', storage);
detached.per = '99';
assert.equal(getNamedFilter('저PER 우량주', storage).per, '0');

// Explicitly saving an existing name updates only that entry.
assert.equal(saveNamedFilter('저PER 우량주', { per: '5' }, storage).ok, true);
assert.deepEqual(getNamedFilter('저PER 우량주', storage), { per: '5' });
assert.deepEqual(getNamedFilter('고ROE', storage), { roe: '3' });

// Reserved object-property names are rejected instead of altering object prototypes.
for (const name of ['__proto__', 'prototype', 'constructor']) {
  assert.equal(saveNamedFilter(name, { x: '1' }, storage).reason, 'invalid-name');
}
assert.equal(getNamedFilter('__proto__', storage), null);

const selectedName = '저PER 우량주';
assert.ok(getNamedFilter(selectedName, storage));
assert.equal(deleteNamedFilter(selectedName, storage).ok, true);
assert.equal(getNamedFilter(selectedName, storage), null);
assert.deepEqual(getNamedFilter('고ROE', storage), { roe: '3' });

assert.equal(deleteNamedFilter('', storage).ok, false);
assert.equal(deleteNamedFilter('없는 필터', storage).ok, false);
assert.equal(saveNamedFilter('  ', {}, storage).reason, 'empty-name');
assert.deepEqual(readSavedFilters(memoryStorage({ 'qlab-filters': '{bad json' })), {});
assert.deepEqual(readSavedFilters(memoryStorage({ 'qlab-filters': '[]' })), {});

const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('quota'); } };
assert.equal(saveNamedFilter('실패', { per: '0' }, blocked).reason, 'storage-unavailable');
assert.equal(deleteNamedFilter('실패', blocked).ok, false);
const writeBlocked = { getItem() { return JSON.stringify({ 유지: { roe: '2' } }); }, setItem() { throw new Error('quota'); } };
assert.equal(deleteNamedFilter('유지', writeBlocked).reason, 'storage-unavailable');
console.log('saved filter storage tests passed');
