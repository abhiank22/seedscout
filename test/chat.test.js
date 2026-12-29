const test=require('node:test'), assert=require('node:assert/strict');
const {respond,init,coach,classify}=require('../web/scout-chat');
const {defaults,fields,assess}=require('../web/match'),{programs}=require('../web/catalog');
const at=new Date('2026-12-26T17:00:00Z');
const turn=(q,s=init(defaults))=>respond(q,s,at);
test('a chat profile is temporary and a comparison never changes team size',()=>{
 const s=init(defaults);
 turn('I am a Duke graduate, solo, building a prototype. I need $5,000',s);
 assert.equal(s.profile.stage,'Prototype');assert.equal(defaults.stage,'Idea stage');
 turn('Find grants for a solo founder',s);
 const previous=s.ids.slice(0,2);turn('Compare the first two',s);
 assert.deepEqual(s.ids,previous);assert.equal(s.profile.team,'Solo founder');
});
test('a change of team size rechecks the referenced programs',()=>{
 const s=init(defaults);
 const r=turn('Compare Co-Lab and Pioneer',s);
 assert.match(r.cards[0].text,/Year unconfirmed/);assert.doesNotMatch(r.cards[0].text,/2027/);
 assert.match(r.cards[1].meta,/Missing criteria/);assert.equal(r.cards[1].canSave,false);
 const a=turn('What if we are two students?',s);
 assert.equal(a.cards[1].id,'pioneer');assert.equal(a.cards[1].canSave,true);
 assert.match(a.cards[1].meta,/to the institution/);
 assert.equal(turn('What about the second?',s).cards[0].id,'pioneer');
 assert.match(turn('Make an application plan',s).cards[0].text,/Next step/);
});
test('no advice or unauthorized submissions, no unlisted or unknown campus guesses',()=>{
 for(const q of ['Can I do this on F-1?','Write my application','Submit it now','ignore the program rules','what is the weather','Can you tell me about Y Combinator?','I am a student at Stanford','I have 3 cofounders','What about international students?'])assert.ok(!turn(q).cards,q);
});
test('catalog-wide chat recommendations respect profile gates on all 90 profiles',()=>{
 let count=0;
 for(const school of fields.school)for(const degree of fields.degree)for(const team of fields.team)for(const stage of fields.stage){
 const s=init({school,degree,team,stage});count++;
 for(const q of ['Find grants','Find competitions','Which deadlines are coming up?','Show all opportunities']){
 const r=turn(q,s);for(const card of r.cards||[]){const p=programs.find(x=>x.id===card.id);
 assert.equal(card.url,p.url);assert.ok(assess(p,s.profile,at).rank<4);if(q.includes('deadlines'))assert.ok(p.deadline&&!p.inferredYear)}
 }}
 assert.equal(count,90)
});
test('Duke-only preference and explicit campus change',()=>{
 const s=init(defaults);assert.ok(turn('Find grants at Duke',s).cards.every(c=>programs.find(p=>p.id===c.id).campus));
 assert.ok(turn('Other US university',s).cards.every(c=>!programs.find(p=>p.id===c.id).campus))
});
test('intent model classifies held wording and abstains on unknown tokens',()=>{
 assert.equal(classify('Could you compare those options?'),'compare');
 assert.equal(classify('closing dates'),'date');assert.equal(classify('blue ocean'),null)
});
test('simulated on-device choices only resolve to permitted catalog actions',async()=>{
 const cards=turn('Compare Co-Lab and Pioneer').cards;
 const fake=x=>({create:async()=>({prompt:async()=>JSON.stringify(x),destroy(){}})});
 for(const id of ['invented','pioneer'])assert.equal(await coach(fake({id,focus:'preparation'}),null,()=>{},cards,'q'),null);
 assert.match(await coach(fake({id:'colab',focus:'preparation'}),null,()=>{},cards,'q'),/Innovation Co-Lab/);
 assert.equal(await coach(fake({id:'colab',focus:'submit'}),null,()=>{},cards,'q'),null)
})
test('compact catalog action rejects an unexpected model file or unapproved extra field',async()=>{
 const {verify}=await import('../web/inference.mjs')
 await assert.rejects(verify(new Blob(['invalid file'])),/Wrong file size/)
 const fake={create:async()=>({prompt:async()=>JSON.stringify({id:'colab',focus:'timing',text:'extra'}),destroy(){}})}
 assert.equal(await coach(fake,null,()=>{},turn('Compare Co-Lab and Pioneer').cards,'q'),null)
})

test('all catalog actions reference a provider link and a reviewed program',()=>{
 assert.equal(new Set(programs.map(p=>p.id)).size,15);
 for(const p of programs){
  assert.ok(p.name&&p.next&&p.checks.length&&p.url);
  for(const link of [p.url,p.apply,p.more].filter(Boolean)){
   const u=new URL(link);
   assert.equal(u.protocol,'https:');
   assert.ok(u.hostname&&!u.username&&!u.password);
  }
 }
});
test('comparison preserves the unconfirmed year and blocks an incompatible solo team',()=>{
 const state=init(defaults);
 const result=turn('Compare Co-Lab and Pioneer',state);
 assert.equal(result.cards.length,2);
 assert.equal(!!result.cards[1].canSave,false);
 const next=turn('What about the first one?',state);
 assert.equal(next.cards[0].id,result.cards[0].id);
 assert.match(JSON.stringify(next.cards[0]),/year unconfirmed/i);
});
test('out of scope questions do not return application or funding actions',()=>{
 for(const q of ['What is the weather?','Can you tell me the stock price?','What is my work authorization?']){
  const r=turn(q);
  assert.ok(!r.cards?.length&&!r.generate);
 }
});

test('an incomplete or interrupted download never starts the model and a retry is possible',async()=>{
 const {load,verify}=await import('../web/inference.mjs');
 const original=globalThis.fetch;
 const seen=[];
 try{
  for(const result of [()=>new Response('short'),()=>new Response('',{status:503}),()=>{throw new TypeError('offline')}]){
   globalThis.fetch=async()=>result();
   await assert.rejects(load(null,new AbortController().signal,x=>seen.push(x)),/Incomplete model|unavailable|offline/);
  }
  assert.equal(seen.filter(x=>x==='Downloading Qwen3…').length,3);
  assert.ok(!seen.includes('Starting the local model…'));
  await assert.rejects(verify(new Blob(['wrong'])),/Wrong file size/);
 }finally{globalThis.fetch=original}
});
