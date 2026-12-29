import {lookup} from './live.mjs';
import {dukeGateway} from './duke.mjs';
import {library} from './library.mjs';
const home=/*ROOT*/null;
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/duke/'))return dukeGateway(request,env,library);
  if(path==='/api/sources')return lookup(request);
  if(!['HEAD','GET'].includes(request.method))return new Response('Method not allowed',{status:405});
  if(home&&['/','/index.html'].includes(path))return new Response(home,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
  return env.ASSETS?.fetch(request)??new Response('Not found',{status:404})
 }
};
