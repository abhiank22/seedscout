'use strict';
const planStages=['Researching','Preparing','Submitted','Decision received','Not pursuing'];
function cleanPlanState(raw,known){
 const result={};
 for(const id of known){
  const row=raw?.[id];
  if(!row||typeof row!=='object')continue;
  const stage=planStages.includes(row.stage)?row.stage:'Researching';
  const checked=typeof row.checked==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(row.checked)&&Number.isFinite(Date.parse(row.checked))&&new Date(row.checked).toISOString().slice(0,10)===row.checked?row.checked:null;
  result[id]={stage,checked};
 }
 return result;
}
function planRows(programList,savedIds,profile,completed,records,assessFn,now=new Date()){
 const clean=cleanPlanState(records,programList.map(p=>p.id));
 return programList.filter(p=>savedIds.has(p.id)).map(p=>{
  const record=clean[p.id]||{stage:'Researching',checked:null};
  const r=assessFn(p,profile,now);
  const done=p.checks.filter((_,i)=>completed.has(p.id+i)).length;
  const needsReview=r.rank>=4||r.rank===1||!record.checked||done!==p.checks.length;
  const inactive=['Submitted','Decision received','Not pursuing'].includes(record.stage);
  const dateKey=p.deadline&&!p.inferredYear&&r.rank<5?p.deadline:'9999-12-31';
  return {p,...r,...record,done,total:p.checks.length,needsReview,inactive,dateKey};
 }).sort((a,b)=>Number(a.inactive)-Number(b.inactive)||Number(a.rank>=4)-Number(b.rank>=4)||a.dateKey.localeCompare(b.dateKey)||a.rank-b.rank||a.p.name.localeCompare(b.p.name));
}
function planCSV(rows){
 const q=x=>'"'+String(x??'').replaceAll('"','""')+'"';
 return [['Program','Provider','Funding type','Award','Award unit','Published deadline','Profile fit','Manual application status','Checklist items checked','Checklist items total','User source checked date','Official program page','Suggested next step'],...rows.map(r=>[r.p.name,r.p.org,r.p.type,r.p.award,r.p.unit,r.p.inferredYear?'Unconfirmed':r.p.deadline||'',r.fit,r.stage,r.done,r.total,r.checked||'',r.p.url,r.p.next])].map(row=>row.map(q).join(',')).join('\r\n')+'\r\n';
}
if(typeof module!=='undefined')module.exports={planStages,cleanPlanState,planRows,planCSV};
