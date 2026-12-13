import assert from 'node:assert/strict';
import { weightsForAll } from '../js/engine.js';
for (const count of [0,1,29,30,31,50,100,500,501]) {
 const rows=Array.from({length:count},(_,i)=>['T'+i,i+1]); const w=weightsForAll(rows);
 assert.equal(Object.keys(w).length,count); if(count) assert.ok(Math.abs(Object.values(w).reduce((a,b)=>a+b,0)-1)<1e-10);
}
assert.deepEqual(weightsForAll([]),{});
assert.deepEqual(weightsForAll([['A',1],['B',3]],'score'),{A:.25,B:.75});
assert.deepEqual(weightsForAll([['A',-1],['B',0]],'score'),{A:.5,B:.5});
console.log('all-passing universe policy tests passed');
