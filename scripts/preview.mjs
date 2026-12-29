import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import worker from '../worker/index.mjs';
const types={js:'text/javascript',mjs:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',json:'application/json',wasm:'application/wasm',md:'text/plain',zip:'application/zip'};
const ASSETS={async fetch(req){
 const path=new URL(req.url).pathname;
 const name=path==='/'?'index.html':path.slice(1);
 if(!/^[a-z0-9_-]+(?:\/[a-z0-9_-]+)*\.[a-z]+$/i.test(name))return new Response(null,{status:404});
 try{return new Response(await readFile('web/'+name),{headers:{'Content-Type':types[name.split('.').pop()]||'application/octet-stream'}})}
 catch{return new Response(null,{status:404})}
}};
createServer(async(req,res)=>{
 try{const r=await worker.fetch(new Request(new URL(req.url,'http://localhost'),{method:req.method}),{ASSETS});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}
 catch{res.writeHead(500);res.end()}
}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173,'0.0.0.0');
