import {lookup} from './worker/live.mjs';
// Local private UI bridge. Never expose this process or n8n over the public internet.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import core from './web/workflow-core.js';
const host='127.0.0.1',port=8790,origin='http://'+host+':'+port;
const root=fileURLToPath(new URL('./web/',import.meta.url));
const MIME={'.wasm':'application/wasm','.mjs':'text/javascript','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8','.json':'application/json','.zip':'application/zip'};
let busy=false;
function send(res,code,value,mime='application/json'){if(res.destroyed)return;res.writeHead(code,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(Buffer.isBuffer(value)?value:JSON.stringify(value))}
createServer(async(req,res)=>{
 if(req.headers.host!==host+':'+port||req.headers.origin&&req.headers.origin!==origin){send(res,403,{error:'Local access only.'});return}
 let url;try{url=new URL(req.url,origin)}catch{send(res,400,{error:'Invalid URL.'});return}
 if(url.pathname==='/api/sources'){
  const result=await lookup(new Request(url,{method:req.method}));
  send(res,result.status,await result.json());return
 }

 if(url.pathname==='/api/workflow'&&req.method==='POST'){
  if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json')){send(res,403,{error:'Same-origin JSON requests only.'});return}
  if(busy){send(res,429,{error:'Another workflow is running.'});return}
  busy=true;const abort=new AbortController();res.on('close',()=>{if(!res.writableEnded)abort.abort()});
  try{
   const chunks=[];let bytes=0;for await(const chunk of req){bytes+=chunk.length;if(bytes>4000){send(res,413,{error:'Request too large.'});return}chunks.push(chunk)}
   let input;try{input=core.cleanInput(JSON.parse(Buffer.concat(chunks)))}catch(e){send(res,400,{error:e.message});return}
   let response;
   try{response=await fetch('http://127.0.0.1:5678/webhook/seedscout-v2',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),redirect:'error',signal:AbortSignal.any([abort.signal,AbortSignal.timeout(570000)])})}catch{throw Error('Cannot reach local n8n. Start n8n and publish the imported workflow. Ensure Ollama is running.')}
   if(!response.ok)throw Error('n8n returned HTTP '+response.status+'. Check the workflow execution log; no output accepted.');
   const payload=await response.json();const output=Array.isArray(payload)&&payload.length===1?payload[0]:payload;
   send(res,200,core.validateResult(output,input));
  }catch(e){send(res,503,{error:e.message||'Local workflow unavailable.'})}finally{busy=false}return
 }
 if(req.method!=='GET'){send(res,405,{error:'Method not allowed.'});return}
 let file;try{file=decodeURIComponent(url.pathname)}catch{send(res,400,{error:'Invalid path.'});return}
 if(file==='/')file='/index.html';
 const full=path.resolve(root,'.'+file);const type=MIME[path.extname(full)];
 if(!full.startsWith(root)||!type||file.split('/').some(p=>p.startsWith('.'))){send(res,404,{error:'Not found.'});return}
 try{send(res,200,await readFile(full),type)}catch{send(res,404,{error:'Not found.'})}
}).listen(port,host,()=>console.log('SeedScout local UI: '+origin+' (Ctrl+C to stop)'));
