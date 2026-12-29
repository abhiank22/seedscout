import {stats,choose,compare,estimate,evidenceRows} from './review-core.mjs';
import {tasks} from './scenarios.mjs';
const make=(tag,text='',className='')=>{
 const n=document.createElement(tag);n.textContent=text;n.className=className;return n;
};
function button(text,fn,cls=''){
 const b=make('button',text,cls);b.type='button';b.onclick=fn;return b;
}
const usd=n=>n===null?'Cost unavailable':'~$'+n.toFixed(6);
export function usageLine(model,usage,ms){
 return [(ms/1000).toFixed(1)+' s',usage?usage.input+' in · '+usage.output+' out':'Tokens unavailable',usd(estimate(model,usage))].join('  ·  ');
}
function fold(name){
 const d=make('details');d.append(make('summary',name));return d;
}
export function createReview({container,kind,back,available,run,onSelect,connect,explain,source}){
 let rows=[],models=[],task,stamp,local;
 const header=make('div','','rv-head'),intro=make('div'),inputs=make('div','','rv-models'),buttons=make('div','','rv-actions'),progress=make('small'),results=make('div'),summary=make('div'),decision=make('div'),footer=make('div','','rv-actions');
 const history=fold('Local regression results');
 const close=button('Back to chat',()=>{if(task)task.abort();back()});
 header.append(make('h2','Model review'),close);
 progress.setAttribute('role','status');
 container.append(header,history,intro,inputs,buttons,progress,summary,decision,results,footer);
 const pilot=make('p','Compare the same three public questions across models. No personal chats or profile fields are included.');
 const questions=fold('Preview the three questions');
 for(const [q] of tasks)questions.append(make('p',q));
 intro.append(pilot,questions);
 const exportButton=button('Download results',()=>{
  const data={site:kind,suite:'2026-12-28.2',startedAt:stamp,local,models,metrics:models.map(m=>stats(rows,m)),rows:evidenceRows(rows,tasks),scope:'Fixed public questions. A matched excerpt alone does not establish factual accuracy.',priceDate:'2026-12-28',recommendation:choose(rows,models,tasks.length)};
  const a=make('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=kind+'-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 });
 const clear=button('Clear run',()=>{rows=[];models=[];stamp=null;progress.textContent='';render();controls()});
 footer.append(exportButton,clear);
 async function loadReplay(){
  try{
   exportButton.disabled=true;
   const [old,current]=await Promise.all(['baseline11','replay'].map(async n=>(await fetch('./'+n+'.json',{cache:'no-store'})).json()));
   local={previous:old,current};
   history.querySelector('summary').textContent='Local checks · '+current.passed+' of '+current.total+' passed';
   history.append(make('small','Version 11 passed '+old.passed+' of '+old.total+'. Fixed development cases from Dec 28, 2026. These check retrieval and routing, not live model accuracy.'));
   current.results.forEach((row,i)=>{
    const item=make('div','','rv-case');
    item.append(make('b',row.turns.join(' / ')),make('small',(row.pass?'Passed':'Failed')+' · '+row.expected+(old.results[i].pass?'':' · Fixed since v11')));
    history.append(item);
   });
  }catch{history.append(make('p','The saved test report is unavailable.'))}finally{exportButton.disabled=false}
 }
 function controls(){
  inputs.replaceChildren();buttons.replaceChildren();
  const options=available();
  if(task){buttons.append(button('Stop comparison',()=>task?.abort()));return}
  if(rows.length){inputs.append(make('small','Download includes drafts, cited excerpts and ratings for the fixed questions. Clear this run to start another test.'));return}
  if(!options.length){
   buttons.append(button('Connect Duke AI',()=>{back();connect()},'rv-primary'));
   inputs.append(make('small','Local results are ready. Live evaluation requires an authorized, unfunded Duke key.'));return;
  }

  const pick=i=>{
   const label=make('label','Model '+(i?'B':'A')),select=make('select');
   options.forEach(m=>select.append(new Option(m,m)));select.selectedIndex=i;label.append(select);inputs.append(label);return select;
  };
  const a=pick(0),b=options.length>1?pick(1):null;
  const start=button('Run '+(b?'6':'3')+' Duke requests',()=>perform(b?[a.value,b.value]:[a.value]),'rv-primary');
  a.onchange=()=>{start.disabled=!!b&&a.value===b.value};if(b)b.onchange=a.onchange;
  const single=button('Test model A once',()=>perform([a.value],tasks.slice(0,1)));
  buttons.append(single,start,make('small','The single test runs the first question only. Each request uses your Duke allowance. No automatic retries.'));
 }
 function score(){
  summary.replaceChildren();decision.replaceChildren();
  if(!rows.length)return;
  for(const model of models){
   const m=stats(rows,model),card=make('div','','rv-metric');
   card.append(make('b',model),make('p',m.checked+'/'+m.calls+' accepted · '+(m.reviewed?m.supported+'/'+m.reviewed+' rated supported':'Awaiting review')),
    make('small',(m.medianMs===null?'No valid response':'Median '+(m.medianMs/1000).toFixed(2)+' s')+' · '+usd(m.estimatedUSD)+' · '+m.unsupported+' rated unsupported'));
   summary.append(card);
  }
  summary.append(make('small','Accepted means source references and excerpts passed the automated checks. Costs use Duke’s Dec 28 published rates and reported tokens. Actual billing may differ.'));
  const winner=choose(rows,models,tasks.length);
  if(winner&&available().includes(winner)){
   decision.append(make('p','Suggested for this session · '+winner),make('small','Requires three supported ratings. Ties favor lower estimated cost, then lower median latency. Small sample.'),
    button('Use '+winner,()=>{onSelect(winner);back()},'rv-primary'));
  }else if(rows.some(r=>r.points.length)){
   decision.append(make('p','Review each draft against the excerpt and original source. Mark unsupported if any claim lacks support. Use incomplete for a partial answer.'));
  }
 }
 function render(){
  score();results.replaceChildren();clear.hidden=!rows.length||!!task;exportButton.hidden=!!task||!rows.length;
  for(const [i,[question,ids,rubric]] of tasks.entries()){
   const group=rows.filter(x=>x.index===i);if(!group.length)continue;
   const block=make('section','','rv-case');block.append(make('b',question),make('small',rubric));
   for(const entry of group){
    const item=make('div','','rv-result');item.append(make('b',entry.model),make('small',usageLine(entry.model,entry.usage,entry.ms)));
    if(entry.outcome!=='checked')item.append(make('p',entry.outcome==='stopped'?'Stopped':explain(entry.outcome)));
    else{
     for(const p of entry.points){
      const note=fold('Supporting note · '+p.id);note.append(make('p',p.evidence));
      const src=source(p.id);
      if(src){const a=make('a',src.title);a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';note.append(a)}
      item.append(make('p',p.answer),note);
     }
     const label=make('label','Your review'),select=make('select');
     for(const [v,t] of [['','Unrated'],['supported','Supported'],['incomplete','Incomplete'],['unsupported','Unsupported']])select.append(new Option(t,v));
     select.value=entry.grade||'';select.onchange=()=>{entry.grade=select.value||null;score()};
     label.append(select);item.append(label);
    }
    block.append(item);
   }
   results.append(block);
  }
 }
 async function perform(selected,questions=tasks){
  if(task||rows.length)return;
  task=new AbortController();stamp=new Date().toISOString();models=selected;
  const n=models.length*questions.length;
  controls();render();progress.textContent='Running 1 of '+n+'…';
  try{
   await compare(questions,models,run,task.signal,row=>{
    rows.push(row);progress.textContent=rows.length===n?'Finishing…':'Running '+(rows.length+1)+' of '+n+'…';
   });
   progress.textContent=(task.signal.aborted||rows.length<n||!['checked','unsupported'].includes(rows.at(-1)?.outcome)?'Stopped':'Complete')+' · '+rows.length+' of '+n+' requests attempted';
  }finally{task=null;controls();render()}
 }
 return {show(){if(!local&&!history.dataset.started){history.dataset.started='1';loadReplay()}controls();render();close.focus()},stop(){task?.abort()},refresh:controls};
}
