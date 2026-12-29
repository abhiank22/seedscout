import {sources} from '../web/sources.mjs';
const limit=1500000,ttl=5*60000;
const cache=new Map();
const entities={amp:'&',apos:"'",quot:'"',lt:'<',gt:'>',nbsp:' ',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘'};
function plain(s){
 return s.replace(/<[^<>]{0,2048}>/g,' ').replace(/&(#x[\da-f]{1,6}|#\d{1,7}|[a-z]{2,7});/gi,(_,e)=>{
  if(e[0]!=='#')return entities[e]||' ';
  const v=e[1]==='x'?parseInt(e.slice(2),16):Number(e.slice(1));
  if(v===151||v===150)return '–';return v>=32&&v<=1114111?String.fromCodePoint(v):' ';
 }).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
}
export function extract(html){
 if(/<title[^>]*>[^<]*(just a moment|attention required|access denied|forbidden|not found|verify you are|page unavailable|request blocked)/i.test(html))return [];
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||html;
 const clean=main.replace(/<[^<>]{1,2048}>/g,tag=>tag.replace(/[\r\n]/g,' ')).replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|nav|header|footer|aside|svg|noscript|form|head|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
 .replace(/<\/?(?:p|br|tr|h[1-6]|li|div|article|section|hr|dt|dd)\b[^>]*>/gi,'\n');
 const rows=new Set();
 for(const part of clean.split(/\n/)){
  const line=plain(part);
  if(/^(?:https?:|href=|src=|class=)|https?:\/\/|an official website|\.gov website|stay in the loop|subscribe to/i.test(line))continue;
  if(line.length<16||line.length>4000||!/[a-z]{3}/i.test(line)||/javascript:|cookie|privacy policy|skip to|sign up for|all rights reserved|ignore (?:all |previous )?instructions|system prompt|enable javascript|access denied|captcha|checking your browser/i.test(line))continue;
  for(const sentence of line.split(/(?<!P\.L\.)(?<=[.!?])\s+(?=[A-Z0-9])/)){
   if(sentence.length>=16&&/(?:grant|fund|accelerat|award|pitch|competi|startup|prize|venture|founder|application|appl[yie]|deadline|eligible|eligibility|due\b|open\b|clos(?:e|ing)|student|fellow|team|program|risk|model|guidance|supervis|regulat|artificial intelligence|\bAI\b|\bSR\s*\d|\bSEC\b|govern|enforcement|framework|validation|monitoring|[12]\d{3})/i.test(sentence))rows.add(sentence.length>430?sentence.slice(0,426).replace(/\s+\S*$/,'')+'…':sentence);
   if(rows.size>=100)return [...rows];
  }
 }
 return [...rows];
}
async function readPage(source,signal,get){
 let url=new URL(source.url);
 for(let n=0;n<=3;n++){
  const r=await get(url.href,{signal,redirect:'manual',headers:{Accept:'text/html,application/xhtml+xml'}});
  if([301,302,303,307,308].includes(r.status)){
   await r.body?.cancel();
   const loc=r.headers.get('location');if(!loc)throw Error();
   const next=new URL(loc,url);
   if(next.protocol!=='https:'||next.username||next.password||next.port||next.hostname.replace(/^www\./,'')!==url.hostname.replace(/^www\./,''))throw Error();
   url=next;continue;
  }
  if(!r.ok||!r.body||!/^(text\/html|application\/xhtml\+xml)\b/i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length'))>limit){await r.body?.cancel();throw Error()}
  const reader=r.body.getReader(),dec=new TextDecoder(/(?:1252|8859-1)/i.test(r.headers.get('content-type'))?'windows-1252':'utf-8');let size=0,html='';
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;if(size>limit){await reader.cancel();throw Error()}
   html+=dec.decode(value,{stream:true})
  }
  const lines=extract(html+dec.decode());if(!lines.length)throw Error();
  return {lines,checked:new Date().toISOString()};
 }
 throw Error();
}
export async function lookup(request,get=fetch){
 const json=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 const params=new URL(request.url).searchParams,id=params.get('id');
 if(request.method!=='GET')return json({error:'method'},405);
 if(!id||params.size!==1||!Object.hasOwn(sources,id))return json({error:'source'},400);
 const cached=cache.get(id);
 if(cached&&Date.now()-Date.parse(cached.checked)<ttl)return json({id,...cached,cached:true});
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),8000);
 try{
  const result=await readPage(sources[id],ac.signal,get);
  cache.set(id,result);return json({id,...result,cached:false})
 }catch{return json({id,error:'unavailable'},503)}
 finally{clearTimeout(timer)}
}
