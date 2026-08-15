# Toolkit

**Poste de travail du plaidoyer citoyen.** Vingt-deux outils méthodologiques, une
cartographie des acteur·rice·s, un graphe des relations qui calcule par qui passer, un
annuaire des compétences institutionnelles belges, un plan d'action, un carnet de bord,
une frise de campagne, un audit de cohérence, un éditeur avec publipostage et des cartes
de révision — dans une seule page web qui fonctionne hors ligne, sans compte, sans
serveur et sans dépendance.

→ **[ouaisfieu.github.io/toolkit](https://ouaisfieu.github.io/toolkit/)**

---

## Ce que ça fait

| | |
|---|---|
| **Le guide** | Les 15 outils du *Petit guide du plaidoyer citoyen* (Justice et Paix, 2020) et 7 compléments du manuel d'ULB-Coopération (2021) : objectif, méthode, point clé, questions à se poser, exemple. |
| **Les ateliers** | La face « on remplit » de chaque outil, sur votre propre cause : dominos, fleur de pouvoir, SWOT, PESTEL, arbre à problème, 5 pourquoi, priorisation pondérée des axes, carte des stratégies, message, check-list de rencontre… |
| **Cartographie** | Les acteur·rice·s sur une carte influence × intérêt. On les déplace à la souris — déplacer, c'est noter. La couleur dit la position : allié·e, indécis·e, adversaire. |
| **Réseau** | Le graphe des relations, avec le collectif au milieu. Cliquez sur une cible : l'application calcule le chemin le plus court pour l'atteindre à travers votre réseau. |
| **Objectifs** | La phrase SMART se compose en direct, se découpe en indicateurs, et se transforme en tâches d'un clic. |
| **Plan d'action** | Trois colonnes, glisser-déposer à la souris ou flèches au clavier, échéances en retard signalées. |
| **Carnet de bord** | Rencontres, décisions, veille. Ce qui permet, six mois plus tard, de démontrer qu'on a contribué au résultat. |
| **Sources** | Les faits sur lesquels le plaidoyer repose, avec leur provenance et la citation exacte. |
| **Rédaction** | Éditeur markdown multi-documents. Cinq modèles (demande de rencontre, note de position, communiqué, compte rendu, argumentaire d'objections) qui se **remplissent automatiquement** avec le message, l'arbre à problème et la cible de la campagne. |
| **Réviser** | Répétition espacée sur 38 cartes tirées des manuels, plus les vôtres. Aucun point, aucun badge, aucun niveau. |
| **Dossier** | Tout le travail rassemblé en un document imprimable (A4) ou exportable en **Word (.docx)**, `.md`, `.json`, `.zip`, plus l'agenda `.ics` et les tableurs `.csv`. |
| **Qui décide ?** | La répartition des compétences en Belgique — commune, province, Régions, Fédération Wallonie-Bruxelles, fédéral, Europe — par sujet et par niveau, avec les pièges (le bien-être animal est régional depuis 2014, le bail aussi, le chômage est coupé en deux). Plus les voies d'interpellation citoyenne : accès aux documents administratifs, pétitions, interpellation au conseil communal, consultation populaire, question écrite, initiative citoyenne européenne — chacune avec son fondement légal, ses conditions et ses délais. |
| **Frise** | La campagne dans le temps : bascules de position des cibles, entrées du carnet, échéances, tâches terminées. C'est le récit qu'on fera devant une commission ou une assemblée générale. |
| **Revue** | L'audit de cohérence : objectif sans indicateur, message sans demande d'action, cible influente sans fiche, trois axes menés de front quand le manuel en recommande un, rencontre sans compte rendu. Chaque constat cite la raison méthodologique qui le motive. |
| **Fusion** | Deux personnes ont travaillé chacune de leur côté ? On compare les deux fichiers et on tranche ligne par ligne. Les acteur·rice·s sont apparié·e·s par identifiant, et à défaut par nom. |
| **Publipostage** | Un modèle plus la cartographie donne N lettres personnalisées — en documents, en archive `.md` ou Word, ou en un seul fichier à imprimer. |

Le tout relié : les acteur·rice·s alimentent le ciblage, les fiches de cible, le suivi et
le publipostage ; les objectifs alimentent le plan d'action ; le message alimente les
documents ; les questions du guide se renvoient au carnet ; chaque changement de position
d'une cible s'inscrit dans la frise.

## Ce que ça ne fait pas

Pas de compte, pas de synchronisation, pas de statistiques d'usage, pas de mouchard,
pas de requête réseau une fois la page chargée. Pas de points d'expérience ni de badges :
mener une campagne n'est pas un jeu, et un collectif n'a pas besoin d'être noté.

## Vos données

Tout est enregistré dans **votre navigateur, sur votre appareil** (IndexedDB).
Il n'y a pas de serveur : personne d'autre ne voit rien, y compris nous.

Conséquences, à connaître avant d'y mettre vos cibles et vos alliances :

- **Vider les données de site efface votre travail.** Exportez régulièrement (`Réglages → Tout exporter`).
- **Un autre appareil ne verra rien.** Passez par un export `.json` ou `.zip`.
- Sur **Chrome, Edge et Opera**, vous pouvez lier un fichier `.json` de votre disque :
  Toolkit y réécrit tout à chaque modification. Posé dans un dossier synchronisé,
  c'est une sauvegarde vivante — toujours sans compte ni serveur.

## Reprendre l'existant

L'import (`Réglages → Importer`) lit :

- les exports **Toolkit** (`.json`, `.zip`) ;
- les exports de l'**Atelier plaidoyer** — versions 1, 2 et « ultime » ;
- les exports **KERN** du dépôt [112](https://github.com/ouaisfieu/112) : dossiers, entités,
  contacts, notes, journal et missions deviennent campagnes, acteur·rice·s, carnet et tâches
  (la progression XP/habilitations n'est pas reprise : Toolkit n'en a pas) ;
- n'importe quel `.md`, importé comme document.

L'import **ajoute** des campagnes ; il n'écrase rien, sauf si vous choisissez
explicitement « Tout remplacer ».

## Installer

**Sur un hébergement statique** (recommandé — c'est ce qui active le mode hors ligne) :
déposez le dossier tel quel sur GitHub Pages, Netlify, ou un sous-dossier de site
associatif. Aucune configuration, aucune base de données, aucune étape de compilation.

**En local :**

```bash
git clone https://github.com/ouaisfieu/toolkit.git
cd toolkit
python3 -m http.server 8000
# puis http://localhost:8000
```

Un serveur est nécessaire : Toolkit utilise les modules JavaScript standard, que les
navigateurs refusent de charger depuis `file://`. Une fois la page ouverte, le navigateur
propose « Installer l'application » (sur iPhone : bouton Partager → « Sur l'écran d'accueil »).

## Raccourcis

| | |
|---|---|
| `Ctrl/⌘ + K` | recherche et commandes — cherche aussi dans vos acteurs, notes et documents |
| `Ctrl/⌘ + Z` | annuler (40 niveaux) |
| `Ctrl/⌘ + P` | imprimer, ou produire un PDF |
| `g` puis `a` `g` `c` `t` `d` | tableau de bord, guide, cartographie, plan d'action, dossier |
| `Ctrl/⌘ + S` | forcer l'enregistrement (il est de toute façon automatique) |
| `?` | la liste complète |

## Sous le capot

HTML, CSS et JavaScript standards. **Aucune dépendance, aucun CDN, aucune étape de
compilation** — ce qui est dans le dépôt est ce qui tourne dans le navigateur.

```
index.html            la coquille
manifest.webmanifest  installation PWA
sw.js                 cache hors ligne — changez VERSION à chaque modification
css/
  tokens.css          couleurs, typographie, rythme (clair et sombre)
  app.css             coquille et composants
  print.css           mise en page A4
js/
  boot.js             démarrage
  routes.js           la carte de l'application
  core/               store (IndexedDB), routeur, palette, markdown, zip, docx,
                      calendrier (.ics/.csv), export, import, fusion, histoire, revue
  data/               les 22 outils, les référentiels, les cartes, les modèles,
                      les compétences institutionnelles belges
  modules/            un fichier par écran, chargé à la demande
assets/fonts/         Bricolage Grotesque, Public Sans, JetBrains Mono (sous-ensembles)
```

Quelques choix assumés :

- **Le markdown est rendu par un parseur maison** (`js/core/md.js`) qui échappe
  systématiquement le HTML : une application qui tourne sur les notes d'un collectif
  n'a aucune raison d'exécuter du HTML arbitraire.
- **Les archives ZIP sont écrites à la main** (`js/core/zip.js`, méthode *stored*) :
  cent lignes valent mieux qu'une bibliothèque de 90 ko pour compresser du texte.
- **Les fichiers Word sont écrits à la main aussi** (`js/core/docx.js`) : un `.docx` est
  une archive de XML, et l'écrivain zip existait déjà. Titres, gras, listes, citations et
  tableaux, sans convertisseur en ligne — donc sans envoyer vos cibles chez un tiers.
- **Un seul état en mémoire**, écrit dans IndexedDB après chaque frappe (avec
  temporisation), avec pile d'annulation.
- **Les modules sont chargés à la demande** : le premier écran ne paie pas le prix
  des vingt autres.

### Ajouter un module

1. Créez `js/modules/monmodule.js` exportant par défaut `{ titre, encre?, actions?, rendre(params), demonter? }`.
2. Ajoutez une ligne dans `js/routes.js` (chemin, titre, icône, `mod`) et, si nécessaire, dans `NAV`.
3. Ajoutez le fichier à la liste `COQUILLE` de `sw.js` et incrémentez `VERSION`.

## Ce qui n'est pas garanti

Le module **Qui décide ?** a été recoupé en août 2026 sur des sources officielles, listées
dans l'onglet *Sources*. Une dizaine de points n'ont pas pu être confirmés : ils portent la
mention « à vérifier » et s'affichent en couleur d'alerte plutôt que d'être devinés. Le droit
institutionnel belge bouge — recoupez avant d'envoyer quoi que ce soit sur cette base. Le
fichier `js/data/competences.js` se corrige sans toucher au code.

## Crédits

Outils et méthode : Commission Justice et Paix francophone de Belgique,
*Le petit guide du plaidoyer citoyen — 15 outils vers le changement* (2020) ;
ULB-Coopération, *Manuel de plaidoyer* (2021), lui-même nourri des formations
ACE Europe, CAP! et CNCD. La trame voir / juger / agir vient de Joseph Cardijn.
Les contenus méthodologiques appartiennent à leurs auteurs et sont repris ici à
des fins pédagogiques.

Ce dépôt reprend et remplace ce que faisaient séparément
[112](https://github.com/ouaisfieu/112) (KERN),
[offre](https://github.com/ouaisfieu/offre) (l'éditeur markdown) et
[plaidoyer](https://github.com/ouaisfieu/plaidoyer) (les 15 outils).

Code sous licence MIT.
