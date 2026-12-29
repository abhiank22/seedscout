import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const dir=process.argv[2]||'.',file=p=>pathToFileURL(resolve(dir,'web',p))
const risk=!!(await import(file('sources.mjs'))).sources.occ
const chat=risk?await import(file('risk-chat.mjs')):(await import(file('scout-chat.js'))).default
const profile=risk?'all':(await import(file('match.js'))).default.defaults
const cases=JSON.parse(readFileSync(new URL('./cases.json',import.meta.url)))
const results=cases.map(row=>{
 const expected=row.at(-1),prompts=row.slice(0,-1),state=chat.init(profile)
 const r=prompts.map(q=>chat.respond(q,state,new Date('2026-12-28T17:00:00Z'))).at(-1)
 const ids=r.cards?.map(c=>c.id)||r.liveIds||[]
 const pass=!!r.text&&(expected==='!'?!ids.length&&!r.liveOnly&&!!r.noWeb:expected==='0'?!ids.length&&/no (matching|verified|program)/i.test(r.text):expected.split(' ').sort().join(' ')===[...ids].sort().join(' '))
 return {prompts,expected,ids,text:r.text,pass}
})
console.log(results.filter(r=>r.pass).length,'/',results.length,results.filter(r=>!r.pass))
if(process.argv[3]&&process.argv[3]!=='--strict')writeFileSync(process.argv[3],JSON.stringify(results,null,2)+'\n')
if(process.argv.includes('--strict')&&!results.every(x=>x.pass))process.exitCode=1
