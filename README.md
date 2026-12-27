# Plan Large

**[Jouer en ligne](https://plan-large.emmanuel-galland117.chatgpt.site)** · 20 fresques · 200 films · 20 000 points

![La corde de Kanagawa, un sauvetage en pleine mer](public/art/vague.webp)

Un mariage s’envole sur la Riviera. Une vague menace les embarcations au large de Kanagawa. Sous la verrière d’une gare, les passagers courent dans la vapeur. Chaque fresque raconte une histoire et contient dix clins d’œil au cinéma.

## Comment jouer

1. Survole le tableau ou touche une silhouette. Une lumière épouse le détail qui sert de piste.
2. Clique et propose le titre du film. Le jeu accepte des titres courts, des sigles, des traductions et les petites fautes de frappe.
3. Besoin d’aide ? Ouvre l’indice ou affiche quatre propositions. Les déductions apparaissent avant ton choix.
4. Retrouve les films découverts grâce au contour vert ou au compteur sous l’image. « Le clin d’œil » explique chaque référence.

La molette ou le pincement permettent de zoomer. Glisse pour te déplacer. Au clavier, utilise `Tab`, `Entrée`, `Échap`, `+`, `−`, `0` et les flèches. L’icône du haut-parleur coupe les bruitages.

## Score et classement

| Action | Effet sur le film |
| --- | ---: |
| Bon titre au premier essai, sans aide | 100 pts |
| Erreur à l’écrit ou dans les choix | −10 pts |
| Premier affichage de l’indice | −20 pts |
| Premier affichage des quatre choix | −40 pts |

Le score d’un film ne descend jamais sous zéro. Le nombre d’essais reste illimité. Dix films trouvés rapportent jusqu’à 1 000 points. Une aide déjà demandée peut être relue gratuitement. Le rang dépend du total des points puis du nombre de films trouvés. Les joueurs à égalité partagent leur rang.

**Partie libre** — La progression reste dans le navigateur. Chaque fresque peut être recommencée indépendamment. Les six fresques de la deuxième version et leur progression locale sont conservées.

**Partie classée** — Le choix d’un pseudo démarre une partie séparée à zéro. Le serveur lit l’action, valide la réponse et calcule les points. Une réponse déjà validée ne rapporte rien une deuxième fois. La révision de la partie empêche deux onglets de facturer deux fois le même essai.

Le pseudo, les points et le nombre de films sont publics dès le premier film trouvé. Le cookie de profil est nécessaire à ce mode et doit être accepté explicitement. Il expire au bout de 180 jours d’inactivité. Effacer ce cookie fait perdre l’accès au profil. Le menu du profil permet de changer de pseudo ou de supprimer la partie classée. Aucune adresse électronique n’est demandée.

## Lancer le jeu en local

Avec Node.js 22.13 ou une version plus récente, depuis la racine du dépôt, lance la commande suivante.

```sh
node scripts/local.mjs
```

Ouvre [le jeu local](http://127.0.0.1:8787). Aucun paquet tiers à installer. L’adaptateur local crée une base SQLite dans `.local/`. Cette base est indépendante du classement en ligne et exclue de Git.

### Vérifier le jeu et produire le fichier autonome

```sh
npm run build
npm test
npm run offline
```

La commande d’export crée `exports/Plan-Large.html`. Ce fichier réunit les 20 tableaux, les tracés, les polices et les sons. Ouvre-le directement dans un navigateur pour jouer hors ligne. Le classement partagé reste sur le site.

Les tests vérifient la géométrie des 460 tracés, les 200 titres, leurs variantes, les 600 mauvaises propositions, deux parties complètes, le zoom, le clavier, la reprise et les accès concurrents.

## Les fresques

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

- `site/index.html` et `public/` contiennent l’interface, les 20 illustrations WebP en 1 672 × 941 pixels, les vignettes et les sons.
- `lib/engine.js` gère les variantes de titres, les coordonnées, le zoom et les points. Le script d’assemblage en produit une copie dans `public/`.
- `lib/game-server.mjs` traite les réponses, les pseudos et le classement. Les migrations SQL se trouvent dans `drizzle/`.
- `catalogue/` contient les textes et sommets des contours. Le script `scripts/assembler.mjs` sépare les silhouettes du jeu des solutions côté serveur. **Ces fichiers et les tests dévoilent les réponses.**

Les illustrations originales ont été créées avec l’aide de la génération d’images, puis chaque zone a été délimitée sur le dessin final. Les deux bruitages sont des créations Sound. Les licences SIL Open Font License des polices Bricolage Grotesque et Archivo Black figurent dans `public/type/`.
