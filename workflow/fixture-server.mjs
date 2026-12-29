// Development-only test double. Never include in the user runtime kit or claim inference.
import {createServer} from 'node:http';
const mode=process.env.FIXTURE_MODE||'valid';
let calls=0;
createServer(async(req,res)=>{
 if(req.url!=='/api/chat'||req.method!=='POST'){res.writeHead(404);res.end();return}
 const chunks=[];for await(const c of req)chunks.push(c);
 try{
  const body=JSON.parse(Buffer.concat(chunks)),ctx=JSON.parse(body.messages[1].content);calls++;
  let content;
  if(body.format.properties.ids){content={ids:mode==='invented'?['nonexistent-program']:ctx.candidates.slice(0,3).map(x=>x.id)}}
  else if(body.format.properties.decisions)content={decisions:ctx.selected.map((id,i)=>({id,decision:i===1?'defer':'review'}))};
  else if(body.format.properties.plans)content={plans:ctx.reviewedIds.map(id=>({id,actions:['next','source']}))};
  else throw Error('Unknown role');
  console.log('FIXTURE '+calls+' '+Object.keys(content)[0]);res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({model:'qwen3:4b',message:{content:JSON.stringify(content)},total_duration:1000000}));
 }catch(e){res.writeHead(400);res.end(e.message)}
}).listen(11434,'127.0.0.1',()=>console.log('TEST DOUBLE ONLY - no real model'));
