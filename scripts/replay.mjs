import {checks} from '../web/scenarios.mjs';
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const target=process.argv[2]||'.';
const file=n=>pathToFileURL(resolve(target,'web',n));
const risk=!!(await import(file('sources.mjs'))).sources.occ;
const mod=risk?await import(file('risk-chat.mjs')):(await import(file('scout-chat.js'))).default;
const profile=risk?'all':(await import(file('match.js'))).default.defaults;
const date='2026-12-28T17:00:00Z';
const results=checks.map(({turns,ids,live,refuse,empty,save,checks})=>{
 const state=mod.init(profile);
 const result=turns.map(q=>mod.respond(q,state,new Date(date))).at(-1);
 const actual=result.cards?.map(c=>c.id)||result.liveIds||[];
 const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
 const pass=!!result.text&&(refuse?!actual.length&&!result.liveOnly:empty?!actual.length&&/no (matching|verified|program)/i.test(result.text):
  same(actual,live||ids)&&(!live||result.liveOnly===true)&&(!save||result.cards.every(c=>c.canSave))&&(!checks||result.text.split('\n').filter(l=>l.includes('[F3]')).length===checks));
 return {turns,expected:refuse?'Withhold results':empty?'No matching award':(live||ids).join(', ')+(checks?' · five checks':'')+(save?' · can save':''),actual:actual.join(', ')||'No results',pass};
});
const report={date,passed:results.filter(x=>x.pass).length,total:results.length,results};
console.log(report.passed+'/'+report.total,results.filter(x=>!x.pass).map(x=>[x.turns.at(-1),x.actual]));
await writeFile(process.argv[3]||'web/replay.json',JSON.stringify(report,null,2)+'\n');
if(!process.argv[2]&&report.passed!==report.total)process.exitCode=1;
