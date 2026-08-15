/* ============================================================
   LES ATELIERS — la face « on remplit » de chaque outil.

   Chaque entrée décrit ce que l'atelier attend, pas comment il
   s'affiche : le moteur (modules/atelier.js) traduit ce schéma
   en interface, et sait quoi faire des types particuliers.

   type :
     sections     — des champs de texte, éventuellement groupés
     dominos      — la chaîne de l'outil 1
     profil       — le test à 7 questions et la composition d'équipe
     fleur        — la fleur de pouvoir, nous / la cible
     quadrants    — 2 × 2 (SWOT)
     arbre        — racines / tronc / branches
     chaine       — les 5 pourquoi
     triple       — avec / sans / contre
     priorisation — notation pondérée des axes
     strategie    — la carte coopération↔confrontation, formel↔informel
     echeances    — une liste datée (fenêtres d'opportunité)
     message      — les 5 blocs et leur rendu en fiche
     checklist    — cases à cocher groupées
     cibles       — reprise automatique de la cartographie
     ciblage      — une fiche détaillée par cible
     suivi        — indicateurs et évolution des cibles
     renvoi       — l'atelier vit dans un module à part entière
   ============================================================ */

export const ATELIERS = {

  domino: {
    type: "dominos",
    champs: [
      { cle: "pourquoi", label: "Pourquoi voulons-nous nous engager ?", aide: "Ce qui vous a mis en mouvement. Un fait, une colère, une rencontre." },
      { cle: "valeurs", label: "Quelles valeurs portons-nous ?", aide: "Les principes qui tiennent debout tout seuls, indépendamment du sujet." },
      { cle: "changement", label: "Quel changement voulons-nous voir dans la société ?", aide: "Formulé au futur, en une phrase que le collectif signerait sans réserve." },
      { cle: "actions", label: "Quelles actions pourrions-nous mener ?", aide: "Un premier jet, sans se censurer : le tri viendra plus tard." }
    ]
  },

  profil: { type: "profil" },

  fleur: {
    type: "fleur",
    champs: [
      { cle: "cible", label: "Face à qui ?", aide: "La personne ou le milieu que vous allez rencontrer. La fleur compare deux positions.", ligne: true }
    ],
    notes: [
      { cle: "constat", label: "Ce que l'écart change à notre préparation", aide: "Qui parle ? Qui accompagne ? Quels appuis extérieurs compensent un déséquilibre de légitimité ?" }
    ]
  },

  acteurs: { type: "renvoi", vers: "acteurs", texte: "La cartographie a son propre module : liste des acteur·rice·s, carte influence × position, et graphe des relations." },

  toc: {
    type: "sections",
    groupes: [
      {
        titre: "Le socle", champs: [
          { cle: "valeurs", label: "Valeurs", aide: "Les grands principes dont on part : solidarité, action collective, dignité…" },
          { cle: "hypotheses", label: "Hypothèses", aide: "« S'il se passe telle chose, alors le résultat sera celui-là. » À écrire pour pouvoir les vérifier plus tard." }
        ]
      },
      {
        titre: "Le cap", champs: [
          { cle: "vision", label: "Vision", aide: "Le futur idéal sur la thématique, à long terme. Pas une action : un état du monde." },
          { cle: "missions", label: "Missions", aide: "Ce que le groupe fait concrètement pour y contribuer. Ce ne sont pas encore les objectifs de court terme." }
        ]
      },
      {
        titre: "Le chemin", champs: [
          { cle: "court", label: "Conditions à court terme", aide: "Ce qui doit être réuni dans l'année." },
          { cle: "moyen", label: "Conditions à moyen terme", aide: "Deux à trois ans." },
          { cle: "long", label: "Conditions à long terme", aide: "Au-delà : ce qui rendra le changement irréversible." }
        ]
      },
      {
        titre: "Les ordres de changement",
        aide: "Un plaidoyer qui ne touche que le premier ordre produit des victoires réversibles.",
        champs: [
          { cle: "ordre1", label: "1er ordre — événements, façons de faire" },
          { cle: "ordre2", label: "2e ordre — modèles, façons de penser" },
          { cle: "ordre3", label: "3e ordre — structures, façons de comprendre" }
        ]
      }
    ]
  },

  swot: {
    type: "quadrants",
    champs: [
      { cle: "forces", label: "Forces", origine: "interne", signe: "+", aide: "En quoi excellons-nous ? Quelles compétences, quels appuis ?" },
      { cle: "faiblesses", label: "Faiblesses", origine: "interne", signe: "−", aide: "Que manque-t-il ? Quelles ont été les raisons de nos échecs passés ?" },
      { cle: "opportunites", label: "Opportunités", origine: "externe", signe: "+", aide: "Quelles évolutions sont favorables à notre cause ?" },
      { cle: "menaces", label: "Menaces", origine: "externe", signe: "−", aide: "Quelles forces peuvent nous empêcher d'agir ? Quels problèmes cachés ?" }
    ]
  },

  pestel: { type: "pestel" },

  fenetres: {
    type: "echeances",
    colonnes: [
      { cle: "date", label: "Date", type: "date" },
      { cle: "quoi", label: "Échéance", placeholder: "Vote en commission, élections communales, rapport annuel…" },
      { cle: "pourquoi", label: "Ce qu'elle ouvre", placeholder: "Ce que cette date rend possible pour nous" },
      { cle: "pret", label: "Prêt·e ?", type: "choix", options: ["à préparer", "en cours", "prêt·e"] }
    ],
    controle: {
      titre: "Trois conditions rendent une fenêtre exploitable",
      items: ["Le problème est clairement défini", "Nous avons une proposition faisable à mettre sur la table", "Le contexte politique est porteur"]
    }
  },

  arbre: {
    type: "arbre",
    champs: [
      { cle: "consequences", label: "Branches — les conséquences", aide: "Ce que le problème produit. Une par ligne." },
      { cle: "probleme", label: "Tronc — le problème central", aide: "Une phrase, un problème. Pas deux.", court: true },
      { cle: "causes", label: "Racines — les causes profondes", aide: "Pourquoi le problème existe. Une par ligne." }
    ],
    objectif: [
      { cle: "resultats", label: "Résultats attendus", aide: "Les conséquences, retournées en positif." },
      { cle: "objectif", label: "Objectif central", aide: "Le problème, retourné en positif.", court: true },
      { cle: "moyens", label: "Moyens d'action", aide: "Les causes, retournées en positif : chacune devient un axe possible." }
    ]
  },

  cinq: {
    type: "chaine",
    depart: { cle: "probleme", label: "Le problème de départ" },
    profondeur: 5
  },

  axes: { type: "priorisation" },

  rapport: {
    type: "triple",
    champs: [
      { cle: "avec", label: "Agir avec", aide: "Le pouvoir est un allié : dialogue, négociation, co-construction. C'est le registre du plaidoyer.", encre: "agir" },
      { cle: "sans", label: "Agir sans", aide: "Créer un espace d'autonomie, des alternatives citoyennes, sans passer par les institutions.", encre: "voir" },
      { cle: "contre", label: "Agir contre", aide: "Participation non conventionnelle : le changement naît du conflit.", encre: "juger" }
    ],
    notes: [
      { cle: "dominant", label: "Notre rapport dominant au pouvoir aujourd'hui", aide: "Est-il choisi, ou subi ?" },
      { cle: "renfort", label: "L'action d'un autre registre qui nous renforcerait" }
    ]
  },

  strategie: { type: "strategie" },

  smart: { type: "renvoi", vers: "objectifs", texte: "Les objectifs SMART ont leur module : formulation guidée, indicateurs, et bascule directe vers le plan d'action." },

  cibles: { type: "cibles" },

  ciblage: { type: "ciblage" },

  reseau: {
    type: "sections",
    groupes: [
      {
        titre: "Qui, et à quel titre", champs: [
          { cle: "principaux", label: "Allié·e·s principaux·ales", aide: "Valeurs communes, alliance formelle, long terme." },
          { cle: "secondaires", label: "Allié·e·s secondaires", aide: "Accord sur la cause, soutien ponctuel, appui spécifique." },
          { cle: "informes", label: "Tenu·e·s informé·e·s", aide: "Ni le temps ni les moyens d'être membres — mais leur soutien comptera le jour venu." }
        ]
      },
      {
        titre: "Ce qui fait tenir l'alliance", champs: [
          { cle: "vision", label: "Vision et mission communes" },
          { cle: "contacts", label: "Point de contact par organisation" },
          { cle: "partage", label: "Répartition entre actions communes et actions propres" },
          { cle: "criteres", label: "Critères pour entrer — et pour sortir" }
        ]
      }
    ],
    controles: [
      { cle: "creation", titre: "À la création", source: "VIE_ALLIANCE.creation" },
      { cle: "vie", titre: "En fonctionnement", source: "VIE_ALLIANCE.vie" }
    ]
  },

  message: { type: "message" },

  medias: {
    type: "sections",
    groupes: [
      {
        titre: "Le paysage", champs: [
          { cle: "medias", label: "Quels médias touchent notre cible ?", aide: "Ce que la cible lit, écoute ou regarde — pas ce que nous lisons." },
          { cle: "journalistes", label: "Journalistes ayant déjà couvert le sujet", aide: "Nom, média, angle traité. Établir la relation avant d'avoir besoin de quelque chose." }
        ]
      },
      {
        titre: "L'interview", champs: [
          { cle: "prioritaire1", label: "Message prioritaire nº 1", aide: "Celui qu'on répétera quoi qu'il arrive." },
          { cle: "prioritaire2", label: "Message prioritaire nº 2" },
          { cle: "ponts", label: "Ponts préparés", aide: "Face à une question qui véhicule un stéréotype : ne pas le répéter, même pour le nier. Prendre un mot neutre et repartir ailleurs." },
          { cle: "nouveau", label: "L'information nouvelle qui justifie qu'on en parle maintenant" }
        ]
      }
    ],
    controles: [
      { cle: "interview", titre: "Avant de décrocher", source: "INTERVIEW" },
      { cle: "accroches", titre: "Ce qui accroche un·e journaliste", source: "ACCROCHES_MEDIA", lecture: true }
    ]
  },

  mobilisation: {
    type: "sections",
    groupes: [
      {
        titre: "La base", champs: [
          { cle: "concernees", label: "Comment les personnes concernées sont-elles associées ?", aide: "Associées, ou seulement représentées ? La différence se voit." },
          { cle: "actions", label: "Formes de mobilisation retenues", aide: "Événement, planification participative, pétition, manifestation, réunion publique." }
        ]
      },
      {
        titre: "La pétition", champs: [
          { cle: "titre", label: "Titre", aide: "Court, clair, attractif." },
          { cle: "texte", label: "Demande", aide: "Positive, axée sur la solution, décideur·euse nommé·e et atteignable." },
          { cle: "apres", label: "Que faisons-nous des signatures ?", aide: "La remise est une action en soi. Et la liste est une base de contacts — avec consentement (RGPD)." }
        ]
      }
    ],
    controles: [{ cle: "petition", titre: "Une pétition qui tient debout", source: "PETITION_CRITERES" }]
  },

  rencontre: { type: "checklist", source: "CHECKLIST" },

  suivi: { type: "suivi" }
};

/** Les ateliers qui n'ont pas de contenu propre : ils ouvrent un module. */
export const RENVOIS = Object.fromEntries(
  Object.entries(ATELIERS).filter(([, a]) => a.type === "renvoi").map(([k, a]) => [k, a.vers])
);
