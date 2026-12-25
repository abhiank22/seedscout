'use strict';
function createIndex(records, assessFit, profile, asOf, expanded=false){
  const stop=new Set('an and are as at be by can do does for from get how in is it me my of on or our the to up we what when where which who with you'.split(' '));
  const tokens=s=>(s.toLowerCase().match(/[a-z0-9]{2,}/g)||[]).filter(t=>!stop.has(t));
  const docs=records.map(p=>{
    const {fit,rank}=assessFit(p,profile,asOf);
    const text=[p.name,p.org,p.type,p.why,p.about,p.award,fit,...(expanded?[p.unit,p.timing||'',...p.checks,p.next]:[])].join(' ').toLowerCase();
    return {id:p.id,rank,text,terms:tokens(text)};
  }).sort((a,b)=>a.rank-b.rank);
  const df=new Map();
  for(const d of docs)for(const w of new Set(d.terms))df.set(w,(df.get(w)||0)+1);
  function vector(terms){
    const v=new Map();
    for(const w of terms)if(df.has(w))v.set(w,(v.get(w)||0)+1);
    for(const [w,n] of v)v.set(w,n*(1+Math.log((1+docs.length)/(1+df.get(w)))));
    const norm=Math.hypot(...v.values());
    for(const [w,n] of v)v.set(w,n/norm);
    return v;
  }
  docs.forEach(d=>d.v=vector(d.terms));
  return function search(q,method){
    const phrase=q.trim().toLowerCase();
    if(!phrase)return [];
    const query=vector(tokens(phrase));
    return docs.map(d=>{
      const shared=[...query.keys()].filter(w=>d.v.has(w));
      const score=method==='phrase'?Number(d.text.includes(phrase)):method==='overlap'?shared.length:
        shared.reduce((sum,w)=>sum+query.get(w)*d.v.get(w),0);
      return {id:d.id,score,shared};
    }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  };
}
const methods=['phrase','overlap','weighted'];
function evaluateSearch(search,examples){
  const rows=examples.map(c=>({...c,ranks:methods.map(m=>search(c.query,m).findIndex(r=>r.id===c.id)+1)}));
  function summary(kind){
    const group=rows.filter(r=>!kind||r.kind===kind);
    return methods.map((method,i)=>{
      const ranks=group.map(r=>r.ranks[i]);
      return {method,n:ranks.length,first:ranks.filter(r=>r===1).length,
        top3:ranks.filter(r=>r>0&&r<=3).length,
        mrr:Number((ranks.reduce((s,r)=>s+(r?1/r:0),0)/ranks.length).toFixed(4))};
    });
  }
  return {all:summary(),intent:summary('intent'),name:summary('name'),rows};
}
if(typeof module!=='undefined')module.exports={createIndex,evaluateSearch,methods};
