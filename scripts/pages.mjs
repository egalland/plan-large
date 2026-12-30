/* Copie uniquement la partie publique. Les solutions, le serveur et les
   profils restent sur le site d’origine. Aucune suppression dans la cible. */
import {mkdir,readFile,copyFile,writeFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import '../public/films.js';

const root=fileURLToPath(new URL('../',import.meta.url));
const destination=resolve(process.argv[2]||'exports/games/plan-large');
const files=['style.css','layout.css','cinema.css','categories.css','entree.css',
 'icons.js','films.js','engine.js','game.js','icon.svg','type/archivo.woff2',
 'type/bricolage.woff','type/bricolage-bold.woff','type/archivo-black-OFL.txt',
 'type/bricolage.txt','sons/juste.mp3','sons/rate.mp3'];
assert.equal(globalThis.PL_SCENES.length,80);
for(const {id,src,films} of globalThis.PL_SCENES){
 assert.match(id,/^[a-z0-9-]+$/);
 assert.equal(src,'art/'+id+'.webp');
 assert.equal(films.length,10);
 assert.ok(films.every(f=>!f.title&&!f.aliases&&!f.hint&&!f.others&&!f.card));
 files.push(src,'vignettes/'+id+'.webp');
}
assert.equal(new Set(files).size,files.length);
for(const file of files){
 const path=join(destination,file);
 await mkdir(dirname(path),{recursive:true});
 await copyFile(join(root,'public',file),path);
}
const shell=await readFile(join(root,'site/index.html'),'utf8');
const policy="default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://static.tvmaze.com https://image.tmdb.org https://www.themoviedb.org https://thumb.wikimedia.org https://images.launchbox-app.com https://gamesdb-images.launchbox-app.com https://images.igdb.com; media-src 'self' blob:; connect-src 'self' https://plan-large.emmanuel-galland117.chatgpt.site; object-src 'none'; form-action 'self'";
const html=shell.replace('<meta charset="utf-8">','<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">\n  <meta name="referrer" content="same-origin">');
assert.ok(html.includes('Content-Security-Policy'));
assert.ok(!/(href|src)="\//.test(html));
await writeFile(join(destination,'index.html'),html);
console.log('Plan Large · '+(files.length+1)+' fichiers publics. API, solutions et profils sur le serveur.');
