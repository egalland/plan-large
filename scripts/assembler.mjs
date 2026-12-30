import {readFileSync as read, writeFileSync as write,existsSync as exists} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join,dirname} from 'node:path';
import assert from 'node:assert/strict';
import '../lib/engine.js';
process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
const dist='public/',cinema=["noce","signal","musee","gouter","souper","glace","vague","bal","lune","parc","gare","ouest","foret","cuisine","paris","ville","tokyo","rome","enluminure","envol"];
const games=["canopee","recolte","port","braquage","orbite","sousbois","siege","course","ateliers","manoir","dragons","plage","labo","abysses","torii","ring","desert","brume","ruines","concert"];
const series=["lucioles","palier","alibi","coffres","parade","promo","remparts","cosmique","lagon","salon","canyon","hopital","friche","banlieue","ravin","tournoi","vitre","festival","archipel","frontiere"];
const animation=["feutrine","bronze","arabesques","sables","riso","neons","batik","bobine","cristal","cyan","boiseries","patchwork","pastels","confettis","volutes","ceramique","laque","perles","graffiti","argile"];
const japanese=new Set(['bronze','riso','batik','cyan','pastels','volutes','laque','argile']);
const ids=[...cinema,...games,...series,...animation];
const {locate,hit,identify,tokens}=globalThis.PL;
// Ces fiches restent dans le corrigé, jamais dans les tracés envoyés au navigateur.
const cards=JSON.parse(read('catalogue/fiches.json','utf8'));
const posters=JSON.parse(read('catalogue/affiches.json','utf8'));
const hosts={
 'TMDB':['www.themoviedb.org','image.tmdb.org'],
 'TVmaze':['www.tvmaze.com','static.tvmaze.com'],
 'Commons':['commons.wikimedia.org','thumb.wikimedia.org'],
 'LaunchBox':['gamesdb.launchbox-app.com','images.launchbox-app.com','gamesdb-images.launchbox-app.com'],
 'IGDB':['www.igdb.com','images.igdb.com']
};
for(const [id,poster] of Object.entries(posters)){
 const [site,...cdns]=hosts[poster.source]||[];
 assert(cards[id]&&cdns.some(host=>poster.image.startsWith('https://'+host+'/'))&&poster.url.startsWith('https://'+site+'/'),id+' source d’affiche inconnue');
 cards[id].poster=poster;
}
// A shortcut may be shared only when the two titles belong to separate scenes.
const shared={
 ac:['recolte-papillon','port-saut'],
 mk:['course-banane','ring-chaine'],
 sf:['orbite-vrille','ring-paumes'],
 tw:['siege-armee','dragons-potions'],
 ff:['dragons-cristal','abysses-chaine'],
 sc:['orbite-cristal','ring-lame']
};
shared.ff2=shared.ff;
shared.sc1=shared.sc2=shared.sc;
export const shortcuts=Object.freeze(shared);
const exclusions={
 'patchwork-carte':['Daria la série'],
 'graffiti-crayon':['Dora la série'],
 'neons-projecteur':['X-Men The Animated Series','X-Men Animated Series','X-Men la série animée'],
 'neons-ondes':['Batman The Animated Series','Batman Animated Series','Batman la série animée'],
 'neons-toile':['Les Aventures de Peter Pan','Aventures de Peter Pan'],
 'cristal-crochet':['Les Aventures de Spider-Man','Aventures de Spider-Man'],
 'palier-parapluie':['How I Met Your Father','HIMYF','H.I.M.Y.F.'],
 'archipel-roc':['The Adventures of Tintin','Adventures of Tintin'],
 'archipel-reportage':['The Adventures of Sinbad','Adventures of Sinbad','The Adventures of Sindbad','Adventures of Sindbad','The Adventures of Merlin','Adventures of Merlin'],
 'lucioles-passage':["Ozark Netflix","Ozark série","Le Jeu de la dame Netflix"],
 'alibi-craie':["HSM la série","H la série"],
 'coffres-bateau':["Dark Netflix","Dark la série"],
 'promo-scene':["HPI la série","H la série"],
 'promo-chorale':["See la série","See série"],
 'remparts-epee':["The Adventures of Tintin","Adventures of Tintin"],
 'cosmique-cabine':["Docteur Quinn"],
 'lagon-jurassique':["Westworld","West World"],
 'salon-echiquier':["Dark Netflix"],
 'canyon-docteur':["Docteur Qui"],
 'hopital-standard':["HPI la série","HSM la série"],
 'friche-aveugles':["Glee la série"],
 'vitre-atelier':["The Lost World","Lost World"],
 'orbite-feu':["The Outer Worlds","Outer Worlds","Outer World","The Outer World","The Outer Worlds 2"],
 'recolte-livraisons':["Payday","Pay Day"],
 'braquage-masques':["Hay Day","Hayday"],
 'enluminure-dragon':['Eragon'],
 'ville-tornade':['Twisters','Twisters 2024'],
 'noce-duo':['The Untouchables','Untouchables','Les Incorruptibles'],
 'ville-landau':['Intouchables','The Intouchables','Intouchables 2011'],
 'musee-plante':['Le Professionnel','Professionnel','Le Professionel','Professionel','le professionnel 1981'],
 'gouter-ballons':['Haut','Le haut','La','Low'],
 'noce-vent':['Mary Poppins 2','Le Retour de Mary Poppins'],
 'signal-dino':['Jurassic World','Le Monde perdu'],
 'glace-velo':['La Ch’tite famille'],
 'souper-porte':['Doctor Sleep'],
 'glace-siege':['Les Bronzés','Les Bronzés 3'],
 'glace-bob':['Rocket','Rocketman']
};
// Round the hand-drawn paths at the corners, keeping pointed details.
// Pixel art keeps its staircase edges. Both pointer and glow use these vertices.
function soften(r){
 const pairs=[];
 for(let j=0;j<r.length;j+=2){
  const n=r.length,x=r[j],y=r[j+1];
  const ax=r[(j+n-2)%n]-x,ay=r[(j+n-1)%n]-y,bx=r[(j+2)%n]-x,by=r[(j+3)%n]-y;
  const lenA=Math.hypot(ax,ay),lenB=Math.hypot(bx,by);
  if(!lenA||!lenB){pairs.push(x,y);continue}
  const angle=(ax*bx+ay*by)/(lenA*lenB);
  const reach=Math.min(angle>.48?2.3:angle>-.42?6:10,Math.min(lenA,lenB)*.3);
  if(angle<-.985||reach<1.6){pairs.push(x,y);continue}
  for(const t of [0,.333,.667,1]){
    const a=reach*(1-t)*(1-t)/lenA,b=reach*t*t/lenB;
    pairs.push(Math.round((x+ax*a+bx*b)*10)/10,Math.round((y+ay*a+by*b)*10)/10);
  }
 }
 return pairs;
}
const keys=new Set(),titles=new Set(),vocab=new Map();
const all=ids.filter(id=>!process.argv.includes('--partiel')||exists('catalogue/'+id+'.txt')).map(id=>{
 const category=animation.includes(id)?'animation':series.includes(id)?'series':games.includes(id)?'jeux-video':'cinema';
 const webp=read('public/art/'+id+'.webp');
 const tag=webp.toString('ascii',12,16);
 const w=tag==='VP8X'?webp.readUIntLE(24,3)+1:tag==='VP8L'?(webp.readUInt32LE(21)&16383)+1:webp.readUInt16LE(26)&16383;
 const h=tag==='VP8X'?webp.readUIntLE(27,3)+1:tag==='VP8L'?((webp.readUInt32LE(21)>>>14)&16383)+1:webp.readUInt16LE(28)&16383;
 assert(w>=1500&&h>=840&&Math.abs(w/h-16/9)<.014,id+' dimensions '+w+'x'+h);
 const thumb=read('public/vignettes/'+id+'.webp');
 // Keep the masks, full-size illustration and thumbnail in sync across updates.
 const rev=createHash('sha256').update(webp).update(thumb).digest('hex').slice(0,16);
 const [first,...rest]=read('catalogue/'+id+'.txt','utf8').trim().split(/\r?\n\s*\r?\n/);
 const [title,style,story,tint,cover]=first.trim().split('|');
 const pixel=/pixel/i.test(style);
 const films=rest.map((raw,i)=>{
  const [label,alt,hint,why,choices,...shapes]=raw.trim().split(/\r?\n/).map(x=>x.trim());
  const [slug,answer,aliases,px,py]=label.split('|');
  const key=id+'-'+slug;
  assert(slug&&answer&&aliases&&px&&py&&alt&&hint&&why&&choices&&shapes.length>0,key);
  assert(!keys.has(key)&&!titles.has(category+':'+answer),key);
  keys.add(key);titles.add(category+':'+answer);
  const a=choices.split('|');
  assert(a.length===3&&a.every(Boolean)&&new Set(a).size===3,key+' choix');
  const paths=shapes.map(line=>{
    const coords=line.split(/[\s,]+/).map(Number);
    assert(coords.length%2===0&&coords.length>=6&&coords.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i%2?h:w)),key+' vérifie '+line.slice(0,40)+' taille '+coords.length);
    return pixel||process.argv.includes('--raw')?coords:soften(coords);
  });
  const val=paths.flat(),x=val.filter((_,i)=>!(i%2)),y=val.filter((_,i)=>i%2);
  const box=[Math.floor(Math.min(...x)),Math.floor(Math.min(...y)),Math.ceil(Math.max(...x)),Math.ceil(Math.max(...y))];
  const card=cards[key];
  assert(Number.isInteger(card?.year)&&card.year>=1890&&card.by&&card.credit&&card.poster,key+' fiche incomplète');
  const f={id:key,title:answer,aliases:[...new Set(aliases.split(';'))],subject:alt,hint,why,others:a,card,anchor:[+px,+py],box,paths};
  if(exclusions[key])f.reject=exclusions[key];
  assert(hit(f,...f.anchor),key+' ancre en dehors de la silhouette');
  for(const token of tokens(f)){
    const entry=category+':'+token;
    const other=vocab.get(entry),shortcut=category==='jeux-video'&&Object.hasOwn(shortcuts,token)&&shortcuts[token];
    assert(!other||other===key||(shortcut&&shortcut.includes(key)&&shortcut.includes(other)&&!other.startsWith(id+'-')),key+' alias en double '+entry+' '+other);
    vocab.set(entry,key);
  }
  return f;
 });
 assert.equal(films.length,10,'Dix titres dans '+id);
 for(const f of films){
  assert(locate(films,...f.anchor)===f,f.id+' superposition');
  for(const alias of [f.title,...f.aliases])assert(identify(films,alias)===f,f.id+' titre '+alias);
  for(const a of f.others)assert(identify(films,a)!==f,f.id+' accepte '+a);
 }
 const [cx,cy,mag]=cover.split(' ').map(Number);
 const total=films.reduce((t,f)=>t+f.paths.reduce((p,r)=>p+r.length/2,0),0);
 console.log(title,w,h,total+' points',films.length+' titres');
 return {id,category,...(japanese.has(id)?{anime:true}:{}),pixel,rev,name:title,style,about:story,color:tint,cover:[cx,cy,mag],w,h,src:'art/'+id+'.webp',films};
});
if(!process.argv.includes('--partiel')){
 for(const category of ['cinema','jeux-video','series','animation'])assert.equal(all.filter(s=>s.category===category).length,20);
 assert.equal(titles.size,800);
 assert.equal(Object.keys(cards).length,titles.size,'Une fiche par titre');
 if(!process.argv.includes('--raw')){
  const visuals=all.map(s=>({...s,films:s.films.map(({id,subject,anchor,box,paths})=>({id,subject,anchor,box,paths}))}));
  const keys=all.map(({id,category,films})=>({id,category,films:films.map(({id,title,aliases,hint,why,others,reject,card})=>({id,title,aliases,hint,why,others,reject,card}))}));
  write(dist+'engine.js',read('lib/engine.js'));
  write(dist+'films.js','globalThis.PL_SCENES='+JSON.stringify(visuals)+';\n');
  write('lib/titres.json',JSON.stringify(keys)+'\n');
  write('tests/data.json',JSON.stringify(all));
 }
}
export {all as scenes};
