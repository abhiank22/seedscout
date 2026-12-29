'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {programs}=require('../web/catalog.js');
const {defaults,fields,assess}=require('../web/match.js');
const w=require('../web/workflow-core.js');
const date=new Date('2026-12-25T12:00:00Z');
const input={profile:defaults,goal:'All opportunities'};
test('450 supported profile and goal combinations never shortlist blocked or expired programs',()=>{
 let n=0;
 for(const school of fields.school)for(const degree of fields.degree)for(const team of fields.team)for(const stage of fields.stage)for(const goal of w.goals){
  const profile={school,degree,team,stage},r=w.rehearsal({profile,goal},date);
  assert.equal(r.mode,'rules-rehearsal');assert.ok(r.shortlist.length<=3);
  for(const x of r.shortlist){const p=programs.find(p=>p.id===x.id);assert.ok(assess(p,profile,date).rank<4);assert.ok(goal==='All opportunities'||p.type===goal);assert.ok(['source','requirements','award','next'].every(a=>x.actions.includes(a)));if(p.id==='emergent')assert.ok(x.actions.includes('policy'))}
  assert.ok(r.excluded.every(x=>!r.shortlist.some(p=>p.id===x.id)));n++;
 }
 assert.equal(n,450);
});
test('no eligible fellowship produces an empty shortlist',()=>{
 const r=w.rehearsal({profile:defaults,goal:'Fellowship'},date);assert.equal(r.status,'no-shortlist');assert.deepEqual(r.shortlist,[]);
});
test('scout rejects invented, blocked, duplicate, oversized or non-schema IDs',()=>{
 const s=w.prepareWorkflow(input,date);const good=s.candidates[0].id;
 for(const p of [{ids:['made-up']},{ids:['pioneer']},{ids:[good,good]},{ids:s.candidates.slice(0,4).map(x=>x.id)},{ids:[good],approval:'guaranteed'}])assert.throws(()=>w.validateStage('scout',p,s));
});
test('reviewer must review each selected ID exactly once and cannot certify',()=>{
 let s=w.prepareWorkflow(input,date);s=w.validateStage('scout',{ids:['emergent','awesome']},s);
 for(const p of [{decisions:[]},{decisions:[{id:'emergent',decision:'eligible'},{id:'awesome',decision:'review'}]},{decisions:[{id:'awesome',decision:'review'},{id:'awesome',decision:'review'}]}])assert.throws(()=>w.validateStage('reviewer',p,s));
});
test('planner cannot add unsafe action, resurrect deferred IDs or omit mandatory policy checks',()=>{
 let s=w.prepareWorkflow(input,date);s=w.validateStage('scout',{ids:['emergent','awesome']},s);
 s=w.validateStage('reviewer',{decisions:[{id:'emergent',decision:'review'},{id:'awesome',decision:'defer'}]},s);
 for(const p of [{plans:[{id:'emergent',actions:['draft-application']}]},{plans:[{id:'awesome',actions:['source']}]},{plans:[]}])assert.throws(()=>w.validateStage('planner',p,s));
 s=w.validateStage('planner',{plans:[{id:'emergent',actions:['next']}]},s);const r=w.finishWorkflow(s,'n8n-local-model');
 assert.deepEqual(r.shortlist[0].actions,['next','source','requirements','award','policy']);assert.equal(w.validateResult(r,input,date).shortlist[0].id,'emergent');
 const bad=structuredClone(r);bad.shortlist[0].actions=['next'];assert.throws(()=>w.validateResult(bad,input,date));
});
test('reject extra personal input and invalid profile values before model call',()=>{
 assert.throws(()=>w.cleanInput({...input,email:'person@example.com'}));assert.throws(()=>w.cleanInput({...input,profile:{...defaults,school:'Unknown institute'}}));assert.throws(()=>w.cleanInput({...input,profile:{...defaults,name:'Person'}}));
});
test('model JSON and identity enforcement',()=>{
 const s=w.prepareWorkflow(input,date);assert.throws(()=>w.acceptModel('scout',{model:'not-qwen',message:{content:'{"ids":[]}' }},s));assert.throws(()=>w.acceptModel('scout',{model:w.modelTag,message:{content:'not json'}},s));
 const next=w.acceptModel('scout',{model:w.modelTag,message:{content:'{"ids":["awesome"]}'},total_duration:1000000},s);assert.deepEqual(next.scout,['awesome']);assert.equal(next.trace[0].providerDurationMs,1);
});
test('exported workflow has three fixed local-only model calls and no embedded credentials',()=>{
 const graph=require('../web/SeedScout-n8n-workflow.json');const nodes=graph.nodes.filter(n=>n.type==='n8n-nodes-base.httpRequest');assert.equal(nodes.length,3);
 for(const n of nodes){assert.equal(n.parameters.url,'http://127.0.0.1:11434/api/chat');assert.equal(n.parameters.jsonBody,'={{ JSON.stringify($json.request) }}');assert.ok(!n.credentials)}
 assert.equal(graph.active,false);assert.ok(graph.nodes.every(n=>!n.credentials));
});

test('the scout receives the uncertainty and no assumed grant year',()=>{
 for (const at of ['2026-12-26','2027-01-12','2027-03-01']) {
  const s=w.prepareWorkflow({...input,goal:'Grant'},new Date(at+'T18:00:00Z'));
  const grant=s.candidates.find(x=>x.id==='colab');
  assert.equal(grant.fit,'Check fit');
  assert.equal(grant.timing,'Date year unconfirmed');
  assert.match(grant.reason,/without a year/);
  assert.doesNotMatch(JSON.stringify(grant),/2027/);
 }
});
