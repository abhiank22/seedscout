import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const load=async name=>(await readFile(path.join(root,'web',name),'utf8')).replace(/^if\s*\(\s*typeof module.*$/gm,'');
const core=(await load('workflow-core.js')).replace(/^const workflowDeps=.*$/m,'const workflowDeps={programs,reviewed,catalogRevision,fields,assess};');
const shared=(await load('catalog.js'))+'\n'+(await load('match.js'))+'\n'+core+'\n';
const nodes=[],connections={};
const uuid=name=>{const s=createHash('sha256').update('SeedScout-v2:'+name).digest('hex').slice(0,32);return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-')};
function add(name,type,typeVersion,parameters,position){nodes.push({id:uuid(name),name,type,typeVersion,parameters,position})}
function link(from,to,branch=0){connections[from]??={main:[]};while(connections[from].main.length<=branch)connections[from].main.push([]);connections[from].main[branch].push({node:to,type:'main',index:0})}
function code(name,body,position){add(name,'n8n-nodes-base.code',2,{mode:'runOnceForAllItems',jsCode:shared+body},position)}
function model(name,position){add(name,'n8n-nodes-base.httpRequest',4.2,{method:'POST',url:'http://127.0.0.1:11434/api/chat',sendBody:true,specifyBody:'json',jsonBody:'={{ JSON.stringify($json.request) }}',options:{timeout:180000,redirect:{redirect:{followRedirects:false}}}},position)}
add('Manual test','n8n-nodes-base.manualTrigger',1,{},[-900,-120]);
add('Local webhook','n8n-nodes-base.webhook',2,{httpMethod:'POST',path:'seedscout-v2',responseMode:'lastNode',responseData:'firstEntryJson',options:{}},[-900,100]);
nodes[nodes.length-1].webhookId=uuid('webhook-path');
code('Validate profile and catalog',`
const incoming=$input.first().json;
const input=Object.hasOwn(incoming,'body')?incoming.body:{profile:{...defaults},goal:'All opportunities'};
const state=prepareWorkflow(input);return [{json:{state,hasCandidates:state.candidates.length>0,request:bodyFor('scout',state)}}];
`,[-620,0]);
add('Candidates available?','n8n-nodes-base.if',2.2,{conditions:{options:{caseSensitive:true,leftValue:'',typeValidation:'strict',version:2},conditions:[{id:uuid('candidate condition'),leftValue:'={{ $json.hasCandidates }}',rightValue:'',operator:{type:'boolean',operation:'true',singleValue:true}}],combinator:'and'},options:{}},[-360,0]);
function nextGate(name,x){
 const params=structuredClone(nodes.find(n=>n.name==='Candidates available?').parameters);
 Object.assign(params.conditions.conditions[0],{id:uuid(name),leftValue:'={{ !!$json.request }}'});
 add(name,'n8n-nodes-base.if',2.2,params,[x,-100]);
}
nextGate('Has scout picks?',420);
nextGate('Has review picks?',1200);
add('Return empty shortlist','n8n-nodes-base.noOp',1,{},[1450,240]);
model('Scout agent',[-100,-100]);
code('Validate scout and prepare reviewer',`
const state=$('Validate profile and catalog').first().json.state;
const next=acceptModel('scout',$input.first().json,state);
if(!next.scout.length){
 const empty=validateStage('reviewer',{decisions:[]},next);
 return [{json:finishWorkflow(validateStage('planner',{plans:[]},empty),'n8n-local-model')}];
}
return [{json:{state:next,request:bodyFor('reviewer',next)}}];
`,[160,-100]);
model('Reviewer agent',[680,-100]);
code('Validate reviewer and prepare planner',`
const state=$('Validate scout and prepare reviewer').first().json.state;
const next=acceptModel('reviewer',$input.first().json,state);
if(!next.decisions.some(x=>x.decision==='review')){
 return [{json:finishWorkflow(validateStage('planner',{plans:[]},next),'n8n-local-model')}];
}
return [{json:{state:next,request:bodyFor('planner',next)}}];
`,[940,-100]);
model('Planner agent',[1460,-100]);
code('Validate and deliver shortlist',`
const state=$('Validate reviewer and prepare planner').first().json.state;
const next=acceptModel('planner',$input.first().json,state);
return [{json:finishWorkflow(next,'n8n-local-model')}];
`,[1720,-100]);
code('No candidates - skip model',`
const state=$input.first().json.state;
let next=validateStage('scout',{ids:[]},state);
next=validateStage('reviewer',{decisions:[]},next);
next=validateStage('planner',{plans:[]},next);
return [{json:finishWorkflow(next,'n8n-no-model')}];
`,[-100,160]);
for(const from of ['Manual test','Local webhook'])link(from,'Validate profile and catalog');
link('Validate profile and catalog','Candidates available?');
link('Candidates available?','Scout agent',0);link('Candidates available?','No candidates - skip model',1);
const pathNames=['Scout agent','Validate scout and prepare reviewer','Has scout picks?','Reviewer agent','Validate reviewer and prepare planner','Has review picks?','Planner agent','Validate and deliver shortlist'];for(let i=0;i<pathNames.length-1;i++)link(pathNames[i],pathNames[i+1]);
for(const gate of ['Has scout picks?','Has review picks?'])link(gate,'Return empty shortlist',1);
const graph={name:'SeedScout v3 - local three-agent funding research',nodes,connections,active:false,settings:{executionOrder:'v1',saveManualExecutions:true}};
await writeFile(path.join(root,'web','SeedScout-n8n-workflow.json'),JSON.stringify(graph,null,2)+'\n');
console.log(nodes.length+' nodes, '+Object.keys(connections).length+' connected stages');
