# Plan Large

**[Séries](https://plan-large.emmanuel-galland117.chatgpt.site/#series) · [Jeux vidéo](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video) · [Cinéma](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema)**

60 fresques  ·  600 titres à retrouver  ·  60 000 points

[![La faille du bal, un enfant à vélo tente d’échapper à une forêt inversée](public/art/lucioles.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lucioles)

Un enfant à vélo tente de franchir une faille au milieu du bal. Au laboratoire, une canalisation cède et les chercheurs se retrouvent emportés avec leurs expériences. Sur la Riviera, un ballon s’envole avec le marié. **Chaque fresque réunit dix titres dans une même scène.**

Les 60 illustrations de la version 6 ont été recomposées. Les 600 zones suivent les nouveaux dessins. Une même réponse peut éclairer plusieurs éléments reliés par l’action. Les titres, les raccourcis et les identifiants restent les mêmes. Tu retrouves tes découvertes et tes points en reprenant une partie.

## Comment jouer

1. Choisis un pseudo. Sur le site, accepte le cookie qui garde ton profil sur ce navigateur. Si ton profil est reconnu, tu reprends directement ta partie.
2. Choisis « Cinéma », « Jeux vidéo » ou « Séries ». Le nom du tableau ouvre la galerie des vingt fresques de chaque catégorie.
3. Survole le dessin ou touche une silhouette. Clique sur la zone qui s’éclaire et saisis le titre. Le jeu accepte les petites fautes, beaucoup de sigles et les titres originaux.
4. Si tu bloques, demande un indice ou quatre propositions. Le coût de chaque aide s’affiche avant son utilisation.
5. Les silhouettes trouvées gardent un fin contour vert. Clique dessus pour retrouver le titre et lire « Le clin d’œil ». Le compteur affiche tes découvertes sur la fresque.

La molette ou le pincement permettent de zoomer. Glisse pour te déplacer. Au clavier, utilise `Tab`, `Entrée`, `Échap`, `+`, `−`, `0` et les flèches. L’icône du haut-parleur coupe les bruitages.

## Score et classement

| Action | Points par titre |
| --- | ---: |
| Bon titre au premier essai, sans aide | 100 pts |
| Erreur à l’écrit ou dans les choix | −10 pts |
| Premier affichage de l’indice | −20 pts |
| Premier affichage des quatre choix | −40 pts |

Les essais sont illimités. Le score de chaque titre s’arrête à zéro. Une aide déjà demandée peut être relue gratuitement. Dix bonnes réponses rapportent jusqu’à 1 000 points par tableau.

Les trois catégories rapportent chacune jusqu’à 20 000 points. Le classement général additionne les scores des trois catégories. Les filtres permettent de comparer les joueurs dans une seule catégorie. Le rang dépend des points, puis du nombre de titres trouvés. Les joueurs à égalité partagent leur rang.

## Pseudo et sauvegarde

Le pseudo est obligatoire dès la première partie, y compris pour un lien direct vers une fresque. Le profil apparaît au classement dès le premier titre trouvé. Seuls le pseudo, les points, le nombre de titres trouvés et le rang sont affichés. L’icône du profil permet de changer de pseudo ou de supprimer la partie et ses scores.

Le site demande ton accord pour un cookie de jeu qui expire après 180 jours d’inactivité. Effacer ce cookie fait perdre l’accès au profil. Aucune adresse électronique n’est demandée.

Le serveur valide chaque action et calcule les points. Une réponse déjà validée ne rapporte rien une deuxième fois. Un compteur de révision protège la partie quand plusieurs onglets sont ouverts. Les anciens profils gardent leurs points. Les sauvegardes anonymes locales des éditions précédentes ne sont pas importées au classement.

## Lancer le jeu en local

Avec Node.js 22.13 ou une version plus récente, depuis la racine du dépôt, lance la commande suivante.

```sh
node scripts/local.mjs
```

Ouvre [le jeu local](http://127.0.0.1:8787). Aucun paquet tiers à installer. L’adaptateur local crée une base SQLite dans `.local/`. Cette base est indépendante du classement en ligne et exclue de Git. Les migrations sont appliquées automatiquement au démarrage. Ce changement d’illustrations ne nécessite aucune migration supplémentaire.

### Vérifier le jeu et produire le fichier autonome

```sh
npm run build
npm test
npm run offline
```

La commande d’export crée `exports/Plan-Large.html`. Ce fichier réunit les 60 tableaux, les vignettes, les tracés, les polices et les sons. Ouvre-le directement dans un navigateur. Sur un nouvel appareil, cette édition s’ouvre sur les séries. Elle demande un pseudo et garde la partie dans le navigateur si le stockage local est autorisé. Le classement partagé reste sur le site.

Les tests vérifient les 1 704 tracés et leur séparation au pixel près, les 600 titres et leurs variantes, les 1 800 mauvaises propositions et deux parties complètes. Ils couvrent aussi le pseudo obligatoire, le zoom, le clavier, les liens directs, la reprise des anciennes parties, les classements et les accès concurrents.

## Séries

| N° | Ouvrir la fresque | Direction artistique |
| ---: | --- | --- |
| 01 | [La faille du bal](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lucioles) | Bande dessinée fantastique à l’encre |
| 02 | [Le café des catastrophes](https://plan-large.emmanuel-galland117.chatgpt.site/#series/palier) | Caricature de théâtre · Encre et gouache |
| 03 | [Le frein d’urgence](https://plan-large.emmanuel-galland117.chatgpt.site/#series/alibi) | Lithographie Art déco |
| 04 | [Le casse du siècle](https://plan-large.emmanuel-galland117.chatgpt.site/#series/coffres) | Linogravure en quatre encres |
| 05 | [La grande dégringolade](https://plan-large.emmanuel-galland117.chatgpt.site/#series/parade) | Bande dessinée en aplats |
| 06 | [Le ponton se dérobe](https://plan-large.emmanuel-galland117.chatgpt.site/#series/promo) | Roman graphique · Trames à trois encres |
| 07 | [Le siège vacant](https://plan-large.emmanuel-galland117.chatgpt.site/#series/remparts) | Tapisserie flamande |
| 08 | [Le grand appel d’air](https://plan-large.emmanuel-galland117.chatgpt.site/#series/cosmique) | Bande dessinée à la gouache |
| 09 | [La mariée à la mer](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lagon) | Gouache de voyage des années 1950 |
| 10 | [Le gambit des corgis](https://plan-large.emmanuel-galland117.chatgpt.site/#series/salon) | Aquatinte rehaussée à la main |
| 11 | [Une main de trop](https://plan-large.emmanuel-galland117.chatgpt.site/#series/canyon) | Sérigraphie du Grand Ouest |
| 12 | [Poussez-vous !](https://plan-large.emmanuel-galland117.chatgpt.site/#series/hopital) | Aquarelle satirique |
| 13 | [Le dernier convoi](https://plan-large.emmanuel-galland117.chatgpt.site/#series/friche) | Gravure à deux encres et noir |
| 14 | [Un plongeon de trop](https://plan-large.emmanuel-galland117.chatgpt.site/#series/banlieue) | Polar californien · Gouache |
| 15 | [Le pont des brumes](https://plan-large.emmanuel-galland117.chatgpt.site/#series/ravin) | Théâtre d’ombres en papier découpé |
| 16 | [Le vol du trophée](https://plan-large.emmanuel-galland117.chatgpt.site/#series/tournoi) | Celluloïd et décors à la gouache |
| 17 | [Une chambre pour l’éternité](https://plan-large.emmanuel-galland117.chatgpt.site/#series/vitre) | Maquette de carton plié |
| 18 | [Le Vieux-Port donne de la bande](https://plan-large.emmanuel-galland117.chatgpt.site/#series/festival) | Bande dessinée · Plume et aplats |
| 19 | [Tous à bâbord](https://plan-large.emmanuel-galland117.chatgpt.site/#series/archipel) | Émaux cloisonnés japonais |
| 20 | [Le dernier express](https://plan-large.emmanuel-galland117.chatgpt.site/#series/frontiere) | Gouache d’affichiste |

## Jeux vidéo

[![La crue du vieux moulin, une traversée en pixel art tropical](public/art/canopee.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/canopee)

| N° | Ouvrir la fresque | Direction artistique |
| ---: | --- | --- |
| 01 | [La crue du vieux moulin](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/canopee) | Pixel art tropical |
| 02 | [Le prix du larcin](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/recolte) | Régionalisme américain · Tempera |
| 03 | [Le bal à la dérive](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/port) | Bande dessinée en tons directs |
| 04 | [Arrêt aux halles](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/braquage) | Bande dessinée en quadrichromie |
| 05 | [Mayday à la mine](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/orbite) | Planche de vulgarisation à l’aérographe |
| 06 | [Le fil du torrent](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/sousbois) | Papier sculpté · Reliefs et laine |
| 07 | [La bataille du pont-levis](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/siege) | Figurines en bois peint, feutre et ficelle |
| 08 | [Le virage de la banane](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/course) | Pixel art d’arcade |
| 09 | [Ça déménage en ville](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ateliers) | Maquette ferroviaire · Jouets en fer-blanc |
| 10 | [Le réveil du manoir](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/manoir) | Gravure sur fond noir |
| 11 | [Le col des hurlements](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/dragons) | Celluloïd et aquarelle des années 1980 |
| 12 | [La volée de la jetée](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/plage) | Sérigraphie · Pop californienne |
| 13 | [Incident en chaîne](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/labo) | Bande dessinée en ligne claire |
| 14 | [La brèche de Nacre](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/abysses) | Gouache Art déco |
| 15 | [Le duel des pétales](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/torii) | Encre de Chine et rehauts de cinabre |
| 16 | [La cour des dragons](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ring) | Manhua à l’encre et à la trame |
| 17 | [La livraison des sables](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/desert) | Sérigraphie en six couleurs |
| 18 | [Le réveil du viaduc](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/brume) | Pointe sèche et lavis · Aquarelle |
| 19 | [Le lagon aux mille pièges](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ruines) | Encres et aquarelle d’aventure |
| 20 | [Le rappel des babouins](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/concert) | Théâtre de papier découpé |

## Cinéma

[![L’œil de la vague, un sauvetage au large du mont Fuji](public/art/vague.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/vague)

| N° | Ouvrir la fresque | Direction artistique |
| ---: | --- | --- |
| 01 | [La noce s’envole](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/noce) | Gouache et plume sur la Riviera |
| 02 | [Les cinq lumières](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/signal) | Gouache et encres de science-fiction |
| 03 | [Minuit à la rotonde](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/musee) | Gouache des années soixante |
| 04 | [La brèche en pain d’épices](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/gouter) | Théâtre de poupées · Bois sculpté |
| 05 | [Le souper des ombres](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/souper) | Huile en clair-obscur |
| 06 | [Le gala dérape](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/glace) | Pixel art alpin |
| 07 | [L’œil de la vague](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/vague) | Estampe japonaise à l’indigo |
| 08 | [Ça swingue sous l’averse](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/bal) | Impressionnisme · Huile au couteau |
| 09 | [Le souffle des étoiles](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/lune) | Huile postimpressionniste |
| 10 | [Le relais du dimanche](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/parc) | Pointillisme · Huile sur toile |
| 11 | [La correspondance de midi](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/gare) | Lithographie ferroviaire Belle Époque |
| 12 | [Le convoi de Sad Hill](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/ouest) | Peinture à la caséine |
| 13 | [L’éclipse du grand fleuve](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/foret) | Gouache d’aventures |
| 14 | [Un dessert d’État](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/cuisine) | Baroque flamand · Huile |
| 15 | [Le bal de la butte](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/paris) | Huile impressionniste d’après Renoir |
| 16 | [Le pont de la dernière chance](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/ville) | Illustration d’arcade |
| 17 | [Le virage du karaoké](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/tokyo) | Manga à l’encre et à la trame |
| 18 | [La dernière course](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/rome) | Fresque antique · Ocre et lapis-lazuli |
| 19 | [Le tournoi des étoiles](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/enluminure) | Or et azurite sur vélin |
| 20 | [La vague du siècle](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/envol) | Illustration de calendrier à l’aquarelle |

## Organisation du dépôt

La version publiée s’appuie sur un Worker et une base D1. Cette édition du dépôt contient la même interface, les mêmes règles et le même gestionnaire de requêtes. Le serveur local les relie à SQLite, sans identifiant de déploiement.

- `site/index.html` et `public/` contiennent l’interface, les 60 illustrations WebP en format panoramique, les vignettes et les sons.
- `lib/engine.js` gère les variantes de titres, les coordonnées, le zoom et les points. Le script d’assemblage en produit une copie dans `public/`.
- `lib/game-server.mjs` traite les réponses, les pseudos et le classement. Les migrations SQL se trouvent dans `drizzle/`.
- `catalogue/` contient les textes et sommets des contours. Le script `scripts/assembler.mjs` sépare les silhouettes du jeu des solutions côté serveur. **Ces fichiers et les tests dévoilent les réponses.**
- L’assemblage calcule une empreinte `rev` à partir de chaque dessin et de sa vignette. Le navigateur recharge les images modifiées avec leurs nouveaux contours. Le fichier autonome embarque les images directement.

Les illustrations originales ont été créées avec ImageGen. Chaque zone a été délimitée sur le dessin final. Le décor et les actions des personnages donnent des indices sur les films, les séries et les jeux. Les deux bruitages sont des créations Sound. Les licences SIL Open Font License des polices Bricolage Grotesque et Archivo Black figurent dans `public/type/`.
