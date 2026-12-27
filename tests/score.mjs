import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gameAPI,normalizeNickname} from '../lib/game-server.mjs';
import {openDB} from '../scripts/sqlite.mjs';
import films from '../lib/titres.json' with {type:'json'};

const E=globalThis.PL, first=films[0],film=first.films[0];
function session(db){
 let token='',rev=0;
 async function call(data,url='',origin='https://test.local',format='application/json'){
  const headers={'content-type':format,origin,cookie:token};
  const req=new Request('https://test.local/api/game'+url,{method:data?'POST':'GET',headers,...(data?{body:JSON.stringify(data)}:{})});
  const response=await gameAPI(req,db);
  const c=response.headers.get('set-cookie');
  if(c)token=c.split(';')[0];
  const d=await response.json();
  if(d.revision!==undefined)rev=d.revision;
  if(d.profile)rev=d.profile.revision;
  return {d,c,status:response.status};
 }
 async function create(nickname){
  const payload={nickname,cookieAccepted:true};
  assert.equal((await call({action:'begin',...payload})).status,200);
  return call({action:'register',...payload});
 }
 const play=(move='answer',guess=film.title,f=film,s=first,extras={})=>call({action:'play',scene:s.id,film:f.id,move,guess,revision:rev,...extras});
 const ranking=(page=0,category='all')=>call(null,'?view=ranking&page='+page+'&category='+encodeURIComponent(category));
 return {call,create,play,ranking,rev:()=>rev};
}
function database(t){const db=openDB();t.after(()=>db.close());return db}

test('pseudo unique, accord explicite, cookie vérifié, aucune session créée en partie libre',async t=>{
 const db=database(t),a=session(db),b=session(db);
 assert.deepEqual((await a.call()).d,{profile:null});
 const signup={nickname:'Écran 42',action:'begin'};
 for(const value of [false,null,undefined,'true',1])assert.equal((await a.call({...signup,cookieAccepted:value})).status,400);
 assert.equal((await a.call({...signup,action:'register',cookieAccepted:true})).status,409);
 assert.equal((await a.call({...signup,cookieAccepted:true},'','https://invalid.test')).status,403);
 assert.equal((await a.call(signup,'','https://test.local','text/plain')).status,415);
 for(const name of ['zz','007','administrateur','Plan Large','<img x>','a..b','🙃','a 1','nom'.repeat(10)])assert.equal(normalizeNickname(name),null);
 const free=await a.call({action:'free',scene:first.id,film:film.id,move:'answer',guess:film.title});
 assert.equal(free.d.result.delta,100);assert.equal(free.c,null);
 const reg=await a.create('Écran 42');assert.equal(reg.status,201);
 for(const attribute of ['Secure','SameSite=Lax','HttpOnly','Max-Age=15552000'])assert.ok(reg.c.includes(attribute));
 assert.equal((await b.create('ECrAn-42')).status,409);
 assert.deepEqual((await a.ranking()).d.rows,[]);
 assert.equal((await a.play('choice')).status,400);
 assert.equal((await b.play()).status,401);
 const state=(await a.call()).d.profile;
 assert.deepEqual(state.answers,{});assert.equal(E.total(state.boards),0);
 assert.equal(state.nickname,'Écran 42');assert.equal(state.revision,0);
});

test('une seule facturation des aides, erreurs écrites et QCM, pas de double score',async t=>{
 const db=database(t),a=session(db);
 await a.create('Alpha');
 assert.equal((await a.play('answer','....')).status,400);
 const one=await a.play('hint');
 assert.equal(one.d.result.delta,-20);assert.equal(one.d.answers[film.id].hint,film.hint);
 assert.equal(one.d.answers[film.id].title,undefined);
 assert.equal((await a.play('hint')).d.result.delta,0);
 assert.equal((await a.play('answer','Paris Texas')).d.result.delta,-10);
 const four=await a.play('choices');
 assert.equal(four.d.result.delta,-40);
 assert.equal(four.d.answers[film.id].options.length,4);
 assert.equal((await a.play('choices')).d.result.delta,0);
 assert.equal((await a.play('choice',film.others[2])).d.result.delta,-10);
 assert.equal((await a.play('choice',film.others[2])).d.result.delta,0);
 const done=await a.play('choice',film.title,film,first,{points:20000,boards:{},board:E.fresh()});
 assert.equal(done.d.result.delta,20);
 assert.equal((await a.play()).d.result.delta,0);
 assert.equal((await a.play('hint')).d.result.delta,0);
 assert.equal(E.total((await a.call()).d.profile.boards),20);
 for(const f of first.films.slice(1))assert.equal((await a.play('answer',f.title,f)).d.result.delta,100);
 const summary=(await a.ranking()).d;
 assert.deepEqual(summary.mine,{nickname:'Alpha',points:920,found:10,place:1});
 assert.deepEqual(summary.rows,[summary.mine]);
 assert.equal(JSON.stringify(summary).includes('key'),false);
 assert.equal(JSON.stringify((await a.call()).d).includes('Paris Texas'),false);
});

test('onglets concurrents, classement partagé, égalités, changement et suppression du pseudo',async t=>{
 const db=database(t),a=session(db),b=session(db),c=session(db);
 for(const [client,name] of [[a,'Azul'],[b,'Bravo'],[c,'Cadet']])assert.equal((await client.create(name)).status,201);
 const [x,y]=await Promise.all([a.play(),a.play()]);
 assert.deepEqual([x.status,y.status].sort(),[200,409]);
 await b.play();
 await c.play('hint');await c.play();
 assert.deepEqual((await a.ranking()).d.rows.map(p=>p.place),[1,1,3]);
 assert.equal((await c.ranking()).d.mine.place,3);
 assert.equal((await b.call({action:'rename',revision:b.rev(),nickname:'Azul'})).status,409);
 assert.equal((await b.call({action:'rename',revision:b.rev(),nickname:'Bistro'})).d.profile.nickname,'Bistro');
 assert.equal((await a.call({action:'delete',revision:a.rev()})).status,400);
 const res=await a.call({action:'delete',revision:a.rev(),confirm:true});
 assert.equal(res.status,200);assert.ok(res.c.includes('Max-Age=0'));
 assert.equal((await a.call()).d.profile,null);
 assert.equal((await c.ranking()).d.mine.place,2);
 assert.equal((await session(db).create('Azul')).status,201);
});

test('un score plancher à zéro laisse le film et la fresque accessibles',async t=>{
 const a=session(database(t));await a.create('Plancher');
 for(let i=0;i<15;i++)assert.equal((await a.play('answer','Impossible')).d.result.delta,i<10?-10:0);
 assert.equal((await a.play('hint')).d.result.delta,0);
 assert.equal((await a.play()).d.result.delta,0);
 assert.equal((await a.ranking()).d.mine.found,1);
});

test('les 400 titres peuvent être résolus avec 40 000 points et les 1 200 mauvaises propositions sont refusées',async t=>{
 const a=session(database(t));await a.create('Projection');
 let n=0;
 for(const scene of films)for(const f of scene.films){
  for(const other of f.others){
    const negative=E.move(E.fresh(),scene,{film:f.id,move:'answer',guess:other});
    assert.equal(negative.type,'wrong',f.id+' '+other);
  }
  const p=await a.play('answer',f.title,f,scene);
  assert.equal(p.d.result.delta,100);
  assert.equal(p.d.answers[f.id].title,f.title);
  n++;
 }
 const data=(await a.ranking()).d;
 assert.equal(data.mine.points,40000);assert.equal(data.mine.found,n);assert.equal(n,400);
 const saved=(await a.call()).d.profile;
 assert.equal(E.total(saved.boards),40000);
 assert.deepEqual(saved.last,{cinema:'envol','jeux-video':'concert'});
 for(const key of ['cinema','jeux-video']){
  const board=(await a.ranking(0,key)).d;
  assert.equal(board.mine.found,200);assert.equal(board.mine.points,20000);
  assert.deepEqual(board.rows,[board.mine]);
  assert.deepEqual(E.summary(saved.boards,films,key),{points:20000,found:200,max:200});
 }
});

test('pagination et rang personnel au-delà de la première page',async t=>{
 const db=database(t);let last;
 for(let n=0;n<27;n++){
  const p=session(db);
  await p.create('Joueur'+(100+n));
  if(n===26)await p.play('hint');
  await p.play();
  last=p;
 }
 const r=(await last.ranking()).d;
 assert.equal(r.rows.length,25);assert.equal(r.more,true);assert.equal(r.mine.place,27);
 const next=(await last.ranking(1)).d;assert.equal(next.rows.length,2);assert.equal(next.more,false);
});

test('l’ancienne partie cinéma reste intacte quand on rejoint la série jeux vidéo',async t=>{
 const db=database(t),a=session(db),b=session(db),c=session(db);
 const intro=films.find(s=>s.id==='canopee'),firstGame=intro.films[0];
 await a.create('Ancienne salle');await b.create('Manette');await c.create('Mixte');
 // Reproduce a v3 save, with no games yet and the old cinema-only score.
 const movie=E.fresh();movie.done.push(film.id);
 const original=JSON.stringify({scene:first.id,boards:{[first.id]:movie}});
 await db.prepare('UPDATE players SET boards=?,points=100,found=1 WHERE nickname=?').bind(original,'Ancienne salle').run();
 const prev=(await a.call()).d.profile;
 assert.deepEqual(prev.boards[first.id],movie);
 assert.deepEqual(prev.boards.canopee,E.fresh());
 assert.equal((await a.ranking(0,'cinema')).d.mine.points,100);
 assert.equal((await a.ranking(0,'jeux-video')).d.mine,null);
 assert.equal((await a.ranking(0,'autre')).status,400);
 const move=(p,op,name)=>p.play(op,name,firstGame,intro);
 await move(a,'hint');await move(a,'answer',firstGame.title);
 await move(b,'answer',firstGame.title);
 await c.play('hint');await c.play();await move(c,'choices');await move(c,'answer',firstGame.title);
 const result=async key=>{
   const d=(await b.ranking(0,key)).d;
   assert.equal(d.category,key);
   return d.rows.map(r=>[r.nickname,r.points,r.found,r.place]);
 };
 assert.deepEqual(await result('all'),[['Ancienne salle',180,2,1],['Mixte',140,2,2],['Manette',100,1,3]]);
 assert.deepEqual(await result('cinema'),[['Ancienne salle',100,1,1],['Mixte',80,1,2]]);
 assert.deepEqual(await result('jeux-video'),[['Manette',100,1,1],['Ancienne salle',80,1,2],['Mixte',60,1,3]]);
 assert.equal((await b.ranking(0,'cinema')).d.mine,null);
 assert.equal((await b.ranking(0,'jeux-video')).d.mine.place,1);
 const current=(await a.call()).d.profile;
 assert.equal(current.scene,'canopee');assert.deepEqual(current.boards[first.id],movie);
 assert.equal(current.answers[film.id].title,film.title);assert.equal(current.answers[firstGame.id].title,firstGame.title);
 assert.deepEqual(current.last,{cinema:'noce','jeux-video':'canopee'});
});

test('la demande de restauration maximale tient même avec toutes les aides et les 400 titres',async t=>{
 const a=session(database(t)),boards={};
 for(const s of films){
  const ids=s.films.map(f=>f.id);
  boards[s.id]={done:ids,hints:ids,assisted:ids,misses:Object.fromEntries(ids.map(k=>[k,1000000])),removed:Object.fromEntries(ids.map(k=>[k,[0,1,2]]))};
 }
 const payload={action:'restoreFree',boards};
 assert.ok(Buffer.byteLength(JSON.stringify(payload))<64000);
 const res=await a.call(payload);assert.equal(res.status,200);assert.equal(Object.keys(res.d.answers).length,400);
 assert.equal((await a.call()).d.profile,null);
});
