import catalog from '../web/catalog.js';
export const library={kind:'seed',records:catalog.programs.map(p=>({
 id:p.id,title:p.name,text:[catalog.reviewed+' snapshot',p.org,p.type,p.award+' '+p.unit,p.min?'Minimum team size '+p.min:'',p.max?'Maximum team size '+p.max:'',p.inferredYear?'Year unconfirmed':p.deadline?'Catalog deadline '+p.deadline:p.timing,p.why,p.about,...p.checks,p.next].filter(Boolean).join(' · ')
}))};
