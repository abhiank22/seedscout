'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {programs,catalogRevision}=require('../web/catalog');
const {defaults,assess}=require('../web/match');
const {planRows,cleanPlanState,planCSV}=require('../web/plan-core');
const w=require('../web/workflow-core');
const now=new Date('2026-12-26T18:00Z'),p=id=>programs.find(x=>x.id===id);
const rows=(ids,done=[],records={})=>planRows(programs,new Set(ids),defaults,new Set(done),records,assess,now);
test('new programs have source review dates and conservative profile gates',()=>{
 assert.equal(programs.length,15);
 for(const id of ['mitcep','efest','melissa'])assert.equal(p(id).reviewed,'2026-12-26');
 assert.equal(assess(p('mitcep'),defaults,now).rank,4);
 assert.equal(assess(p('mitcep'),{...defaults,team:'2 students'},now).rank,2);
 assert.equal(assess(p('efest'),{...defaults,team:'2 students'},now).rank,4);
 assert.equal(assess(p('efest'),{...defaults,team:'2 students',degree:'Undergraduate'},now).rank,2);
 assert.equal(assess(p('melissa'),defaults,now).rank,3);
 assert.equal(assess(p('melissa'),{...defaults,stage:'Traction'},now).rank,2);
});
test('plan includes only saved programs and ranks actionable deadline before blocked',()=>{
 const r=rows(['showcase','hult','awesome','interplay']);
 assert.deepEqual(r.map(x=>x.p.id),['showcase','awesome','hult','interplay']);
 assert.ok(r.every(x=>x.needsReview));assert.equal(rows([]).length,0);
});
test('checklist and source flag are manual and do not override profile exclusions',()=>{
 const r=rows(['showcase','hult'],['showcase0','showcase1','hult0','hult1','hult2'],{showcase:{stage:'Preparing',checked:'2026-12-26'},hult:{stage:'Preparing',checked:'2026-12-26'}});
 assert.equal(r[0].needsReview,false);assert.equal(r[1].needsReview,true);
 assert.equal(r[1].fit,'Missing criteria');
});
test('submitted and decided manual statuses persist but sort below active items',()=>{
 const r=rows(['showcase','awesome'],[],{showcase:{stage:'Submitted',checked:'2026-12-26'}});
 assert.equal(r[0].p.id,'awesome');assert.equal(r[1].stage,'Submitted');assert.equal(r[1].inactive,true);
});
test('unknown program state, invalid date and invalid status do not persist',()=>{
 assert.deepEqual(cleanPlanState({showcase:{stage:'Approved!',checked:'2026-02-30'},bogus:{stage:'Submitted'}},['showcase']),{showcase:{stage:'Researching',checked:null}});
});
test('CSV exports only saved programs, award units and unconfirmed dates',()=>{
 const csv=planCSV(rows(['colab','showcase']));
 assert.ok(csv.includes('"Unconfirmed"'));assert.ok(csv.includes('"total prize pool"'));assert.ok(csv.includes(p('showcase').url));assert.ok(!csv.includes(p('rice').url));
});
test('new catalog revision validates only matching workflow output',()=>{
 const input={profile:defaults,goal:'All opportunities'};
 const r=w.rehearsal(input,now);r.mode='n8n-local-model';assert.equal(r.catalogRevision,catalogRevision);
 assert.doesNotThrow(()=>w.validateResult(r,input,now));
 delete r.catalogRevision;assert.throws(()=>w.validateResult(r,input,now),/snapshot/);
});
test('generated graph executes embedded code nodes with fixture outputs, no n8n runtime',()=>{
 const graph=require('../web/SeedScout-n8n-workflow.json'),runs={};
 const exec=(name,json)=>{const n=graph.nodes.find(n=>n.name===name);const out=new Function('$input','$',n.parameters.jsCode)({first:()=>({json})},name=>({first:()=>({json:runs[name]})}))[0].json;runs[name]=out;return out};
 const input={profile:defaults,goal:'All opportunities'};
 const begin=exec('Validate profile and catalog',{body:input});assert.equal(begin.state.catalogRevision,catalogRevision);
 const fixture=content=>({model:w.modelTag,message:{content:JSON.stringify(content)}});
 const chosen=begin.state.candidates[0].id;
 const reviewed=exec('Validate scout and prepare reviewer',fixture({ids:[chosen]}));
 assert.equal(reviewed.state.scout[0],chosen);
 exec('Validate reviewer and prepare planner',fixture({decisions:[{id:chosen,decision:'review'}]}));
 const end=exec('Validate and deliver shortlist',fixture({plans:[{id:chosen,actions:['next']}]}));
 assert.equal(end.catalogRevision,catalogRevision);assert.equal(end.shortlist[0].id,chosen);assert.doesNotThrow(()=>w.validateResult(end,input));
});
