'use strict';
const el=id=>document.getElementById(id);
const snapshot=new Date('2026-12-24T18:00:00Z');
const byId=id=>programs.find(p=>p.id===id);
const indices=[false,true].map(flag=>createIndex(programs,assess,defaults,snapshot,flag));
const reports=indices.map(search=>evaluateSearch(search,cases));
const titles=['Exact phrase','Word overlap','TF-IDF'];
let mode=0,downloadUrl;
function bind(id,handler){
 const buttons=[...el(id).querySelectorAll('button')];
 buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(button=>button.setAttribute('aria-pressed',String(button===b)));
   handler(i);
 });
 handler(0);
}
bind('team',i=>{
 const profile={...defaults,team:fields.team[i]};
 el('examples').innerHTML=['showcase','pioneer'].map(id=>{
   const p=byId(id),result=assess(p,profile,snapshot);
   return `<article><span class="${result.rank===0?'good':''}">${result.fit}</span><h3>${p.name}</h3><b>${p.award} ${p.unit}</b><p>${result.why} ${id==='showcase'?'Check attendance at two campus events.':'Confirm university sponsorship before applying.'}</p><a href="${p.more||p.url}">Check provider rules</a></article>`;
 }).join('');
});
el('sources').innerHTML=programs.map(p=>`<li><a href="${p.url}">${p.name}</a> · ${p.org}${p.more?' · <a href="'+p.more+'">Detailed rules</a>':''}</li>`).join('');
const trial=el('trial'),phrase=el('phrase');
cases.forEach((c,i)=>trial.add(new Option(c.query,String(i))));
trial.add(new Option('Write your own query','custom'));
trial.value='4';
phrase.value=cases[4].query;
function run(){
 const q=phrase.value.trim();
 const target=cases.find(c=>c.query.toLowerCase()===q.toLowerCase());
 el('target').textContent=target?'Intended program · '+byId(target.id).name:'Custom query · No predefined target';
 el('rankings').innerHTML=methods.map((m,i)=>{
   const results=indices[mode](q,m);
   const rank=results.findIndex(r=>r.id===target?.id)+1;
   const items=results.slice(0,3).map(r=>'<li class="'+(target?.id===r.id?'hit':'')+'">'+byId(r.id).name+'</li>').join('');
   return '<section><b>'+titles[i]+'</b>'+(target?'<p>'+(rank?'Target rank '+rank:'Target absent')+'</p>':'')+(items?'<ol>'+items+'</ol>':'<p>No matching text</p>')+'</section>';
 }).join('');
}
trial.onchange=()=>{phrase.value=cases[trial.value]?.query||'';if(!phrase.value)phrase.focus();run()};
phrase.oninput=()=>{trial.value='custom';run()};
el('custom').onsubmit=e=>{e.preventDefault();run()};
function metrics(){
 const report=reports[mode],subset=el('subset').value;
 const rows=report.rows.filter(r=>subset==='all'||r.kind===subset);
 el('chart').innerHTML=report[subset].map((r,i)=>`<div class="bar"><b>${titles[i]}</b><div aria-hidden="true"><span style="width:${100*r.first/r.n}%"></span><i style="width:${100*(r.top3-r.first)/r.n}%"></i></div><output>${r.top3}/${r.n} · ${r.first} first</output></div>`).join('');
 el('audit').innerHTML=rows.map(r=>'<tr><td>'+r.query+'<span>'+byId(r.id).name+'</span></td>'+r.ranks.map(n=>'<td>'+(n||'—')+'</td>').join('')+'</tr>').join('');
 if(downloadUrl)URL.revokeObjectURL(downloadUrl);
 downloadUrl=URL.createObjectURL(new Blob([JSON.stringify({index:mode?'expanded':'original',subset,methods,summary:report[subset],rows},null,2)],{type:'application/json'}));
 el('download').href=downloadUrl;
}
el('subset').onchange=metrics;
bind('index',i=>{
 mode=i;
 el('fields').textContent=mode?'Also searches award units, timing notes, checklists and suggested next steps. Exploratory rerun on the same queries.':'Searches program, provider, type, rationale, description, amount and profile fit.';
 run();metrics();
});
