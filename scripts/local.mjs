import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {gameAPI} from '../lib/game-server.mjs';
import {openDB} from './sqlite.mjs';

const root=new URL('../',import.meta.url);
mkdirSync(new URL('.local/',root),{recursive:true});
const db=openDB(fileURLToPath(new URL('.local/plan-large.sqlite',root)));
const port=Number(process.env.PORT||8787);
const base='http://127.0.0.1:'+port;
const formats={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
 svg:'image/svg+xml',woff:'font/woff',woff2:'font/woff2',webp:'image/webp',mp3:'audio/mpeg'};
const server=createServer(async (req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return res.writeHead(400).end();
  const url=new URL(req.url,'http://'+req.headers.host);
  if(url.host!==req.headers.host)return res.writeHead(400).end();
  if(url.pathname==='/api/game'){
   const parts=[];let size=0;
   for await(const part of req){
    if((size+=part.length)>64000)return res.writeHead(413).end();
    parts.push(part);
   }
   const request=new Request(url,{headers:req.headers,method:req.method,
     ...(parts.length?{body:Buffer.concat(parts)}:{})});
   const response=await gameAPI(request,db);
   res.writeHead(response.status,Object.fromEntries(response.headers));
   return res.end(Buffer.from(await response.arrayBuffer()));
  }
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
  const name=url.pathname.slice(1);
  const home=['','jeu','index.html'].includes(name);
  if(!home&&!/^(?:(?:art|type|vignettes|sons)\/)?[a-z0-9-]+\.(?:css|js|mp3|svg|woff2?|webp)$/.test(name))return res.writeHead(404).end();
  const file=home?'site/index.html':'public/'+name;
  const bytes=await readFile(new URL(file,root));
  res.writeHead(200,{'Content-Type':formats[file.split('.').pop()],'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch(e){res.writeHead(e.code==='ENOENT'?404:500).end()}
});
server.listen(port,'127.0.0.1',()=>console.log('Plan Large · '+base+'/'));
server.on('close',()=>db.close());
