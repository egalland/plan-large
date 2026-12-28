import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gameAPI} from '../lib/game-server.mjs';
import {openDB} from '../scripts/sqlite.mjs';
import films from '../lib/titres.json' with {type:'json'};

const pages='https://egalland.github.io';
const original='https://plan-large.emmanuel-galland117.chatgpt.site';
const endpoint=original+'/api/game';
function setup(t){
 const db=openDB();
 t.after(()=>db.close());
 return async (headers={},body=null,query='')=>{
  const request=new Request(endpoint+query,{headers:{origin:pages,'content-type':'application/json',...headers},
   method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
  const response=await gameAPI(request,db);
  const c=response.headers.get('set-cookie')||'';
  return {status:response.status,headers:response.headers,data:await response.json(),cookie:c.split(';')[0],full:c};
 };
}

test('Prévol limité à GitHub Pages et aux requêtes du jeu',async()=>{
 const ask=(origin=pages,method='POST',fields='Content-Type, X-Plan-Session')=>gameAPI(new Request(endpoint,{method:'OPTIONS',headers:{
  Origin:origin,'Access-Control-Request-Method':method,'Access-Control-Request-Headers':fields
 }}));
 for(const response of [await ask(),await ask(pages,'GET','x-plan-session')]){
  assert.equal(response.status,204);
  assert.equal(response.headers.get('access-control-allow-origin'),pages);
  assert.equal(response.headers.get('access-control-allow-credentials'),'true');
  assert.match(response.headers.get('vary'),/Origin/);
 }
 for(const response of [await ask('null'),await ask('http://egalland.github.io'),await ask('https://egalland.github.io.invalid'),
  await ask('https://autre.github.io'),await ask(pages,'DELETE'),await ask(pages,'POST','Content-Type, Authorization')]){
  assert.equal(response.status,403);
  assert.equal(response.headers.has('access-control-allow-origin'),false);
 }
});

const player={nickname:'Studio Bleu',cookieAccepted:true};
const begin={...player,action:'begin'},register={...player,action:'register'};
const film=films[1].films[0];
const move={action:'play',scene:films[1].id,film:film.id,guess:film.title,move:'answer',revision:0};

test('Un classement commun, deux cookies HttpOnly isolés, reprise et suppression',async t=>{
 const call=setup(t);
 const site=await call({origin:original},begin);
 assert.match(site.full,/^pl_joueur=.+HttpOnly; Secure; SameSite=Lax/);
 const local={origin:original,cookie:site.cookie};
 assert.equal((await call(local,register)).status,201);
 const remote=await call({cookie:site.cookie},begin);
 assert.equal(remote.headers.get('access-control-allow-origin'),pages);
 assert.equal(remote.headers.get('access-control-allow-credentials'),'true');
 assert.match(remote.full,/^__Host-plan-large-pages=[0-9a-f]{64}; Path=\/; Max-Age=300; HttpOnly; Secure; SameSite=None; Partitioned/);
 assert.deepEqual(remote.data,{ok:true});
 const request={cookie:remote.cookie};
 assert.equal((await call(request,register)).status,409);
 assert.equal((await call(request,{...register,nickname:'Studio Vert'})).status,201);
 assert.equal((await call(request,move)).data.revision,1);
 assert.equal((await call(local,null,'?view=ranking')).data.rows[0].nickname,'Studio Vert');
 assert.equal((await call(request)).data.profile.revision,1);
 for(const headers of [{cookie:site.cookie},{cookie:site.cookie.replace('pl_joueur=','__Host-plan-large-pages=')},
  {origin:original,cookie:remote.cookie},{origin:original,cookie:remote.cookie.replace('__Host-plan-large-pages=','pl_joueur=')}]){
  assert.equal((await call(headers)).data.profile,null);
 }
 assert.equal((await call({...request,origin:'https://autre.github.io'},move)).status,403);
 const deleted=await call(request,{action:'delete',revision:1,confirm:true});
 assert.match(deleted.full,/Max-Age=0.+Partitioned/);
 assert.equal((await call(request)).data.profile,null);
 assert.equal((await call(local)).data.profile.nickname,player.nickname);
});

test('Le refus de cookies ne crée aucun profil avant le choix explicite de la session temporaire',async t=>{
 const call=setup(t);
 const denied=await call({},register);
 assert.equal(denied.status,409);
 assert.equal(denied.data.blocked,true);
 assert.equal((await call({'X-Plan-Session':'bad'},register)).status,400);
 const tab={'X-Plan-Session':'b'.repeat(64)};
 assert.equal((await call(tab,{...register,cookieAccepted:false})).status,400);
 assert.equal((await call(tab,register)).status,201);
 assert.equal((await call(tab,move)).cookie,'');
 assert.equal((await call(tab)).data.profile.nickname,player.nickname);
 assert.equal((await call({...tab,origin:original})).data.profile,null);
 assert.equal((await call({})).data.profile,null);
 const now=Date.now;
 try{
  Date.now=()=>now()+13*3600000;
  assert.equal((await call(tab)).data.profile,null);
 }finally{Date.now=now}
});
