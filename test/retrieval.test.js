const test=require('node:test');
const assert=require('node:assert/strict');
const {report,search,expanded}=require('../evaluate');
const {evaluateSearch}=require('../dist/retrieval');
const cases=require('../dist/queries');
const {programs}=require('../dist/catalog');
test('both published reports reproduce exactly',()=>{
 assert.deepEqual(report,require('../docs/results.json'));
 assert.deepEqual(evaluateSearch(expanded,cases),require('../docs/expanded.json'));
});
test('one name and two intent targets per program, unique queries',()=>{
 assert.equal(new Set(cases.map(c=>c.query)).size,36);
 for(const {id} of programs)assert.deepEqual(cases.filter(c=>c.id===id).map(c=>c.kind),['name','intent','intent']);
});
test('empty and unknown searches do not generate arbitrary results',()=>{
 for(const fn of [search,expanded])for(const method of ['weighted','overlap','phrase']){
  assert.deepEqual(fn('   ',method),[]);assert.deepEqual(fn('zxqvzz',method),[]);
 }
});
test('cosine scores are normalized and lexical overlap counts distinct terms',()=>{
 for(const c of cases)for(const r of expanded(c.query,'weighted'))assert.ok(r.score>0&&r.score<=1.0000001);
 assert.deepEqual(search('Duke Duke','overlap'),search('duke','overlap'));
});
test('known misses remain visible in the diagnostic',()=>{
 assert.equal(report.rows.find(r=>r.query.startsWith('I need materials')).ranks[1],0);
 assert.equal(expanded('I need materials to build my first prototype','overlap')[1].id,'colab');
});
test('rank metrics count absent targets as zero',()=>{
 const stub=q=>q==='a'?[{id:'no'},{id:'target'}]:[];
 const m=evaluateSearch(stub,[{id:'target',query:'a',kind:'name'},{id:'target',query:'b',kind:'intent'}]);
 assert.equal(m.all[0].mrr,0.25);assert.equal(m.all[0].top3,1);assert.equal(m.all[0].first,0);
});
