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
const c=(read('style.css')+'\n'+read('layout.css')+'\n'+read('cinema.css')).replace(/url\('type\/([-\w]+\.(woff2?))'\)/g,(_,name,format)=>"url('data:font/"+format+";base64,"+b64('type/'+name)+"')");
const licenses=['bricolage.txt','archivo-black-OFL.txt'].map(f=>'/*\n'+read('type/'+f).replaceAll('*/','* /')+'\n*/').join('\n');
const data=Object.fromEntries(scenes.map(s=>[s.id,b64(s.src)]));
const loader='(() => {\n  const data='+JSON.stringify(data)+';\n'+
   '  for(const s of globalThis.PL_SCENES){\n'+
   '    const raw=atob(data[s.id]),bytes=new Uint8Array(raw.length);\n'+
   '    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);\n'+
   '    s.src=URL.createObjectURL(new Blob([bytes],{type:"image/webp"}));\n'+
   '  }\n})();\n';
const game='globalThis.PL_OFFLINE=globalThis.PL_SCENES;\n'+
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
const actual={};
const mockURL={createObjectURL(blob){actual[Object.keys(actual).length]=blob;return 'blob:local/'+Object.keys(actual).length}};
const check={URL:mockURL,atob,Blob};
runInNewContext(read('films.js')+'\n'+loader+'\n'+game,check);
assert.equal(check.PL_OFFLINE.length,20);
assert.equal(check.PL_OFFLINE.flatMap(s=>s.films).filter(f=>f.title&&f.hint&&f.others.length===3).length,200);
for(const [i,s] of check.PL_OFFLINE.entries())for(const [j,f] of s.films.entries())assert.equal(f.id,key[i].films[j].id);
for(const k of ['juste','rate'])assert.equal(check.PL_SOUNDS[k].split(',')[1],b64('sons/'+k+'.mp3'));
assert.equal(Object.keys(actual).length,20);
for(const [i,s] of scenes.entries())assert.deepEqual(Buffer.from(await actual[i].arrayBuffer()),readFileSync(dist+s.src));
writeFileSync(out+'Plan-Large.html',html);
assert.equal((html.match(/data:audio\/mpeg;base64/g)||[]).length,2);
console.log("HTML autonome vérifié, 20 dessins, 200 films, 2 bruitages et 3 polices. Taille en octets",Buffer.byteLength(html));
