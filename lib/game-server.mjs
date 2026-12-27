import './engine.js';
import catalogue from './titres.json' with {type:'json'};

const E = globalThis.PL;
const DAY = 86400;
const LIFETIME = 180 * DAY;
const ageLimit = now => now - LIFETIME * 1000;
const cookieName = 'pl_joueur';
const pageSize = 25;
const message = (error,status) => reply({error},status);

function reply(data,status=200,cookie=''){
 const headers=new Headers({
  'Cache-Control':'private, no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex',
 });
 if(cookie)headers.append('Set-Cookie',cookie);
 return Response.json(data,{headers,status});
}
function cookie(token,seconds=LIFETIME){
 return cookieName+'='+token+'; Path=/; Max-Age='+seconds+'; HttpOnly; Secure; SameSite=Lax';
}
function getToken(request){
 const pair=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
 const token=pair?.slice(cookieName.length+1);
 return /^[a-f0-9]{64}$/.test(token||'')?token:'';
}
function hex(bytes){return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')}
async function digest(token){
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))));
}
export function normalizeNickname(raw){
 if(typeof raw!=='string')return null;
 const nickname=raw.normalize('NFKC').trim().replace(/ +/g,' ');
 if(!/^[a-zA-Z0-9À-ÖØ-öø-ÿŒœ][a-zA-Z0-9À-ÖØ-öø-ÿŒœ _-]{1,18}[a-zA-Z0-9À-ÖØ-öø-ÿŒœ]$/.test(nickname))return null;
 const canonical=nickname.toLowerCase().replaceAll('œ','oe').replaceAll('æ','ae').replaceAll('ß','ss')
   .normalize('NFD').replace(/[\p{M} _-]/gu,'');
 if(canonical.length<3||!/[a-z]/.test(canonical)||/^(?:admin(?:istrateur)?|moderateur|planlarge|staff|support|moderation|systeme|equipeplanlarge)\d*$/.test(canonical))return null;
 return {nickname,canonical};
}
function readProgress(row){
 return E.restore(row.boards,catalogue);
}
function profile(row,progress=readProgress(row)){
 const {nickname,revision}=row;
 return {nickname,revision,...progress,answers:E.reveal(progress.boards,catalogue)};
}
async function find(db,key,now){
 if(!key)return null;
 return db.prepare('SELECT nickname,boards,points,found,game_points,game_found,revision FROM players WHERE key=? AND updated>?')
   .bind(key,ageLimit(now)).first();
}
async function ranking(db,row,now,requested,category){
 const page=Number.isSafeInteger(requested)&&requested>=0&&requested<1000000?requested:0;
 const threshold=ageLimit(now);
 // These expressions are constants. The request never supplies SQL.
 const [pts,titles]=category==='jeux-video'?['game_points','game_found']:
  category==='cinema'?['(points-game_points)','(found-game_found)']:['points','found'];
 const sort=pts+' DESC,'+titles+' DESC';
 const rows=await db.prepare(
  'SELECT nickname,'+pts+' AS score,'+titles+' AS solved,RANK() OVER (ORDER BY '+sort+') AS place FROM players '+
  'WHERE '+titles+'>0 AND updated>? ORDER BY '+sort+',canonical ASC LIMIT ? OFFSET ?'
 ).bind(threshold,pageSize+1,pageSize*page).all();
 let mine=null;
 if(row){
  const points=category==='jeux-video'?row.game_points:category==='cinema'?row.points-row.game_points:row.points;
  const found=category==='jeux-video'?row.game_found:category==='cinema'?row.found-row.game_found:row.found;
  if(found){
   const above=await db.prepare('SELECT COUNT(*) AS n FROM players WHERE updated>? AND ('+pts+'>? OR ('+pts+'=? AND '+titles+'>?))')
     .bind(threshold,points,points,found).first();
   mine={place:1+above.n,points,found,nickname:row.nickname};
  }
 }
 const list=rows.results.slice(0,pageSize).map(({nickname,score,solved,place})=>({nickname,points:score,found:solved,place}));
 return reply({rows:list,more:rows.results.length>pageSize,page,mine,category});
}
function playFree(b){
 const scene=catalogue.find(s=>s.id===b.scene);
 if(!scene)return message('Fresque inconnue.',400);
 const board=E.decode(b.board,scene);
 const result=E.move(board,scene,b);
 return reply({board,result,answers:E.reveal({[scene.id]:board},[scene])});
}
async function dispatch(request,db){
 const now=Date.now();
 const url=new URL(request.url);
 const token=getToken(request);
 const key=token?await digest(token):'';
 if(request.method==='GET'){
  const row=await find(db,key,now);
  if(url.searchParams.get('view')==='ranking'){
   const category=url.searchParams.get('category')||'all';
   if(!['all','cinema','jeux-video'].includes(category))return message('Catégorie inconnue.',400);
   return ranking(db,row,now,Number(url.searchParams.get('page')),category);
  }
  return reply({profile:row?profile(row):null});
 }
 if(request.method!=='POST')return message('Méthode refusée.',405);
 if(request.headers.get('origin')!==url.origin)return message('Origine refusée.',403);
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return message('Format attendu en JSON.',415);
 if(Number(request.headers.get('content-length'))>64000)return message('Demande trop longue.',413);
 const raw=await request.text();
 if(raw.length>64000)return message('Demande trop longue.',413);
 let b;
 try{b=JSON.parse(raw)}catch{return message('Demande invalide.',400)}
 if(!b||Array.isArray(b)||typeof b!=='object')return message('Demande invalide.',400);

 // Free play only returns feedback. No client score or guest save is ever imported into a ranked game.
 if(b.action==='free')return playFree(b);
 if(b.action==='restoreFree'){
  const progress=E.restore(raw,catalogue);
  return reply({answers:E.reveal(progress.boards,catalogue)});
 }
 const row=await find(db,key,now);
 if(b.action==='begin'||b.action==='register'){
  if(b.cookieAccepted!==true)return message('Accepte le cookie de jeu pour créer un pseudo.',400);
  const name=normalizeNickname(b.nickname);
  if(!name)return message('Choisis de 3 à 20 caractères avec au moins une lettre.',400);
  if(row)return reply({profile:profile(row),error:'Un profil existe déjà sur ce navigateur.'},409);
  if(b.action==='begin'){
   return reply({ok:true},200,cookie(hex(crypto.getRandomValues(new Uint8Array(32))),300));
  }
  if(!key)return message('Ce navigateur bloque le cookie de jeu. Autorise-le puis réessaie.',409);
  await db.prepare('DELETE FROM players WHERE updated<=?').bind(ageLimit(now)).run();
  const inserted=await db.prepare('INSERT OR IGNORE INTO players (key,nickname,canonical,updated) VALUES (?,?,?,?)')
    .bind(key,name.nickname,name.canonical,now).run();
  if(!inserted.meta.changes)return message('Ce pseudo est déjà pris.',409);
  return reply({profile:profile({nickname:name.nickname,revision:0,boards:'{}'})},201,cookie(token));
 }
 if(!row)return message('Profil introuvable. Retrouve ta partie libre ou crée un pseudo.',401);
 const stale=async()=>{
  const latest=await find(db,key,now);
  if(!latest)return message('La session a expiré.',401);
  return reply({error:'Partie actualisée depuis un autre onglet.',profile:profile(latest)},409);
 };
 if(b.revision!==row.revision)return stale();
 if(b.action==='delete'){
  if(b.confirm!==true)return message('Confirme la suppression du profil.',400);
  const deleted=await db.prepare('DELETE FROM players WHERE key=? AND revision=?').bind(key,row.revision).run();
  if(!deleted.meta.changes)return stale();
  return reply({profile:null},200,cookie('',0));
 }
 if(b.action==='rename'){
  const name=normalizeNickname(b.nickname);
  if(!name)return message('Choisis de 3 à 20 caractères avec au moins une lettre.',400);
  const changed=await db.prepare('UPDATE OR IGNORE players SET nickname=?,canonical=?,revision=revision+1,updated=? WHERE key=? AND revision=?')
    .bind(name.nickname,name.canonical,now,key,row.revision).run();
  if(!changed.meta.changes){
   if((await find(db,key,now))?.revision!==row.revision)return stale();
   return message('Ce pseudo est déjà pris.',409);
  }
  return reply({profile:profile({...row,nickname:name.nickname,revision:row.revision+1})},200,cookie(token));
 }
 if(b.action!=='play')return message('Action inconnue.',400);
 const scene=catalogue.find(s=>s.id===b.scene);
 if(!scene)return message('Fresque inconnue.',400);
 const progress=readProgress(row);
 const board=progress.boards[scene.id];
 const result=E.move(board,scene,b);
 if(result.changed){
  progress.scene=scene.id;
  progress.last[scene.category]=scene.id;
  const games=E.summary(progress.boards,catalogue,'jeux-video');
  const changed=await db.prepare('UPDATE players SET boards=?,points=?,found=?,game_points=?,game_found=?,revision=revision+1,updated=? WHERE key=? AND revision=?')
   .bind(JSON.stringify(progress),E.total(progress.boards),E.solvedCount(progress.boards),games.points,games.found,now,key,row.revision).run();
  if(!changed.meta.changes)return stale();
  row.revision++;
 }
 return reply({board,revision:row.revision,result,answers:E.reveal({[scene.id]:board},[scene])},200,result.changed?cookie(token):'');
}

export async function gameAPI(request,db){
 try{return await dispatch(request,db)}
 catch(error){
  if(error instanceof RangeError)return message(error.message,400);
  return message('Connexion au jeu interrompue. Réessaie dans un instant.',503);
 }
}
