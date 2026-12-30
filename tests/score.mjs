import {test} from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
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

test('pseudo unique, accord explicite, cookie vérifié, aucune partie sans pseudo',async t=>{
 const db=database(t),a=session(db),b=session(db);
 assert.deepEqual((await a.call()).d,{profile:null});
 const signup={nickname:'Écran 42',action:'begin'};
 for(const value of [false,null,undefined,'true',1])assert.equal((await a.call({...signup,cookieAccepted:value})).status,400);
 assert.equal((await a.call({...signup,action:'register',cookieAccepted:true})).status,409);
 assert.equal((await a.call({...signup,cookieAccepted:true},'','https://invalid.test')).status,403);
 assert.equal((await a.call(signup,'','https://test.local','text/plain')).status,415);
 for(const name of ['zz','007','administrateur','Plan Large','<img x>','a..b','🙃','a 1','nom'.repeat(10)])assert.equal(normalizeNickname(name),null);
 const free=await a.call({action:'free',scene:first.id,film:film.id,move:'answer',guess:film.title});
 assert.equal(free.status,401);assert.equal(free.c,null);
 assert.equal((await a.ranking()).status,401);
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
 assert.equal(one.d.answers[film.id].card,undefined);
 assert.equal((await a.play('hint')).d.result.delta,0);
 assert.equal((await a.play('answer','Paris Texas')).d.result.delta,-10);
 const four=await a.play('choices');
 assert.equal(four.d.result.delta,-40);
 assert.equal(four.d.answers[film.id].options.length,4);
 assert.equal(four.d.answers[film.id].card,undefined);
 assert.equal((await a.call()).d.profile.answers[film.id].card,undefined);
 assert.equal((await a.play('choices')).d.result.delta,0);
 assert.equal((await a.play('choice',film.others[2])).d.result.delta,-10);
 assert.equal((await a.play('choice',film.others[2])).d.result.delta,0);
 const done=await a.play('choice',film.title,film,first,{points:20000,boards:{},board:E.fresh()});
 assert.equal(done.d.result.delta,20);
 assert.deepEqual(done.d.answers[film.id].card,film.card);
 assert.equal(done.d.answers[film.id].card.year,2017);
 assert.equal(done.d.answers[film.id].card.poster.source,'TMDB');
 assert(!JSON.stringify(await a.ranking()).includes('image.tmdb.org'));
 assert.equal(done.d.answers[first.films[1].id],undefined);
 assert.deepEqual((await a.call()).d.profile.answers[film.id].card,film.card);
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

test('les 800 titres peuvent être résolus avec 80 000 points et les 2 400 mauvaises propositions sont refusées',async t=>{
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
  assert.deepEqual(p.d.answers[f.id].card,f.card);
  n++;
 }
 const data=(await a.ranking()).d;
 assert.equal(data.mine.points,80000);assert.equal(data.mine.found,n);assert.equal(n,800);
 const saved=(await a.call()).d.profile;
 assert.equal(E.total(saved.boards),80000);
 assert.deepEqual(saved.last,{cinema:'envol','jeux-video':'concert',series:'frontiere',animation:'argile'});
 for(const key of ['cinema','jeux-video','series','animation']){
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
 assert.deepEqual(current.last,{cinema:'noce','jeux-video':'canopee',series:'lucioles',animation:'feutrine'});
});

test('ni les anciennes commandes ni un score fourni par le navigateur ne donnent accès aux réponses',async t=>{
 const db=database(t),a=session(db),s=films.find(s=>s.id==='lucioles'),f=s.films[0];
 const forged={scene:s.id,film:f.id,move:'answer',guess:f.title,boards:{[s.id]:{done:s.films.map(f=>f.id)}},points:80000,nickname:'Fictif'};
 for(const active of [false,true]){
  if(active)assert.equal((await a.create('SérieLocale')).status,201);
  for(const action of ['free','restoreFree','anonymous','reset']){
   const res=await a.call({action,...forged});
   assert.equal(res.status,active?400:401);
   assert.equal(res.d.answers,undefined);assert.equal(res.c,null);
  }
  if(!active)for(const move of ['answer','choice','hint','choices']){
   const r=await a.call({action:'play',revision:0,...forged,move});
   assert.equal(r.status,401);assert(!r.d.result);assert(!r.d.answers);
  }
 }
 const first=await a.call({action:'play',revision:0,...forged});
 assert.equal(first.d.result.delta,100);
 assert.deepEqual((await a.ranking()).d.mine,{nickname:'SérieLocale',place:1,found:1,points:100});
 await db.prepare('UPDATE players SET updated=? WHERE nickname=?').bind(Date.now()-181*86400000,'SérieLocale').run();
 assert.equal((await a.call()).d.profile,null);
 assert.equal((await a.ranking()).status,401);
 assert.equal((await a.play()).status,401);
});
test('les anciennes colonnes et la sauvegarde restent intactes à la migration',t=>{
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());
 const path=new URL('../drizzle/',import.meta.url);
 const sql=readdirSync(path).filter(f=>f.endsWith('.sql')).sort().map(f=>readFileSync(new URL(f,path),'utf8'));
 db.exec(sql[0]);db.exec(sql[1]);
 const before=JSON.stringify({scene:'canopee',boards:{canopee:{done:['canopee-tir']}}});
 db.prepare('INSERT INTO players (key,nickname,canonical,boards,points,found,game_points,game_found,revision,updated) VALUES (?,?,?,?,?,?,?,?,?,?)')
  .run('test','Ancien profil','ancienprofil',before,100,1,100,1,7,Date.now());
 const row=db.prepare('SELECT * FROM players').get();
 db.exec(sql[2]);
 assert.deepEqual({...db.prepare('SELECT * FROM players').get()},{...row,series_found:0,series_points:0});
 db.exec(sql[3]);
 assert.deepEqual({...db.prepare('SELECT * FROM players').get()},{...row,series_found:0,series_points:0,animation_found:0,animation_points:0});
});
test('trois classements indépendants et un score général, y compris pour un profil v4',async t=>{
 const db=database(t),a=session(db),b=session(db);
 await a.create('Historique');await b.create('Nouvelle');
 const tv=films.find(s=>s.id==='lucioles'),game=films.find(s=>s.id==='canopee');
 const oldMovie=E.fresh(),oldGame=E.fresh(),g=game.films[0].id;
 oldMovie.done.push(film.id);oldMovie.misses[film.id]=1;
 oldGame.done.push(g);oldGame.assisted.push(g);
 const saved=JSON.stringify({scene:'canopee',boards:{noce:oldMovie,canopee:oldGame},last:{cinema:'noce','jeux-video':'canopee'}});
 await db.prepare('UPDATE players SET boards=?,points=150,found=2,game_points=60,game_found=1 WHERE nickname=?').bind(saved,'Historique').run();
 const read=async(p,cat)=>(await p.ranking(0,cat)).d.mine;
 assert.equal(await read(a,'series'),null);
 assert.equal((await read(a,'cinema')).points,90);
 assert.equal((await read(a,'jeux-video')).points,60);
 assert.equal((await a.play('hint','',tv.films[0],tv)).d.result.delta,-20);
 assert.equal((await a.play('answer','Stranger Thigns',tv.films[0],tv)).d.result.delta,80);
 assert.equal((await b.play('answer','Wednesday',tv.films[1],tv)).d.result.delta,100);
 const restored=(await a.call()).d.profile;
 assert.deepEqual(restored.boards.noce,oldMovie);assert.deepEqual(restored.boards.canopee,oldGame);
 assert.deepEqual(restored.last,{cinema:'noce','jeux-video':'canopee',series:'lucioles',animation:'feutrine'});
 assert.deepEqual(await read(a,'all'),{nickname:'Historique',place:1,found:3,points:230});
 assert.deepEqual(await read(a,'series'),{nickname:'Historique',place:2,found:1,points:80});
 assert.equal((await read(a,'cinema')).points,90);assert.equal((await read(a,'jeux-video')).points,60);
 assert.equal((await read(b,'series')).place,1);assert.equal((await read(b,'all')).place,2);
 assert.equal(await read(b,'jeux-video'),null);assert.equal(await read(b,'cinema'),null);
});

test('les 600 titres d’une sauvegarde v6 restent acquis quand le joueur entre au classement Animation',async t=>{
 const db=database(t),a=session(db),b=session(db);
 await a.create('Ancien cadre');await b.create('Pinceau');
 const previous=films.slice(0,60),old=E.restore(null,previous);
 for(const s of previous)old.boards[s.id].done=s.films.map(f=>f.id);
 old.scene='frontiere';
 old.last={cinema:'souper','jeux-video':'concert',series:'frontiere'};
 await db.prepare('UPDATE players SET boards=?,points=60000,found=600,game_points=20000,game_found=200,series_points=20000,series_found=200 WHERE nickname=?').bind(JSON.stringify(old),'Ancien cadre').run();
 const mine=async(p,cat)=>(await p.ranking(0,cat)).d.mine;
 const restored=(await a.call()).d.profile;
 assert.deepEqual(restored.last,{...old.last,animation:'feutrine'});
 assert.equal(restored.scene,'frontiere');
 for(const s of previous)assert.deepEqual(restored.boards[s.id],old.boards[s.id]);
 assert.equal(Object.keys(restored.boards).length,80);
 assert.equal(Object.keys(restored.answers).length,600);
 assert.ok(Object.values(restored.answers).every(answer=>answer.card?.year));
 assert.deepEqual(await mine(a,'all'),{nickname:'Ancien cadre',place:1,found:600,points:60000});
 assert.equal(await mine(a,'animation'),null);
 const board=films.find(s=>s.id==='bronze'),target=board.films.find(f=>f.id==='bronze-perles');
 assert.equal((await a.play('hint','',target,board)).d.result.delta,-20);
 assert.equal((await a.play('answer','ABC',target,board)).d.result.delta,-10);
 assert.equal((await a.play('answer','D.B.Z.',target,board)).d.result.delta,70);
 assert.equal((await b.play('answer','Dragon Ball',target,board)).d.result.delta,100);
 assert.deepEqual(await mine(a,'animation'),{nickname:'Ancien cadre',place:2,found:1,points:70});
 assert.deepEqual(await mine(b,'animation'),{nickname:'Pinceau',place:1,found:1,points:100});
 for(const c of ['cinema','jeux-video','series']){
  assert.deepEqual(await mine(a,c),{nickname:'Ancien cadre',place:1,found:200,points:20000});
  assert.equal(await mine(b,c),null);
 }
 assert.deepEqual(await mine(a,'all'),{nickname:'Ancien cadre',place:1,found:601,points:60070});
 const after=(await a.call()).d.profile;
 assert.deepEqual(after.last,{...old.last,animation:'bronze'});
 for(const s of previous)assert.deepEqual(after.boards[s.id],old.boards[s.id]);
 assert.equal(Object.keys(after.answers).length,601);
});
