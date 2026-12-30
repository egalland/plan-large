/* Scénarios du contrôleur en mémoire. Les parties de l’utilisateur restent intactes. */
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const code='globalThis.PL_SCENES=globalThis.PL_OFFLINE='+read('tests/data.json','utf8')+';\n'+['engine','icons','game'].map(n=>read('public/'+n+'.js','utf8')).join('\n;\n');
const noop=()=>{};
function game(seed=null,touch=false,noStorage=false,hash='',legacy=null,start=undefined,automatic=true){
 const nodes={},node=id=>nodes[id]||=(new El(id));
 let uid=0;
 class El {
  constructor(id){
   const flags=new Set();
   Object.assign(this,{id,children:[],dataset:{},events:{},style:{setProperty:noop},classList:{add:v=>flags.add(v),remove:v=>flags.delete(v),toggle:(v,value)=>value?flags.add(v):flags.delete(v),contains:v=>flags.has(v)},value:'',innerHTML:'',hidden:false,naturalWidth:1672,complete:true,isConnected:true});
  }
  get parentElement(){return node('parent-'+this.id)}
  get previousElementSibling(){return node('prev-'+this.id)}
  get nextElementSibling(){return node('next-'+this.id)}
  setAttribute(n,v){this[n]=v}
  getAttribute(n){return this[n]}
  removeAttribute(n){delete this[n]}
  addEventListener(type,fn){this.events[type]=fn}
  setPointerCapture(){} hasPointerCapture(){return false}
  querySelectorAll(){return []}
  querySelector(q){return node(this.id+'-'+q)}
  getBoundingClientRect(){return {width:1672,height:941,left:0,top:0,bottom:941}}
  focus(){doc.activeElement=this}
  select(){}
  append(c){this.children.push(c)}
  replaceChildren(...c){this.innerHTML='';this.children=c}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  scrollIntoView(){}
 }
 const doc=node('document');
 Object.assign(doc,{body:node('body'),documentElement:node('root'),getElementById:node,createElementNS:(_,tag)=>node(tag+(uid++))});
 const ctx={document:doc,console,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:fn=>fn(),cancelAnimationFrame:noop,scrollTo:noop,matchMedia:()=>({matches:touch}),Image:class{},
 addEventListener:noop,innerHeight:992,localStorage:{getItem:key=>{if(noStorage)throw Error('disabled');return key==='plan-large.son'?'off':key==='plan-large.progress.v5'?seed:key==='plan-large.progress.v4'?legacy:null},setItem:(key,s)=>{if(noStorage)throw Error('disabled');assert.equal(key,'plan-large.progress.v5');seed=s},removeItem:noop},
 getComputedStyle:n=>({display:n.id==='shelf'?'none':'grid'}),ResizeObserver:class{observe(){}}};
 ctx.window=ctx;
 ctx.PL_START=start;
 ctx.location={hash};
 ctx.history={replaceState(_,unused,h){ctx.location.hash=h}};
 runInNewContext(code,ctx);
 const act=(act,id=null)=>doc.events.click({target:{closest:()=>({dataset:{act,id}})}});
 const event=(x,y,n=1)=>({pointerType:touch?'touch':'mouse',clientX:x,clientY:y,pointerId:n,button:0,preventDefault:noop});
 const viewport=node('viewport').events;
 const click=(x,y)=>{const e=event(x,y);viewport.pointerdown(e);viewport.pointerup(e)};
 const type=t=>{node('title').value=t;node('title').events.input();node('guess').events.submit({preventDefault:noop})};
 const press=key=>doc.events.keydown({key,target:{closest:()=>null},preventDefault:noop});
 const register=nickname=>{
  node('alias').value=nickname;node('start').events.input();
  return node('start').events.submit({preventDefault:noop});
 };
 if(automatic&&!node('entrance').hidden)register('Spectateur');
 return {doc,node,click,act,type,press,register,viewport,event,location:ctx.location,save:()=>JSON.parse(seed),snapshot:()=>seed,scenes:ctx.PL_SCENES,html:()=>node('answer').innerHTML};
}
const esc=s=>s.replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const unsigned=game(null,false,false,'#series/lucioles',null,undefined,false);
assert.equal(unsigned.node('app').inert,true);
for(const attempt of ['','yy','999','admin','_a_','Plan Large','<img>']){
 await unsigned.register(attempt);unsigned.press('Escape');
 unsigned.act('category','jeux-video');unsigned.act('profile');unsigned.act('gallery');unsigned.act('ranking');unsigned.act('free');
 unsigned.click(...unsigned.scenes[40].films[0].anchor);
 assert(!unsigned.node('entrance').hidden);
 assert.equal(unsigned.node('app').inert,true);
 assert.equal(unsigned.node('details').children.length,0);
 assert.equal(unsigned.snapshot(),null);
}
await unsigned.register('Épisode 42');
assert.equal(unsigned.node('app').inert,false);
assert.equal(unsigned.node('entrance').hidden,true);
assert.equal(unsigned.node('cookie').required,false);
assert.equal(unsigned.node('nick').textContent,'Épisode 42');
assert.equal(unsigned.node('name').textContent,unsigned.scenes.find(s=>s.id==='lucioles').name);
unsigned.click(...unsigned.scenes[40].films[0].anchor);
assert(unsigned.html().includes('Quelle série ?'));
unsigned.type('ST');
assert.equal(unsigned.save().boards.lucioles.done.length,1);
unsigned.act('profile');assert(!/partie libre|mode classé/i.test(unsigned.node('modalBody').innerHTML));
unsigned.act('rename');unsigned.node('nickname').value='Épisode 43';unsigned.node('enrol').events.input();
await unsigned.node('enrol').events.submit({preventDefault:noop});
assert.equal(unsigned.save().nickname,'Épisode 43');
const auto=game(unsigned.snapshot(),false,false,'',null,'series',false);
assert(auto.node('entrance').hidden);
assert.equal(auto.node('nick').textContent,'Épisode 43');
assert.equal(auto.node('count').textContent,'1 / 10');
auto.act('profile');auto.act('erase');auto.act('destroy');
assert.equal(auto.node('app').inert,true);assert(!auto.node('entrance').hidden);
assert.equal(auto.node('details').children.length,0);
await auto.register('Essai 456');
assert.equal(auto.save().boards.lucioles.done.length,0);
assert.equal(auto.node('points').textContent,'0');
let rejects=0;
for(const withChoices of [false,true]){
 const g=game(null,withChoices);
 for(const [j,s] of g.scenes.entries()){
  assert.equal(g.node('name').textContent,s.name);
  assert.equal(g.node('details').children.length,10);
  assert.equal(g.doc.body.dataset.category,s.category);
  assert.equal(g.node('number').textContent,String(1+j%20).padStart(2,'0'));
  assert.equal(g.node('cat-'+s.category)['aria-pressed'],'true');
  assert.equal(g.node('count').textContent,'0 / 10');
  for(const [i,f] of [...s.films].reverse().entries()){
   const [x,y]=f.anchor;
   g.click(x,y);
   assert.equal(g.doc.activeElement.id,'title');
   assert(g.html().includes('id="guess"'));
   assert(!g.html().includes('class="discovery"'));
   assert(!g.html().includes('work-art'));
   assert(g.html().includes(j>=60?s.anime?'Titre de l’animé':'Titre du dessin animé':j>=40?'Titre de la série':j>=20?'Titre du jeu':'Titre du film'));
   assert(!g.html().includes(esc(f.hint)));
   assert(!g.html().includes(esc(f.why)));
   g.type(s.films.find(o=>o.id!==f.id).title);
   assert.equal(g.node('count').textContent,i+' / 10');
   assert(g.node('feedback').innerHTML.includes('Raté'));
   g.type('réponse fantaisiste');assert(g.node('feedback').innerHTML.includes('Raté'));rejects+=2;
   if(withChoices){
    g.act('hint');
    assert.equal(g.node('hint').textContent,f.hint);
    g.act('hint');g.act('choices');
    const choices=[...g.node('choices').innerHTML.matchAll(/data-id="(\d)"[^>]*>([^<]*)<\/button>/g)].map(t=>t[2]);
    assert.equal(choices.length,4);
    const correct=choices.indexOf(esc(f.title));assert.notEqual(correct,-1);
    for(let k=0;k<4;k++){
     if(k===correct)continue;
     g.act('pick',k);
     assert.equal(g.save().boards[s.id].done.length,i);
     rejects++;
    }
    g.act('choices');assert(g.node('choices').hidden);
    g.act('choices');assert(!g.html().includes('class="credits"'));g.act('pick',correct);
   }else g.type(f.aliases[0]);
   assert(g.html().includes(esc(f.why)),f.id);
   assert(g.html().includes(esc(f.title)),f.id);
   assert(g.html().includes('<time datetime="'+f.card.year+'">'+f.card.year+'</time>'),f.id);
   assert(!g.html().includes('class="crop"'),f.id);
   assert(g.html().includes('src="'+esc(f.card.poster.image)+'"'),f.id);
   assert(g.html().includes('href="'+esc(f.card.poster.url)+'"'),f.id);
   assert(g.html().includes(esc(f.card.by)),f.id);
   assert(g.html().includes(esc(f.card.cast?.join(', ')||f.card.genre||f.card.studio)),f.id);
   assert.equal(g.save().boards[s.id].done.length,i+1);
   g.click(...f.anchor);
   assert.equal(g.save().boards[s.id].done.length,i+1);
   if(i!==9)g.act('close');
  }
  assert(g.html().includes(j===79?'800 / 800':j%20===19?'200 / 200':'10 / 10'));
  const player=g.save().boards[s.id];
  assert.equal(player.hints.length,withChoices?10:0);
  assert.equal(player.assisted.length,withChoices?10:0);
  if(j<79)g.act(j%20===19?'other-category':'continue');
 }
 assert.equal(Number(g.node('points').textContent.replace(/\s/g,'')),withChoices?0:64000);
 const again=game(g.snapshot());
 assert.equal(again.node('count').textContent,'10 / 10');
 again.act('collection');assert(again.node('modalBody').innerHTML.includes(esc(g.scenes.at(-1).films.at(-1).title)));
 assert(!again.node('modalBody').innerHTML.includes('Recommencer'));
 assert.equal(again.save().boards.argile.done.length,10);
 assert.equal(again.save().boards.feutrine.done.length,10);
 assert.equal(again.save().boards.concert.done.length,10);
 assert.equal(again.save().boards.frontiere.done.length,10);
 assert.equal(again.save().boards.envol.done.length,10);
 assert.equal(again.save().boards.noce.done.length,10);
 again.act('gallery');assert(again.node('modalBody').innerHTML.includes('200 / 200'));
 again.act('filter-series','cinema');assert(again.node('modalBody').innerHTML.includes('200 / 200'));
 again.act('scene','signal');assert.equal(again.save().scene,'signal');
 again.act('review','signal-automate');assert(again.html().includes('Intelligence artificielle'));
 assert(again.html().includes('https://image.tmdb.org/t/p/'));
 assert(again.html().includes('Steven Spielberg')&&again.html().includes('Haley Joel Osment'));
 again.press('Escape');assert(again.node('answer').hidden);
}
const g=game(null,true),stage=g.viewport;
const groom=g.scenes.find(s=>s.id==='noce').films.find(f=>f.id==='noce-marie').anchor;
stage.pointerdown(g.event(...groom));stage.pointermove(g.event(874,312));stage.pointerup(g.event(874,312));assert(g.node('answer').hidden);
stage.pointerdown(g.event(500,500));stage.pointerdown(g.event(800,500,2));stage.pointermove(g.event(1100,500,2));stage.pointerup(g.event(1100,500,2));stage.pointerup(g.event(500,500));assert(g.node('answer').hidden);assert.equal(g.node('level').textContent,'200 %');
stage.pointerdown(g.event(...groom));stage.pointermove(g.event(812,280));stage.pointermove(g.event(818,301));stage.pointerup(g.event(818,301));
g.act('fit');assert.equal(g.node('level').textContent,'100 %');
g.click(...groom);g.type('sens de la fête');assert.equal(g.save().boards.noce.done.length,1);
const fresh=game('not json'),privateGame=game(null,false,true);
privateGame.click(...groom);privateGame.type('sens de la fete');assert.equal(privateGame.node('count').textContent,'1 / 10');
assert.equal(fresh.node('count').textContent,'0 / 10');
const keys=fresh.node('details').children[0];keys.events.focus();keys.events.keydown({key:'Enter',preventDefault:noop,stopPropagation:noop});
assert.equal(fresh.doc.activeElement.id,'title');
fresh.press('Escape');assert(fresh.node('answer').hidden);assert.equal(fresh.doc.activeElement.id,keys.id);
const legacy=JSON.parse(g.snapshot());
delete legacy.last;delete legacy.nickname;
legacy.boards=Object.fromEntries(g.scenes.slice(0,20).map(s=>[s.id,legacy.boards[s.id]]));
const two=game(null,false,false,'#jeux-video/course',JSON.stringify(legacy));
assert.equal(two.node('name').textContent,two.scenes.find(s=>s.id==='course').name);
two.act('category','cinema');assert.equal(two.node('count').textContent,'1 / 10');
assert.equal(two.location.hash,'#cinema/noce');
two.act('prev');assert.equal(two.save().scene,'envol');
two.act('category','jeux-video');assert.equal(two.save().scene,'course');
two.act('scene','canopee');two.act('prev');assert.equal(two.save().scene,'concert');
two.act('next');assert.equal(two.save().scene,'canopee');
two.act('category','cinema');assert.equal(two.save().scene,'envol');
assert.equal(two.save().boards.noce.done.length,1);
const direct=game(two.snapshot(),false,false,'#jeux-video');
assert.equal(direct.node('name').textContent,direct.scenes[20].name);
direct.click(...direct.scenes[20].films[0].anchor);direct.type('angri birds');
assert.equal(direct.node('count').textContent,'1 / 10');
assert.equal(direct.save().boards.noce.done.length,1);
assert.equal(direct.location.hash,'#jeux-video/canopee');
assert.equal(game(direct.snapshot(),false,false,'#cinema').node('name').textContent,g.scenes[19].name);
assert.equal(game(null,false,false,'',null,'jeux-video').node('name').textContent,g.scenes[20].name);
assert.equal(game(null,false,false,'#cinema/canopee').node('name').textContent,g.scenes[0].name);
const third=game(direct.snapshot(),false,false,'#series/frontiere');
assert.equal(third.save().scene,'frontiere');third.act('next');assert.equal(third.save().scene,'lucioles');
third.act('prev');assert.equal(third.save().scene,'frontiere');third.act('category','cinema');
assert.equal(third.save().scene,'envol');third.act('category','series');assert.equal(third.save().scene,'frontiere');
assert.equal(game(null,false,false,'',null,'series').node('name').textContent,g.scenes[40].name);
assert.equal(game(third.snapshot(),false,false,'#series/canopee').node('name').textContent,g.scenes[59].name);
const earlier=third.save();
delete earlier.last.animation;
for(const s of g.scenes.slice(60))delete earlier.boards[s.id];
const fourth=game(JSON.stringify(earlier),false,false,'',null,'animation');
assert.equal(fourth.node('name').textContent,g.scenes[59].name);
fourth.act('category','animation');assert.equal(fourth.save().scene,'feutrine');
assert.equal(fourth.save().boards.noce.done.length,1);
fourth.act('prev');assert.equal(fourth.save().scene,'argile');fourth.act('next');
assert.equal(fourth.location.hash,'#animation/feutrine');
fourth.act('next');assert.equal(fourth.save().scene,'bronze');
fourth.click(...g.scenes[61].films[0].anchor);
assert(fourth.html().includes('Quel animé ?'));
fourth.type('DBZ');assert.equal(fourth.node('count').textContent,'1 / 10');
fourth.act('category','cinema');assert.equal(fourth.save().scene,'envol');
fourth.act('category','animation');assert.equal(fourth.save().scene,'bronze');
assert.equal(fourth.node('count').textContent,'1 / 10');
assert.equal(game(null,false,false,'',null,'animation').node('name').textContent,g.scenes[60].name);
for(const hash of ['#animes','#dessins-animes','#animation','#dessins-animes-et-animes']){
 const guarded=game(null,false,false,hash+'/cristal',null,undefined,false);
 assert.equal(guarded.node('app').inert,true);
 guarded.click(...g.scenes[68].films[0].anchor);assert.equal(guarded.snapshot(),null);
 await guarded.register('Cartoon');
 assert.equal(guarded.save().scene,'cristal');
 assert.equal(guarded.location.hash,'#animation/cristal');
 guarded.click(...g.scenes[68].films[0].anchor);
 assert(guarded.html().includes('Quel dessin animé ?'));
 guarded.type('Frozen');assert.equal(guarded.node('count').textContent,'1 / 10');
}
assert.equal(rejects,5600);
console.log('Deux parties terminées à 800 / 800, '+rejects+' refus contrôlés. Pseudo obligatoire, reprise, effacement, zoom tactile, clavier et stockage désactivé validés.');
