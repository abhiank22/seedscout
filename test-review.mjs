import test from 'node:test';
import assert from 'node:assert/strict';
import {stats,choose,compare,estimate} from './web/review-core.mjs';
import {tasks} from './web/scenarios.mjs';
import {library} from './worker/library.mjs';
const models=['gpt-4.1-mini','gpt-5-nano'];
const all=()=>models.flatMap((model,m)=>tasks.map((_,index)=>({index,model,ms:[140,50,80][index]+m*20,usage:{input:100,output:200},outcome:'checked',grade:'supported'})));
test('comparison bank contains three questions with server-known sources only',()=>{
 assert.equal(tasks.length,3);
 for(const [q,ids,hint] of tasks){
  assert.ok(q&&hint&&ids.length&&ids.length<=3);
  assert.ok(ids.every(id=>library.records.find(r=>r.id===id)));
 }
});
test('cost estimates preserve unknown usage and model status',()=>{
 assert.equal(estimate('other',{input:10,output:10}),null);
 assert.equal(estimate(models[1],null),null);
 assert.equal(estimate(models[0],{input:2000,output:500}),.0016);
 assert.equal(estimate(models[0],{input:-1,output:500}),null);
 const rows=all();rows[0].usage=null;
 assert.equal(stats(rows,models[0]).estimatedUSD,null);
 assert.equal(stats(rows,models[0]).medianMs,80);
});
test('quality takes precedence over cost and latency',()=>{
 const rows=all();
 assert.equal(choose(rows,models,3),models[1]);
 rows[3].grade='unsupported';assert.equal(choose(rows,models,3),models[0]);
 rows[0].grade='incomplete';assert.equal(choose(rows,models,3),null);
});
test('no winner for missing reviews, failed calls, duplicate questions or a single model',()=>{
 const rows=all();
 assert.equal(choose(rows,[models[0]],3),null);
 for(const patch of [{grade:null},{outcome:'unsupported'},{index:2}]){
  assert.equal(choose([{...rows[0],...patch},...rows.slice(1)],models,3),null);
 }
});
test('sequential requests alternate model order with equal inputs',async()=>{
 const attempts=[],rows=[];let busy=false;
 await compare(tasks,models,async data=>{
   if(busy)throw Error('overlap');
   busy=true;attempts.push(data);await Promise.resolve();busy=false;return {points:[]};
 },new AbortController().signal,r=>rows.push(r));
 assert.equal(rows.length,6);assert.deepEqual(attempts.map(x=>models.indexOf(x.model)),[0,1,1,0,0,1]);
 for(let i=0;i<6;i++){
  assert.deepEqual([attempts[i].question,attempts[i].ids],tasks[Math.floor(i/2)].slice(0,2));
  assert.equal(rows[i].grade,null);
 }
});
test('stop and quota failure end a run without retrying or exporting an exception',async()=>{
 for(const reason of ['limit','denied','expired','timeout','private detail','stopped']){
  const abort=new AbortController(),rows=[];
  await compare(tasks,models,async()=>{if(reason==='stopped')abort.abort();throw Error(reason)},abort.signal,r=>rows.push(r));
  assert.equal(rows.length,1);assert.equal(rows[0].outcome,reason==='private detail'?'unavailable':reason);
 }
});
test('invalid citations are accounted for even when the gateway reported tokens',async()=>{
 const rows=[];
 await compare(tasks,[models[0]],async()=>{throw Object.assign(Error('unsupported'),{usage:{input:2000,output:500}})},new AbortController().signal,x=>rows.push(x));
 const m=stats(rows,models[0]);assert.equal(m.checked,0);assert.equal(m.calls,3);assert.ok(m.estimatedUSD>0);assert.equal(m.medianMs,null);
});
import chat from './web/scout-chat.js';
import match from './web/match.js';
import catalog from './web/catalog.js';
test('dollar minimum handles shorthand and punctuation, preserving strict versus inclusive',()=>{
 for(const q of ['at least $5,000, please','only $5k or more','grants of $5k+','i need $5000','minimum of usd 5,000','at least 5k']){
  assert.deepEqual(chat.amountFilter(q),{dollars:5000,strict:false},q)
 }
 for(const q of ['over $5k','above 5k','more than $5000'])assert.equal(chat.amountFilter(q).strict,true);
 assert.equal(chat.amountFilter('at least 2 founders'),null);
});
test('minimum filters exclude pools, variable amounts and upper bounds at every threshold',()=>{
 for(const p of catalog.programs.filter(p=>/pool/.test(p.unit)||/^(Varies|Up to|A few)/.test(p.award))){
  assert.equal(chat.matchesAmount(p,{dollars:1,strict:false}),false,p.id)
 }
});
test('changing team size revisits the pool and removing the minimum restores the grant list',()=>{
 const state=chat.init(match.defaults);
 const turn=q=>chat.respond(q,state,new Date('2026-12-28T17:00:00Z')).cards?.map(x=>x.id);
 assert.deepEqual(turn('Find grants at least $5k for a solo founder'),['follow']);
 assert.ok(turn('What if we are two students?').includes('pioneer'));
 assert.ok(turn('Remove the minimum').includes('awesome'));assert.equal(state.minimum,null);
});

import {evidenceRows} from './web/review-core.mjs';
test('single test makes one request and exports a reviewable draft without session metadata',async()=>{
 const rows=[];let calls=0;
 const [question,[id]]=tasks[0];
 await compare(tasks.slice(0,1),[models[0]],async p=>{
  calls++;assert.equal(p.question,question);
  return {points:[{id,answer:'A public draft',evidence:'An exact excerpt',extra:'PRIVATE'}],usage:{input:1,output:2,other:'PRIVATE'}};
 },new AbortController().signal,r=>rows.push({...r,session:'PRIVATE'}));
 const report=evidenceRows(rows,tasks);
 assert.equal(calls,1);assert.equal(report.length,1);assert.equal(report[0].grade,null);
 assert.equal(report[0].evidence[0].excerpt,'An exact excerpt');
 assert.equal(report[0].question,question);assert.ok(!JSON.stringify(report).includes('PRIVATE'));
 assert.equal(choose(rows,[models[0]],tasks.length),null);
});
test('spelled-out funding magnitudes respect award units and strict thresholds',()=>{
 for(const [q,dollars] of [['at least $2 million',2e6],['over 1.5 million',1.5e6],['no less than 5 thousand',5000],['more than $1 billion',1e9]]){
  assert.equal(chat.amountFilter(q)?.dollars,dollars,q);
 }
 const r=chat.respond('Find competitions for three students paying at least $2 million',chat.init(match.defaults));
 assert.match(r.text,/No matching award/);assert.match(r.text,/2,000,000/);assert.ok(!r.cards)
});
test('a date, eligibility or checklist question constrains the local coach without forcing mixed prompts',()=>{
 assert.deepEqual(chat.allowedFocus('What is the deadline for this?'),['timing']);
 assert.deepEqual(chat.allowedFocus('Who can apply?'),['eligibility']);
 assert.deepEqual(chat.allowedFocus('How can I apply?'),['preparation']);
 assert.equal(chat.allowedFocus('Send eligibility criteria and deadlines').length,3);
 assert.equal(chat.allowedFocus('Tell me more').length,3);
});
test('comparison requests keep the named follow-up and deadline together',async()=>{
 for(const [q,id] of [['Compare Hult and Pioneer. For Hult, what is the last day to enter?', 'hult'],['Compare Rice and Hult. Is it too late to enter Hult?', 'hult'],['Compare Co-Lab and Pioneer. What is the deadline for Pioneer?', 'pioneer']]){
  const cards=chat.respond(q,chat.init({...match.defaults,team:'2 students'}),new Date('2026-12-28T17:00:00Z')).cards;
  assert.equal(cards.length,2);
  const model={create:async()=>({prompt:async(_,opts)=>{
   const properties=opts.responseConstraint.properties;
   assert.deepEqual(properties.id.enum,[id]);
   assert.deepEqual(properties.focus.enum,['timing']);
   return JSON.stringify({id,focus:'timing'});
  },destroy(){}})};
  assert.match(await chat.coach(model,null,()=>{},cards,q),/cutoff/);
 }
});
test('a named unavailable option cannot silently switch to a different program',async()=>{
 const cards=[{id:'rice',canSave:true},{id:'hult',canSave:false}];
 assert.equal(await chat.coach({},null,()=>{},cards,'Compare Rice and Hult. What about Hult?'),null);
});
