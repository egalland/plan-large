import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {Script, runInNewContext} from "node:vm";
import "../public/films.js";
import key from "../lib/titres.json" with {type:"json"};
import {resolve} from "node:path";
const out=resolve(process.argv[2]||"exports")+"/";
import {fileURLToPath} from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const dist='../public/';
mkdirSync(out,{recursive:true});
const read=f=>readFileSync(dist+f,'utf8');
const b64=f=>readFileSync(dist+f).toString('base64');
const scenes=globalThis.PL_SCENES;
const c=(read('style.css')+'\n'+read('layout.css')+'\n'+read('cinema.css')+'\n'+read('categories.css')+'\n'+read('entree.css')).replace(/url\('type\/([-\w]+\.(woff2?))'\)/g,(_,name,format)=>"url('data:font/"+format+";base64,"+b64('type/'+name)+"')");
const licenses=['bricolage.txt','archivo-black-OFL.txt'].map(f=>'/*\n'+read('type/'+f).replaceAll('*/','* /')+'\n*/').join('\n');
// Only decode the large drawing when it is opened. The shelf uses the same
// thumbnails as the online edition, even on a phone without a connection.
const data=Object.fromEntries(scenes.map(s=>[s.id,{src:b64(s.src),preview:b64('vignettes/'+s.id+'.webp')}]));
function linkPictures(data){
 for(const s of globalThis.PL_SCENES){
  const files=data[s.id];
  for(const name of ['src','preview']){
   let url;
   Object.defineProperty(s,name,{enumerable:true,get(){
    if(!url){
     let bytes;
     if(typeof Uint8Array.fromBase64==='function')bytes=Uint8Array.fromBase64(files[name]);
     else{
      const raw=atob(files[name]);bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
     }
     url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
     delete files[name];
    }
    return url;
   }});
  }
 }
}
const loader='('+linkPictures.toString()+')('+JSON.stringify(data)+');\n';
const game='globalThis.PL_OFFLINE=globalThis.PL_SCENES;globalThis.PL_START="animation";\n'+
  'globalThis.PL_SOUNDS='+JSON.stringify(Object.fromEntries(['juste','rate'].map(k=>[k,'data:audio/mpeg;base64,'+b64('sons/'+k+'.mp3')])))+';\n'+
  '(()=>{const key='+JSON.stringify(key)+';PL_SCENES.forEach((s,i)=>s.films.forEach((f,j)=>Object.assign(f,key[i].films[j])))})();';
const scripts=[read('icons.js'),read('films.js'),loader,game,read('engine.js'),read('game.js')].join('\n;\n');
assert(!/<\/script/i.test(scripts));
const html=read('../site/index.html').replace(/^.*<meta property="og:.*$/gm,'').replace('href="icon.svg"','href="data:image/svg+xml;base64,'+b64('icon.svg')+'"')
  .replace(/^\s*<link rel="(?:preload|stylesheet)"[^\n]*$/gm,'')
  .replace(/^\s*<script defer src=[^\n]*$/gm,'')
  .replace('</head>',()=>'<style>\n'+licenses+'\n'+c+'\n</style>\n</head>')
  .replace('</body>',()=>'<script>\n'+scripts+'\n</script>\n</body>');
assert.equal((html.match(/<script>/ig)||[]).length,1);
assert.equal((html.match(/data:font\//g)||[]).length,3);
assert(!/(?:<link|<script|<img)[^>]+(?:src|href)="(?!data:)/.test(html.split("<script>")[0]));
assert(!/url\(['"]?(?:https?:|type\/|art\/)/.test(html));
new Script(html.match(/<script>([\s\S]+?)<\/script>/)[1]);
const actual=new Map();
const mockURL={createObjectURL(blob){const url='blob:local/'+actual.size;actual.set(url,blob);return url}};
const check={URL:mockURL,atob,Blob};
runInNewContext(read('films.js')+'\n'+loader+'\n'+game,check);
assert.equal(check.PL_OFFLINE.length,80);
for(const type of ['cinema','jeux-video','series','animation'])assert.equal(check.PL_OFFLINE.filter(s=>s.category===type).length,20);
assert.equal(check.PL_OFFLINE.flatMap(s=>s.films).filter(f=>f.title&&f.hint&&f.others.length===3&&f.card?.year&&f.card.poster.image).length,800);
for(const [i,s] of check.PL_OFFLINE.entries())for(const [j,f] of s.films.entries())assert.equal(f.id,key[i].films[j].id);
for(const k of ['juste','rate'])assert.equal(check.PL_SOUNDS[k].split(',')[1],b64('sons/'+k+'.mp3'));
assert.equal(actual.size,0);
for(const [i,s] of scenes.entries()){
 const embedded=check.PL_OFFLINE[i];
 assert.deepEqual(Buffer.from(await actual.get(embedded.preview).arrayBuffer()),readFileSync(dist+'vignettes/'+s.id+'.webp'));
 assert.deepEqual(Buffer.from(await actual.get(embedded.src).arrayBuffer()),readFileSync(dist+s.src));
 assert.equal(embedded.src,embedded.src);
 assert.equal(embedded.preview,embedded.preview);
 assert.equal(actual.size,(i+1)*2);
}
assert.equal(actual.size,160);
writeFileSync(out+'Plan-Large.html',html);
assert.equal((html.match(/data:audio\/mpeg;base64/g)||[]).length,2);
console.log("HTML autonome vérifié, 80 dessins, 80 vignettes, 200 dessins animés, 200 séries, 200 jeux, 200 films, 2 bruitages et 3 polices. Taille en octets",Buffer.byteLength(html));
