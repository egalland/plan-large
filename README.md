# Plan Large

**[Séries](https://plan-large.emmanuel-galland117.chatgpt.site/#series) · [Jeux vidéo](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video) · [Cinéma](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema)**

60 fresques  ·  600 titres à retrouver  ·  60 000 points

[![La nuit des lucioles, une fête foraine en pixel art au bord d’un lac](public/art/lucioles.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lucioles)

Une faille s’ouvre sous les vélos de la fête foraine. À Brooklyn, un canapé orange se balance au-dessus des passants. Plus loin, deux nageuses viennent en aide aux rescapés d’un crash. Chaque scène de la collection Séries cache dix titres à identifier.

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

Ouvre [le jeu local](http://127.0.0.1:8787). Aucun paquet tiers à installer. L’adaptateur local crée une base SQLite dans `.local/`. Cette base est indépendante du classement en ligne et exclue de Git. Les migrations sont appliquées automatiquement au démarrage. L’ajout de la catégorie Séries conserve les totaux de cinéma et de jeux vidéo.

### Vérifier le jeu et produire le fichier autonome

```sh
npm run build
npm test
npm run offline
```

La commande d’export crée `exports/Plan-Large.html`. Ce fichier réunit les 60 tableaux, les vignettes, les tracés, les polices et les sons. Ouvre-le directement dans un navigateur. Sur un nouvel appareil, cette édition s’ouvre sur les séries. Elle demande un pseudo et garde la partie dans le navigateur si le stockage local est autorisé. Le classement partagé reste sur le site.

Les tests vérifient les 1 617 tracés, les 600 titres et leurs variantes, les 1 800 mauvaises propositions et deux parties complètes. Ils couvrent aussi le pseudo obligatoire, le zoom, le clavier, les liens directs, la reprise des anciennes parties, les classements et les accès concurrents.

## Séries

| N° | Ouvrir la fresque | Direction artistique |
| ---: | --- | --- |
| 01 | [La nuit des lucioles](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lucioles) | Pixel art nocturne |
| 02 | [Le canapé prend l’air](https://plan-large.emmanuel-galland117.chatgpt.site/#series/palier) | Affiche de comédie · Sérigraphie |
| 03 | [Le vol de la dernière danse](https://plan-large.emmanuel-galland117.chatgpt.site/#series/alibi) | Plume anglaise et aquarelle |
| 04 | [L’argent du fleuve](https://plan-large.emmanuel-galland117.chatgpt.site/#series/coffres) | Carte à gratter et pochoir |
| 05 | [Ça défile !](https://plan-large.emmanuel-galland117.chatgpt.site/#series/parade) | Dessin de presse |
| 06 | [Le bal prend l’eau](https://plan-large.emmanuel-galland117.chatgpt.site/#series/promo) | BD pop · Trames de sérigraphie |
| 07 | [Les prétendants du gué](https://plan-large.emmanuel-galland117.chatgpt.site/#series/remparts) | Broderie de chronique normande |
| 08 | [Embarquement immédiat](https://plan-large.emmanuel-galland117.chatgpt.site/#series/cosmique) | Peinture à la caséine |
| 09 | [SOS au lagon](https://plan-large.emmanuel-galland117.chatgpt.site/#series/lagon) | Lithographie tropicale |
| 10 | [Le bouquet de l’étang](https://plan-large.emmanuel-galland117.chatgpt.site/#series/salon) | Pastel impressionniste |
| 11 | [Un sifflet dans le canyon](https://plan-large.emmanuel-galland117.chatgpt.site/#series/canyon) | Linogravure de l’Ouest |
| 12 | [Panique à l’accueil](https://plan-large.emmanuel-galland117.chatgpt.site/#series/hopital) | Dessin de presse à l’aquarelle |
| 13 | [Le dernier convoi](https://plan-large.emmanuel-galland117.chatgpt.site/#series/friche) | Gravure sur bois |
| 14 | [Un dimanche à découvert](https://plan-large.emmanuel-galland117.chatgpt.site/#series/banlieue) | Couverture de magazine · Huile |
| 15 | [La nuit en plein jour](https://plan-large.emmanuel-galland117.chatgpt.site/#series/ravin) | Théâtre de papier découpé |
| 16 | [Le relais des géants](https://plan-large.emmanuel-galland117.chatgpt.site/#series/tournoi) | Animation sur celluloïd |
| 17 | [Le pont de verre](https://plan-large.emmanuel-galland117.chatgpt.site/#series/vitre) | Papier découpé |
| 18 | [Moteur sur le Vieux-Port](https://plan-large.emmanuel-galland117.chatgpt.site/#series/festival) | Affiche de voyage · Gouache |
| 19 | [L’escale impossible](https://plan-large.emmanuel-galland117.chatgpt.site/#series/archipel) | Gravure marine aquarellée |
| 20 | [Passeport pour minuit](https://plan-large.emmanuel-galland117.chatgpt.site/#series/frontiere) | Sérigraphie d’espionnage |

## Jeux vidéo

[![La crue du vieux moulin, une traversée en pixel art](public/art/canopee.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/canopee)

| N° | Ouvrir la fresque | Direction artistique |
| ---: | --- | --- |
| 01 | [La crue du vieux moulin](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/canopee) | Pixel art tropical |
| 02 | [Le bal des potirons](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/recolte) | Gouache et crayon de couleur |
| 03 | [Le boulet de la discorde](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/port) | Bande dessinée en tons directs |
| 04 | [Casse à marée haute](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/braquage) | Polar à l’encre de Chine |
| 05 | [Panique au port lunaire](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/orbite) | Sérigraphie spatiale |
| 06 | [Le pont des fougères](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/sousbois) | Théâtre de papier découpé |
| 07 | [Aux portes du bourg](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/siege) | Miniature flamande |
| 08 | [Dernier virage](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/course) | Pixel art de borne d’arcade |
| 09 | [Un samedi en chantier](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ateliers) | Maquette en papier plié |
| 10 | [Le lac entre au salon](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/manoir) | Gravure de roman noir |
| 11 | [La vallée des sortilèges](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/dragons) | Vitrail au jaune d’argent |
| 12 | [Les jeux de la jetée](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/plage) | Linogravure balnéaire |
| 13 | [Accident de parcours](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/labo) | Ligne claire |
| 14 | [La brèche de Nacre](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/abysses) | Gouache Art déco |
| 15 | [L’orage des érables](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/torii) | Estampe japonaise en couleurs |
| 16 | [Minuit sur le ring](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ring) | Affiche de lucha libre |
| 17 | [La piste écarlate](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/desert) | Affiche au linoléum |
| 18 | [Le dernier viaduc](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/brume) | Fusain, pointe sèche et aquarelle |
| 19 | [L’arche des disparus](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/ruines) | Affiche d’aventure entre deux guerres |
| 20 | [Rappel en stéréo](https://plan-large.emmanuel-galland117.chatgpt.site/#jeux-video/concert) | Gouache et celluloïd |

## Cinéma

[![La corde de Kanagawa, un sauvetage en pleine mer](public/art/vague.webp)](https://plan-large.emmanuel-galland117.chatgpt.site/#cinema/vague)

| N° | Tableau | Direction artistique |
| ---: | --- | --- |
| 01 | La noce s’envole | Gouache Riviera |
| 02 | Le signal de la jetée | Néon rétro |
| 03 | Le casse du musée | Sérigraphie Art déco |
| 04 | Le goûter des géants | Pâte à modeler |
| 05 | Le souper des ombres | Gravure à l’encre |
| 06 | Panique sur la glace | Pixel art alpin |
| 07 | La corde de Kanagawa | Estampe japonaise · Hokusai |
| 08 | L’averse du dimanche | Impressionnisme · Renoir |
| 09 | Le ciel à la dérive | Huile sur toile · Van Gogh |
| 10 | Le dimanche des champions | Pointillisme · Seurat |
| 11 | Midi sous la verrière | Impressionnisme à Saint-Lazare |
| 12 | Poussière et poudre | Sérigraphie du Far West |
| 13 | L’éclipse du grand fleuve | Jungle naïve du Douanier Rousseau |
| 14 | Le banquet des étourdis | Baroque flamand |
| 15 | Averse sur la place | Huile d’après Caillebotte |
| 16 | Le pont de la dernière chance | Pixel art d’arcade |
| 17 | Minuit sur la baie | Manga en trois encres |
| 18 | Les jeux du Vésuve | Mosaïque en tesselles |
| 19 | Le tournoi des quatre vents | Enluminure sur vélin |
| 20 | Dernier vol avant la nuit | Pixel art panoramique |

## Organisation du dépôt

La version publiée s’appuie sur un Worker et une base D1. Cette édition du dépôt contient la même interface, les mêmes règles et le même gestionnaire de requêtes. Le serveur local les relie à SQLite, sans identifiant de déploiement.

- `site/index.html` et `public/` contiennent l’interface, les 60 illustrations WebP en format panoramique, les vignettes et les sons.
- `lib/engine.js` gère les variantes de titres, les coordonnées, le zoom et les points. Le script d’assemblage en produit une copie dans `public/`.
- `lib/game-server.mjs` traite les réponses, les pseudos et le classement. Les migrations SQL se trouvent dans `drizzle/`.
- `catalogue/` contient les textes et sommets des contours. Le script `scripts/assembler.mjs` sépare les silhouettes du jeu des solutions côté serveur. **Ces fichiers et les tests dévoilent les réponses.**

Les illustrations originales ont été créées avec ImageGen. Chaque zone a été délimitée sur le dessin final. Le décor et les actions des personnages donnent des indices sur les films, les séries et les jeux. Les deux bruitages sont des créations Sound. Les licences SIL Open Font License des polices Bricolage Grotesque et Archivo Black figurent dans `public/type/`.
