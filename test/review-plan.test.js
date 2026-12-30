const test=require('node:test'),assert=require('node:assert/strict');
const {programs}=require('../web/catalog.js'),{defaults,assess}=require('../web/match.js');
const {planRows,planCSV}=require('../web/plan-core.js'),chat=require('../web/scout-chat.js');
const row=(id,date,done=[],checked=null)=>planRows(programs,new Set([id]),defaults,new Set(done),{[id]:{checked}},assess,new Date(date))[0];
test('deadline countdown uses local provider date even across UTC midnight',()=>{
 assert.equal(row('showcase','2027-01-25T01:00Z').due,'Due tomorrow');
 assert.equal(row('showcase','2027-01-26T01:00Z').due,'Due today');
 assert.equal(row('showcase','2027-01-26T05:00Z').due,'Past cycle');
 assert.equal(row('efest','2027-02-01T07:59Z').due,'Due today');
});
test('open checks reflect restrictions before preparation and preserve unknown cycles',()=>{
 const dt='2026-12-29T18:00Z';
 assert.match(row('pioneer',dt).priority,/at least 2/);
 assert.match(row('colab',dt).priority,/year/);
 assert.equal(row('colab',dt).due,'Verify cycle');
 assert.match(row('showcase',dt).priority,/provider/);
 const v=row('showcase',dt,['showcase0'],'2026-12-29');
 assert.equal(v.priority,v.p.checks[1]);assert.equal(v.remaining.length,1);
 assert.ok(planCSV([v]).includes(v.priority));
});
test('Hult states equity terms and an unsupported equity filter does not silently include investments',()=>{
 const s=chat.init({...defaults,team:'2 students'});
 assert.match(chat.respond('What are the Hult Prize terms?',s).cards[0].text,/equity/);
 const r=chat.respond('Find equity-free funding',s);
 assert.equal(r.cards,undefined);assert.match(r.text,/non-dilutive/);
});
const graph=require('../web/SeedScout-n8n-workflow.json');
const core=require('../web/workflow-core.js');
const input={profile:defaults,goal:'Grant'};
function runNode(name,state,answer){
 const jsCode=graph.nodes.find(n=>n.name===name).parameters.jsCode;
 const lookup=()=>({first:()=>({json:{state}})});
 const data={first:()=>({json:{model:core.modelTag,message:{content:JSON.stringify(answer)}}})};
 return new Function('$','$input',jsCode)(lookup,data)[0].json;
}
test('an empty scout selection stops before the reviewer with a valid empty result',()=>{
 const v=runNode('Validate scout and prepare reviewer',core.prepareWorkflow(input),{ids:[]});
 assert.ok(!v.request);
 assert.deepEqual(core.validateResult(v,input).shortlist,[]);
 assert.equal(graph.connections['Has scout picks?'].main[1][0].node,'Return empty shortlist');
});
test('a full deferral skips planning and retained entries continue to the planner',()=>{
 const state=core.prepareWorkflow(input);
 const next=runNode('Validate scout and prepare reviewer',state,{ids:['awesome']});
 for(const decision of ['review','defer']){
  const v=runNode('Validate reviewer and prepare planner',next.state,{decisions:[{id:'awesome',decision}]});
  if(decision==='review')assert.ok(v.request.messages[0].content.includes('Planner'));
  else {assert.ok(!v.request);assert.deepEqual(core.validateResult(v,input).shortlist,[])}
 }
 assert.equal(graph.connections['Has review picks?'].main[1][0].node,'Return empty shortlist');
});
test('E-Team alias needs word boundaries and supports a real program name',()=>{
 for(const name of ['E-Team','E Team','E‑Team','VentureWell'])assert.deepEqual(chat.respond('What is '+name+'?',chat.init(defaults)).cards.map(x=>x.id),['pioneer']);
 for(const phrase of ['a graduate team','the team','one team'])assert.deepEqual(chat.respond('Can '+phrase+' apply for e-Fest?',chat.init(defaults)).cards.map(x=>x.id),['efest']);
});
