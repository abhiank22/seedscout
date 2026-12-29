// Duke OIT model guide, 2026-12-28. USD per million tokens, without cache adjustments.
export const prices={'gpt-6-luna':[.10,.50],'gpt-4.1-mini':[.40,1.60],'gpt-5-mini':[.25,2],'gpt-5-nano':[.05,.40]};
export function estimate(model,usage){
 const rate=prices[model.toLowerCase()];
 if(!rate||!usage||![usage.input,usage.output].every(n=>Number.isSafeInteger(n)&&n>=0))return null;
 return (usage.input*rate[0]+usage.output*rate[1])/1e6;
}
export function stats(rows,model){
 const all=rows.filter(x=>x.model===model);
 const success=all.filter(x=>x.outcome==='checked');
 const times=success.map(x=>x.ms).sort((a,b)=>a-b);
 const costs=all.map(x=>estimate(model,x.usage));
 const reviewed=success.filter(x=>x.grade);
 return {model,calls:all.length,checked:success.length,reviewed:reviewed.length,
  supported:reviewed.filter(x=>x.grade==='supported').length,
  unsupported:reviewed.filter(x=>x.grade==='unsupported').length,
  medianMs:times.length?(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2:null,
  estimatedUSD:costs.length&&costs.every(n=>n!==null)?costs.reduce((a,b)=>a+b,0):null};
}
// Do not recommend based on missing responses or partially reviewed evidence.
export function choose(rows,models,taskCount){
 if(models.length!==2||new Set(models).size!==2)return null;
 const results=models.map(m=>stats(rows,m));
 if(results.some(x=>x.calls!==taskCount||x.reviewed!==taskCount||
  new Set(rows.filter(r=>r.model===x.model&&Number.isInteger(r.index)&&r.index>=0&&r.index<taskCount).map(r=>r.index)).size!==taskCount))return null;
 const passing=results.filter(x=>x.supported===taskCount);
 if(passing.length===1)return passing[0].model;
 if(passing.length!==2)return null;
 if(passing.every(x=>x.estimatedUSD!==null)&&passing[0].estimatedUSD!==passing[1].estimatedUSD)
  return passing.sort((a,b)=>a.estimatedUSD-b.estimatedUSD)[0].model;
 return passing.sort((a,b)=>a.medianMs-b.medianMs)[0].model;
}
export async function compare(tasks,models,request,signal,report){
 for(let index=0;index<tasks.length;index++){
  const [question,ids]=tasks[index];
  for(const model of index%2?[...models].reverse():models){
   if(signal.aborted)return;
   const start=performance.now();
   let result,outcome='checked';
   try{result=await request({question,ids,model},signal)}
   catch(e){outcome=signal.aborted?'stopped':['timeout','denied','unsupported','expired','limit','model','restricted'].includes(e.message)?e.message:'unavailable';result={usage:e.usage}}
   if(signal.aborted)outcome='stopped';
   report({index,model,outcome,ms:Math.round(performance.now()-start),usage:result?.usage??null,points:outcome==='checked'?result.points:[],grade:null});
   if(!['checked','unsupported'].includes(outcome))return;
  }
 }
}

// Export only explicitly allowed fields from the fixed comparison. No free-form chat or session payload.
export function evidenceRows(rows,tasks){
 return rows.map(({index,model,ms,usage,outcome,grade,points})=>{
  const [question,sourceIds,rubric]=tasks[index];
  return {index,model,question,sourceIds,rubric,ms,outcome,grade,
   usage:usage?{input:usage.input,output:usage.output}:null,
   citations:points.map(p=>p.id),
   evidence:points.map(({id,answer,evidence})=>({id,answer,excerpt:evidence}))};
 });
}
