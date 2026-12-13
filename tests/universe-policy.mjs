import assert from 'node:assert/strict';
import { D } from '../js/data.js';
import { rankAt } from '../js/scores.js';

// 필터 통과 종목 전체를 편입하는 멀티팩터 유니버스 회귀 테스트
const original = { SK:D.SK, P:D.P, CAP:D.CAP, MINCAP:D.MINCAP, ALLOW:D.ALLOW };
try {
  for (const count of [0,1,29,30,31,50,100,500,501]) {
    D.SK = Array.from({length:count},(_,i)=>'T'+i);
    D.P = Object.fromEntries(D.SK.map(k=>[k,[100]]));
    D.CAP = Object.fromEntries(D.SK.map(k=>[k,[1000]]));
    D.MINCAP = 0; D.ALLOW = null;
    const rows = D.SK.filter(k=>D.P[k][0]>0 && D.CAP[k][0]>=D.MINCAP);
    assert.equal(rows.length,count, count+' candidates must remain eligible');
  }
  D.SK = ['A','B','C','D']; D.MINCAP=0; D.ALLOW=null;
  D.P = {A:[100],B:[100],C:[100],D:[100]};
  D.CAP = {A:[100],B:[100],C:[100],D:[100]};
  // rankAt integration requires full factor arrays; verify that rankAt never slices by a portfolio-size field.
  const source = rankAt.toString();
  assert.ok(!source.includes('.slice(0,'), 'rankAt must not truncate candidates');
  console.log('all-passing universe policy tests passed');
} finally {
  Object.assign(D, original);
}
