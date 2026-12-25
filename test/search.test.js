const test=require('node:test');
const assert=require('node:assert/strict');
const {rankPrograms}=require('../dist/search');
const {programs}=require('../dist/catalog');
const {assess,defaults}=require('../dist/match');
const examples=require('../fixtures/queries');
const rows=programs.map(p=>({p,...assess(p,defaults,new Date('2026-12-24T18:00Z'))}));
test('all named programs are first for their own lookup',()=>{
  for(const c of examples.filter(c=>c.kind==='name'))assert.equal(rankPrograms(rows,c.query)[0].p.id,c.id);
});
test('search uses checklists and ranks prototype materials',()=>{
 const hits=rankPrograms(rows,'I need materials to build my first prototype');
 assert.ok(hits.slice(0,3).some(r=>r.p.id==='colab'&&r.shared.includes('materials')));
});
test('missing requirements cannot be repaired by a text match',()=>{
 assert.equal(rankPrograms(rows,'VentureWell')[0].fit,'Missing criteria');
 assert.deepEqual(rankPrograms(rows,'VentureWell',true),[]);
 assert.ok(rankPrograms(rows,'',true).every(r=>r.rank<4));
});
test('unknown text and blank search behave separately',()=>{
 assert.deepEqual(rankPrograms(rows,'zxqvv'),[]);
 assert.equal(rankPrograms(rows,'   ').length,programs.length);
 assert.equal(rankPrograms(rows,'')[0].p.id,'showcase');
});
test('only normalized alphanumerics reach the match explanation',()=>{
 for(const r of rankPrograms(rows,'<img src=x> Duke'))for(const w of r.shared)assert.match(w,/^[a-z0-9]+$/);
});
test('repeated terms do not outweigh an exact title',()=>{
 assert.equal(rankPrograms(rows,'hult hult hult')[0].p.id,'hult');
 assert.equal(rankPrograms(rows,'Medici Project')[0].p.id,'medici');
});
