import '../lib/engine.js';
import {scenes,shortcuts} from '../scripts/assembler.mjs';
import assert from 'node:assert/strict';
const {PL:E}=globalThis,all=scenes.flatMap(s=>s.films);
const ts=Date.now();
let explicit=0,aliasCount=0,shortCount=0;
assert.equal(new Set(all.map(f=>f.id)).size,800);
assert.equal(new Set(all.map(f=>f.card.poster.image)).size,800,'Chaque œuvre a son propre visuel');
for(const [id,path] of [['souper-porte','/movie/694'],['signal-automate','/movie/644'],['musee-fouet','/movie/85'],['bal-piano','/movie/713'],['bal-moulin','/movie/824'],['lucioles-faille','/shows/2993/stranger-things'],['course-banane','/games/dbid/41']]){
 assert(all.find(f=>f.id===id).card.poster.url.endsWith(path),id);
}
const groups=Object.fromEntries(['cinema','jeux-video','series','animation'].map(type=>[type,scenes.filter(s=>s.category===type).flatMap(s=>s.films)]));
for(const items of Object.values(groups)){
 assert.equal(items.length,200);
 assert.equal(new Set(items.map(f=>f.title)).size,200);
}
for(const s of scenes){
 assert.equal(s.films.length,10);
 for(const f of s.films){
  const {year,by,credit,cast,voices,genre,studio}=f.card;
  assert(Number.isInteger(year)&&year>=1895&&year<=new Date().getFullYear(),f.id);
  assert(by.trim()&&credit.trim(),f.id);
  if(s.category==='jeux-video')assert(genre.trim(),f.id);
  else if(s.category==='animation'&&!voices)assert(studio.trim(),f.id);
  else assert(Array.isArray(cast)&&cast.length>=2&&cast.length<=3&&cast.every(name=>name.trim()),f.id);
  for(const a of [f.title,...f.aliases]){
   const matched=E.identify(groups[s.category],a);
   const common=s.category==='jeux-video'&&E.variants(a).find(token=>Object.hasOwn(shortcuts,token)&&shortcuts[token].includes(f.id));
   if(common)assert.equal(matched,null,'le contexte de la fresque est requis pour '+a);
   else assert.equal(matched?.id,f.id,'alias dans la liste complète '+a+' → '+matched?.id+' au lieu de '+f.id);
   assert(E.accepts(f,a.toUpperCase()));
   assert.equal(E.identify(s.films,a)?.id,f.id);
   assert.equal(E.identify(s.films,' '+a.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/ +/g,'   ')+' ! ')?.id,f.id,a);
   aliasCount++;
  }
  for(const a of f.others){
    assert(!E.accepts(f,a),'alternative confondue '+a);
  }
  for(const a of f.reject||[])assert(!E.accepts(f,a),'autre film accepté '+a);
  for(const a of E.tokens(f).filter(n=>n.length<=3)){
   const wrong=[...'zqxwvt'].map(k=>a.slice(0,-1)+k).find(v=>!E.tokens(f).includes(v));
   assert.ok(wrong,'un sigle invalide de contrôle pour '+a);
   assert.equal(E.accepts(f,wrong),false,'sigle approximatif '+wrong);
   shortCount++;
  }
 }
}
for(const [token,ids] of Object.entries(shortcuts)){
 const hits=groups['jeux-video'].filter(f=>E.accepts(f,token));
 assert.deepEqual(hits.map(f=>f.id).sort(),[...ids].sort());
 assert.equal(new Set(hits.map(f=>f.id.split('-')[0])).size,hits.length);
}
for(const type of ['jeux-video','series','animation'])for(const f of groups[type]){
 for(const o of groups[type])if(f!==o)assert(!E.accepts(f,o.title),f.title+' accepte '+o.title);
}
for(const type of ['series','animation'])for(const f of groups[type])for(const alt of f.aliases){
 for(const other of groups[type])if(other!==f)assert(!E.accepts(other,alt),other.title+' accepte '+alt+' ('+f.title+')');
}
const cases={
 'riso-famille':['Spy x Family','Spy × Family','spy family','SXF'],
 'riso-seau':['Ranma 1/2','Ranma ½','Ranma un demi'],
 'riso-pyramide':['YGO','Yu Gi Oh'],
 'boiseries-tampon':['Astérix','Astérix et Obélix','les douze travaux','12 travaux'],
 'batik-bains':['Chihiro','Spirited Away'],
 'neons-egouts':['TMNT','Tortues ninja'],
 'laque-cle':['Sakura','Cardcaptor Sakura','CCS'],
 'cyan-banane':['Steins;Gate','Steins Gate','SG'],
 'cyan-prise':['Evangelion','NGE'],
 'argile-cercle':['FMA','FMAB','Full metal alchemist'],
 'argile-tour':['Sword Art Online','S.A.O.'],
 'argile-plat':['Gloutons et Dragons','Dungeon Meshi'],

 'feutrine-pupitre':['inside out','Vice-vérsa','le dessin animé vice versa'],
 'feutrine-portes':['monstres & cie','monstres et compagnie','Monsters Inc.'],
 'feutrine-pousse':['WALL•E','Walle','Wall-E','wall.e'],
 'bronze-perles':['D.B.Z.','le manga dragon ball','l’animé Dragon Ball Z','DragonballZ'],
 'bronze-spirale':['Naruto','Naruto Shippuuden','Naruto Shipudden'],
 'bronze-canne':['HxH','H × H','Hunter X Hunter','Hunter Hunter'],
 'bronze-bandeau':['jjk','Jujutsu Kaisen','Jujutsu kaisen'],
 'bronze-etoile':['Jojo','JJBA','jojo’s bizarre adventure'],
 'cristal-givre':['frozen','Reine des neiges','La reine des neiges !'],
 'cristal-lampe':['aladin','Aladdin'],
 'cristal-rouet':['Sleeping Beauty','La belle au bois dorman'],
 'confettis-traineau':['monsieur Jack','l’étrange Noël de Mr Jack','Nightmare Before Christmas'],
 'confettis-secours':['BH6','Big Hero Six','les nouveaux héros'],
 'confettis-spirale':['Vaïana','Moana','Vaiana la légende du bout du monde'],
 'confettis-flamme':['encanto','la famille madrigal'],
 'sables-bride':['Spirit','Spirit l’étalon des plaines'],
 'sables-gland':['L age de glace','Ice Age'],
 'sables-radeau':['Zootopia','zootopie','zootropolis'],

 'lucioles-faille':['Stranger Thigns','Stranger things','Stranger Thing','ST','la série stranger things'],
 'lucioles-archet':['Wednesday','Mercredi Addams','mercerdi'],
 'lucioles-grimoire':['Charmde','charmed'],
 'lucioles-enquete':['X.FILES','aux frontieres du reel','The X-Files'],
 'lucioles-duel':['Buffy','Buffy the Vampire Slayer'],
 'palier-parapluie':['HIMYM','H.I.M.Y.M.','How i met your mother'],
 'palier-papier':['the office','The Office US'],
 'palier-savants':['TBBT','big bang theory'],
 'palier-insigne':['B99','Brooklyn 99'],
 'palier-taxi':['Fresh Prince of Bel Air','prince de bel air'],
 'alibi-craie':['H.P.I.','Haut potentiel intellectuel'],
 'alibi-machine':['Murder She Wrote'],
 'coffres-billets':['Money Heist','Casa de papel'],
 'coffres-avocat':['BCS','better call saul'],
 'parade-poulet':['family guy','Les griffins'],
 'parade-coquille':['spongebob','Bob l eponge'],
 'promo-terrain':['One Tree Hill','les freres scott'],
 'remparts-couronne':['G.O.T.','Le trône de fer','Game of Thrones'],
 'remparts-dragons':['HOTD'],
 'cosmique-cabine':['Dr Who','Doctor Who'],
 'cosmique-seuil':['Stargate','SG-1'],
 'lagon-carlingue':['lost','les disparus'],
 'lagon-nageoires':['H2O','H20','h2o just add water'],
 'lagon-bracelets':['Hawaii Five-0','Hawaï 5-0'],
 'salon-echiquier':['Le jeu de la dame','The Queen’s Gambit'],
 'salon-gazette':['Bridgerton'],
 'canyon-convoi':['1883'],
 'hopital-standard':['H','h','H.','la série H'],
 'hopital-pompier':['9-1-1','911'],
 'hopital-canne':['House M.D.','Dr House'],
 'friche-grille':['TWD','walking dead'],
 'friche-orbite':['les cent','100','the 100'],
 'friche-spores':['T.L.O.U.','last of us'],
 'banlieue-cristaux':['Breaking Bad','brekaing bad'],
 'ravin-forge':['Rings of Power','anneaux de pouvoir'],
 'tournoi-geant':['SNK','attack on titan'],
 'vitre-traversee':['Squid Game','squid games'],
 'vitre-portail':['3%','trois pour cent','3 pourcent'],
 'vitre-paniers':["The Handmaid's Tale",'Servante ecarlate'],
 'festival-mistral':['PBLV'],
 'festival-graal':['Kaamelott','Kamelott'],
 'archipel-roc':['les aventures de sinbad','sindbad'],
 'archipel-reportage':['The Adventures of Tintin','Tintin'],
 'frontiere-identite':['the bureau','bureau des legendes'],
 'frontiere-voiture':['K2000','Knight rider'],
 'frontiere-heure':['24','24h chrono'],
 'port-saut':['A.C.',"Assassin's Creed IV",'AC','AC IV','AC4','black flag'],
 'recolte-papillon':['ac','AC NH','New horizons'],
 'ring-chaine':['MK','M.K.'],
 'ring-lame':['SC2','Soul Calibur'],
 'orbite-cristal':['SC','SC II'],
 'dragons-cristal':['FF','FF7','FF VII','FF7 Rebirth'],
 'dragons-cri':['TES V','Skyrim','The Elder Scrolls'],
 'dragons-de':['BG3','BG III'],
 'torii-nuage':['Wukong','black myth'],
 'manoir-crochet':['DbD','dead by day light'],
 'concert-cubes':['Beat Sabre','Beat Saber VR'],
 'canopee-tuyau':['mario','Super mario bross','Mario bros','SMB','Super Mario'],
 'canopee-tourbillon':['crash','crash bandicot'],
 'canopee-anneaux':['sonic','Sonic 2'],
 'recolte-etoile':['Stardew Valey','Stardew Valley'],
 'recolte-livraisons':['Hayday','Hay Day'],
 'braquage-masques':['Pay Day','PAYDAY 2'],
 'braquage-vol':['GTA V','G.T.A.','G.T.A. V','GTA','grand theft auto 5','c’est le jeu GTA'],
 'orbite-analyse':['N.M.S.','No Man Sky'],
 'orbite-feu':['outer wilds'],
 'sousbois-musique':['Zelda','The legend of zelda','BOTW','TOTK','O.O.T.','zelda oot'],
 'sousbois-capture':['Pokemon','Pokémon'],
 'course-banane':['Mario kart','mariokart','MK','MK8D','MK Wii'],
 'ateliers-pioche':['Minecraft','mine craft','minecraf'],
 'manoir-nuit':['FNAF'],
 'labo-pieddebiche':['HL','HL 2','Half Life'],
 'labo-cle':['Ratchet et Clank','ratchet & clank','Rachet Clank'],
 'desert-carton':['M.G.S.','metal gear','MGS V'],
 'dragons-potions':['Witcher','The Witcher 3'],
 'ring-paumes':['Street Fighter','Street Fighter II'],
 'plage-turbo':['rocket league','RL'],
 'concert-tapis':['DDR','Dance Dance Revolution'],
 'envol-cavale':['Catch me if you can','arrete moi si tu peu','AMSTP'],
 'enluminure-anneau':['S.D.A.','LOTR','Le retour du roi'],
 'enluminure-lettre':['HP','Harry Poter','L école des sorciers'],
 'enluminure-rapieres':['les 3 mousquetaires','D’Artagnan'],
 'noce-marie':['Le sens de la fete','sens de la fête','Le sens de la fate','C’est la vie','le sens de la fet'],
 'noce-vent':['Mary popins','Marie Popins','Marry Popins','mary poppins','mary-poppins','mary poppnis'],
 'noce-chef':['Ratattouille','Ratatoiulle','RATATOUILLE !','ratatouile','ratatoulle'],
 'noce-tour':['Le diner des cons','Le dîner de con','Diner de cons','lddc'],
 'noce-photo':['Amelie','amélie poulain','amelie poulin','Le fabuleu destin d amelie poullain','AMÉLIE POULAIN','amelie poulian'],
 'noce-duo':['Intouchable','Intouchables','Les intouchables'],
 'noce-taxi':['taxi','TAXI 1','Taxi I','TAXI !','TaxI.','Txai'],
 'noce-sifflet':['Gendarme de St Trop','le gendarme de st tropez','Les gendarmes','cruchot'],
 'signal-velo':['ET','E.T.','E T','E.T','é.t.','et','Extraterrestre','extra terrestre','L’Extra Terrestre','E.T l\'extra terrestre','ET l’Extraterrestre','E T extraterrestre','ET de Spielberg','E T de Steven Spielberg','E.T. the extra-terrestrial','E.T. L’Extra-Terrestre','extraterrstre'],
 'signal-automate':['I A','i.a.','IA','AI','A.I.','A-I','intelligence artificielle','Inteligence artificiel','A.I. Intelligence Artificielle','IA de Spielberg','IA DE STEVEN SPIELBERG','IA intelligence artificielle de Spielberg','artificial intelligence','intelligence artificiele','ia 2001','A I Artificial Intelligence'],
 'signal-orgue':['Rencontre du 3ème type','rencontres du 3e type','rencontre du 3ieme type','rencontre du 3 type','Close encounters','CE3K','R3T'],
 'signal-horloge':['BTTF','b.t.t.f.','R.V.L.F.','Retour ver le futur','retour vers le future','Back to the Future','Retour vers le Futur I'],
 'signal-jaune':['5e élément','cinquieme element','le 5 élément','Le 5ème élément','Le 5eme element','Le 5ieme element','the fifth element'],
 'signal-dino':['Jurassik Park','Jurassic parc','JP','J.P.','jurasic park'],
 'signal-agents':['MIB','M.I.B.','m i b','men in black','man in black'],
 'signal-requin':['Jaws','les dents de la mere','les dent de la mer'],
 'signal-aspirateur':['S.O.S. Fantomes','Ghost busters','Ghostbuster','Sos fantome'],
 'musee-fil':['Mission impossible','mission imposible','M.I.','MI','mi 1'],
 'musee-monument':['Mission Cléopâtre','mission cleopatre','Mission Cleopâtre','Asterix Obelix Mission Cleopatre','Astérix & Obélix Mission Cléopâtre','Astérix et Obélix : Mission Cléopâtre','Asterix mission cleopatre','mission cleopatra','mission cleopatre!','mission cléoptare','Mission Cleopatre','mission clopatre','mission cleoptr','AOMC','asterix obelix mission cleopatr'],
 'musee-toile':['da vinci code','le da vinci code','DaVinci Code','davincci code','code da vinci'],
 'musee-fouet':['Indiana Jones','Indy','Indiana Jones 1','Indiana Jones et les aventuriers de l arche perdue','l arche perdue','Les Aventuriers de l’Arche Perdue'],
 'musee-plante':['Leon','Léon','Leon le pro','Léon le professionnel','The Professional','leon the professional'],
 'gouter-ballons':['Là-Haut','Lahaut','Up','là haut','la haut'],
 'gouter-pomme':['Blanche Neige','Blanche neige et les 7 nains','blanche neige et les sept nains','Blanche-neige et les 7 nain','snow white'],
 'gouter-nez':['pinnochio','pinocio','Pinochio'],
 'souper-priere':['L exorciste','exorciste','the exorcist'],
 'souper-porte':['The Shining','Shinning','le shining'],
 'souper-taille':['Edward','Edouard aux mains d argent','Edward scissorhands'],
 'souper-sang':['Carrie','Carrie au bal du diable'],
 'glace-bob':['Rasta rocket','Rasta Roquette','Cool Runnings','Rasta roket'],
 'glace-siege':['Les bronzes font du ski','Les bronzés 2','les bronzes II','Les bronzes au ski'],
 'glace-velo':['bienvenue chez les chtis','Bienvenue chez les ch’tis','les ch tis','Ch’ti','Chtis'],
 'glace-interview':['Un jour sans fin','Jour de la marmotte','Le jour de la marmotte','Groundhog day'],
 'glace-boule':['Lebowski','Big Lebowsky','The Big Lebowski'],
};
let issues=0;
for(const [id,guesses] of Object.entries(cases)){
 const scene=scenes.find(s=>id.startsWith(s.id+'-'));
 for(const guess of guesses){
   const f=E.identify(scene.films,guess);
   if(f?.id!==id){console.log('Échec',guess,'→',f?.id||'aucun','attendu',id);issues++}
   explicit++;
 }
}
const negatives=['','!!!',' ',null,undefined,'le','film','la','films','a','e','iaa','i','aii','a1','I B','EA','ep','ee','A.B.','b','e.t.2','A.I. 2','Q.I.','IA 2','A.I.0','MTB','M.I.B. II','Men in black 2','Jurassic world','Jurassic Park 2','Jurassic Park III','Le Monde Perdu','Jaws 2','Super 8','Batman','Le Roi Lion','Léon 2','Le Professionnel','Professionnel','Cléopâtre','Mission','Impossible','Cleopatra','Astérix aux jeux olympiques','Astérix et les Vikings','Obelix contre Cesar','Futur','Titanic','Les bronzés','Taxi 2','Taxi II','Taxi 5','Taxi Driver','TAX','TxiA','Le Retour de Mary Poppins','La momie 2','Mme Doubtfire','Les Visiteurs 2','Get It','Bouh','La Belle et le clochard','Independence Day 2','Star Wars','La Nuit au musée 3','Indiana Jones 2','Fantasia 2000','Pinocchio 2','aaaa'.repeat(60),'<script>void(0)</script>','???','Last Action Hero','Indy 4','out','Le Dîner','Dîner','Robot','Jumanji','SOS 2','Asterix et Obelix contre Cesar','Cendrillon 2','Chérie, j’ai rétréci les gosses'];
for(const g of negatives){
 const matched=E.identify(scenes.slice(0,6).flatMap(s=>s.films),g);
 if(matched){console.log('Faux positif',g,'→',matched.id);issues++}
}
for(const [id,wrong] of [['patchwork-carte','Daria la série'],['graffiti-crayon','Dora la série'],['neons-projecteur','X Men The Animated Series'],['neons-ondes','Batman The Animated Series'],['neons-toile','Les aventures de Peter Pan'],['cristal-crochet','Les Aventures de Spider-Man'],['feutrine-pousse','Wallace et Gromit'],['bronze-perles','DBX'],['bronze-bandeau','JJB'],['bronze-spirale','Boruto'],['cristal-givre','Frozen 2'],['sables-chaine','Rio 2'],['orbite-feu','The Outer Worlds'],['recolte-livraisons','Payday'],['braquage-masques','Hay Day'],['canopee-tuyau','Mario Kart'],['desert-carton','GTA'],['palier-parapluie','HIMYF'],['palier-parapluie','How I Met Your Father'],['lagon-jurassique','Westworld'],['vitre-atelier','The Lost World'],['hopital-standard','HPI'],['lucioles-passage','Ozark'],['lucioles-archet','Jeudi'],['friche-grille','Fear the Walking Dead'],['archipel-reportage','The Adventures of Sinbad']]){
 assert.equal(E.accepts(all.find(f=>f.id===id),wrong),false,id+' refuse '+wrong);
}
console.log('Titres et variantes',aliasCount,'tests explicites',explicit,'refus attendus',negatives.length,'sigles exacts',shortCount,'durée',Date.now()-ts,'ms');
assert.equal(issues,0);
for(const input of [null,'','false','["a"]','{broken','{}']){
 const data=E.restore(input,scenes);
 assert.equal(data.scene,scenes[0].id);
 for(const s of scenes)assert.deepEqual(data.boards[s.id],E.fresh());
}
const save=E.restore(JSON.stringify({scene:'signal',boards:{signal:{done:['signal-velo','signal-velo','signal-quelquechose',null],hints:23,assisted:['signal-velo']}}}),scenes);
assert.deepEqual(save.boards.signal,{done:['signal-velo'],hints:[],assisted:['signal-velo'],misses:{},removed:{}});
for(const s of scenes)for(const [w,h] of [[1200,675],[375,211],[2200,800],[380,720]]){
 let c=E.camera(s.w,s.h,w,h,1);
 for(const z of [.1,1.08,1.55,3,5,21]){
  c=E.zoom(c,z,45,65,21,-4);
  assert(c.z>=1&&c.z<=5);
  for(const f of s.films){
   const [x,y]=f.anchor;
   const a=x*c.k+c.x,b=y*c.k+c.y;
   assert.equal(E.locate(s.films,(a-c.x)/c.k,(b-c.y)/c.k,7/c.k)?.id,f.id);
  }
 }
 const reset=E.zoom(c,1/c.z);assert.equal(reset.z,1);
}
console.log('Sauvegardes et caméra validées.');
