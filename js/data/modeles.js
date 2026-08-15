/* ============================================================
   MODÈLES DE DOCUMENTS

   Chaque modèle est du markdown avec des marques {{…}} que
   l'application remplit depuis la campagne : le message construit
   dans l'atelier, l'objectif SMART, la cible principale. Ce qui
   manque reste visible entre crochets, pour qu'on sache quoi
   compléter plutôt que d'envoyer un texte à trous sans le voir.
   ============================================================ */

export const MODELES = [
  {
    id: "demande-rencontre",
    nom: "Demande de rencontre",
    resume: "La lettre qui ouvre la porte. Une page, une demande.",
    corps: `# Demande de rencontre — {{sujet}}

{{lieu}}, le {{date}}

**À l'attention de {{cible}}**

Madame, Monsieur,

{{accroche}}

{{probleme}}

Notre collectif, {{campagne}}, réunit [nombre] personnes et organisations
attachées à [ce qui vous rassemble]. Nous suivons ce dossier depuis [durée].

{{importance}}

C'est pourquoi nous sollicitons un entretien afin de vous présenter
{{demande}}

Nous nous tenons à votre disposition aux dates qui vous conviendront,
et pouvons vous transmettre au préalable une note de synthèse de deux pages.

Dans l'attente de votre réponse, nous vous prions d'agréer, Madame, Monsieur,
l'expression de notre considération distinguée.

[Nom, fonction]
[Contact — courriel, téléphone]
`
  },

  {
    id: "note-position",
    nom: "Note de position",
    resume: "Deux pages qu'on laisse sur la table en partant.",
    corps: `# {{sujet}}
### Note de position — {{campagne}} — {{date}}

## En un coup d'œil

{{accroche}}

**Ce que nous demandons :** {{demande}}

**À qui :** {{cible}}

## Le problème

{{probleme}}

### Ses causes

{{causes}}

### Ses conséquences

{{consequences}}

## Pourquoi maintenant

{{importance}}

## Ce que nous proposons

{{moyens}}

## Ce que cela suppose

| Échéance | Condition à réunir |
|---|---|
| Court terme | {{court}} |
| Moyen terme | {{moyen}} |
| Long terme | {{long}} |

## Qui porte cette demande

{{campagne}} — [composition du collectif, date de constitution]

**Contact :** [nom, courriel, téléphone]

---

*Sources et références : voir le module Sources de la campagne.*
`
  },

  {
    id: "communique",
    nom: "Communiqué de presse",
    resume: "Une nouvelle, une citation, un contact. Rien d'autre.",
    corps: `# COMMUNIQUÉ DE PRESSE
### {{lieu}}, le {{date}} — pour diffusion immédiate

## {{accroche}}

{{probleme}}

{{importance}}

**« [Citation d'une personne du collectif : une phrase, parlée, sans jargon.] »**,
déclare [nom, fonction, {{campagne}}].

{{demande}}

### En savoir plus

[Deux ou trois faits chiffrés, avec leur source.]

**Contact presse :** [nom] — [téléphone] — [courriel]
[Photos et documents disponibles sur demande.]
`
  },

  {
    id: "compte-rendu",
    nom: "Compte rendu de rencontre",
    resume: "À rédiger dans les 48 heures, tant que c'est frais.",
    corps: `# Compte rendu — rencontre du {{date}}

**Campagne :** {{campagne}}
**Rencontré·e·s :** {{cible}}
**Présent·e·s de notre côté :** [noms et rôles tenus]
**Durée :** [   ] — **Lieu :** [   ]

## Ce que nous avons dit

- Problème exposé : [   ]
- Demandes portées : {{demande}}
- Documents laissés : [   ]

## Ce qui nous a été répondu

- Position exprimée : [   ]
- Objections : [   ]
- Ce qui a semblé faire mouche : [   ]

## Engagements obtenus

| Qui | Quoi | Pour quand |
|---|---|---|
|  |  |  |

## Lecture

- Positionnement de la cible : [ ] pas touchée [ ] conscientisée [ ] volontaire [ ] en action
- Ce que cela change à notre stratégie : [   ]

## Prochaine étape

[Quoi, qui, quand — puis reporter dans le plan d'action.]
`
  },

  {
    id: "argumentaire",
    nom: "Argumentaire d'objections",
    resume: "Ce qu'on nous opposera, et ce qu'on répond.",
    corps: `# Argumentaire — {{campagne}}

*Chaque objection est écrite telle qu'elle sera formulée en face,
pas telle qu'on aimerait qu'elle le soit.*

## Notre message en une phrase

{{accroche}}

## Objection 1 — « [la formulation exacte de l'objection] »

**Ce qu'elle contient de vrai :** [   ]
**Notre réponse :** [   ]
**Le fait qui l'appuie :** [   ] *(source : [   ])*

## Objection 2 — « [   ] »

**Ce qu'elle contient de vrai :** [   ]
**Notre réponse :** [   ]
**Le fait qui l'appuie :** [   ]

## Objection 3 — « [   ] »

**Ce qu'elle contient de vrai :** [   ]
**Notre réponse :** [   ]
**Le fait qui l'appuie :** [   ]

## Ce que nous ne disons pas

[Les points sur lesquels le collectif n'est pas au clair, ou pas légitime.
Mieux vaut le savoir avant que la question ne tombe.]
`
  },

  {
    id: "vierge",
    nom: "Document vierge",
    resume: "Une page blanche.",
    corps: `# Titre

`
  }
];

/** Remplit un modèle. Les marques non résolues restent visibles. */
export function remplir(corps, valeurs) {
  return corps.replace(/\{\{(\w+)\}\}/g, (_, cle) => {
    const v = valeurs[cle];
    return v && String(v).trim() ? String(v).trim() : `[${etiquette(cle)}]`;
  });
}

const ETIQUETTES = {
  sujet: "sujet de la campagne", campagne: "nom du collectif", date: "date", lieu: "lieu",
  accroche: "accroche — à écrire dans l'atelier Message", probleme: "le problème, en deux phrases",
  importance: "pourquoi c'est important, et pourquoi maintenant", demande: "l'action demandée, précise",
  cible: "la cible — à désigner dans la cartographie", causes: "causes — voir l'arbre à problème",
  consequences: "conséquences — voir l'arbre à problème", moyens: "moyens d'action — voir l'arbre à objectif",
  court: "condition à court terme", moyen: "condition à moyen terme", long: "condition à long terme"
};

const etiquette = cle => ETIQUETTES[cle] || cle;
