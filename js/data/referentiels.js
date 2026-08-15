/* ============================================================
   RÉFÉRENTIELS — les listes fermées utilisées par les ateliers :
   types de pouvoir, niveaux institutionnels, axes PESTEL,
   check-lists, critères de priorisation, panels de stratégies.
   ============================================================ */

export const QUIZ = [
 {
  "q": "Au quotidien, si vous ne deviez en choisir qu'une, quelle tâche choisiriez-vous ?",
  "r": [
   "Organiser les activités, prendre des rendez-vous, s'assurer que la logistique est en place",
   "Créer des outils de communication, échanger avec vos collègues",
   "Vous documenter sur un sujet, produire un rapport"
  ]
 },
 {
  "q": "Vous devez analyser un problème. Quel est votre premier réflexe ?",
  "r": [
   "Vous faites un bilan de la situation actuelle",
   "Vous interrogez les personnes sur les solutions qu'elles aimeraient mettre en place",
   "Vous recherchez ce qui est à l'origine de ce problème"
  ]
 },
 {
  "q": "Vous êtes en charge d'une négociation difficile. Comment réagissez-vous ?",
  "r": [
   "Vous vous renseignez sur le contexte et la partie adverse, préparez des fiches et vous entraînez aux réponses types",
   "Vous cherchez qui est votre interlocuteur·trice et préparez un argumentaire montrant que votre position arrange tout le monde",
   "Vous rassemblez toutes les informations et préparez des fiches de données précises"
  ]
 },
 {
  "q": "Quelle est votre devise sur la communication ?",
  "r": [
   "« Un message concis, travaillé, est un message percutant ! »",
   "« Un message spontané et affirmé est un message gagnant ! »",
   "« L'important, c'est de donner le maximum d'informations ! »"
  ]
 },
 {
  "q": "Quels sont vos meilleurs atouts professionnels ?",
  "r": [
   "Votre sens de l'organisation et votre précision",
   "Votre sens du concret et du relationnel",
   "Votre esprit d'analyse et votre capacité à aller au bout des sujets"
  ]
 },
 {
  "q": "Votre organisation lance un grand événement. Quelle tâche prenez-vous ?",
  "r": [
   "Trouver le lieu, dresser la liste des invités, s'assurer de la présence des décideur·euse·s",
   "Faire connaître l'événement, inviter les journalistes, prévoir les interviews",
   "Formuler le programme et trouver les intervenant·e·s pertinent·e·s"
  ]
 },
 {
  "q": "Vous vous décririez plutôt comme une personne…",
  "r": [
   "Consciencieuse et réaliste",
   "Ouverte et diplomate",
   "Observatrice et créative"
  ]
 }
];

export const PROFILS = {
 "a": {
  "cle": "a",
  "nom": "Planificateur·trice",
  "txt": "Vous aimez prévoir. L'organisation est votre point fort et vous analysez rapidement une situation. Rigoureux·se, vous vous préparez à toute éventualité et tenez la liste détaillée des tâches.",
  "role": "Tient le calendrier, la logistique des rencontres, le suivi des engagements."
 },
 "b": {
  "cle": "b",
  "nom": "Communicant·e",
  "txt": "La communication n'a pas de secret pour vous. Sociable, vous faites le premier pas pour comprendre votre interlocuteur·trice et diffusez les informations nécessaires au projet.",
  "role": "Porte le message, tient les relations presse, anime le réseau d'allié·e·s."
 },
 "c": {
  "cle": "c",
  "nom": "Chercheur·euse",
  "txt": "Votre sens de l'observation fait de vous un·e chercheur·euse hors pair. Vous vous appropriez une thématique et l'approfondissez en posant les bonnes questions.",
  "role": "Construit l'expertise, documente les arguments, prépare les fiches techniques."
 }
};

export const PETALES = [
 "Genre",
 "Origine",
 "Classe sociale",
 "Religion",
 "Niveau d'étude",
 "Âge"
];

export const POUVOIRS = [
 "politique",
 "législatif",
 "juridique",
 "religieux",
 "coutumier",
 "scientifique",
 "économique",
 "familial",
 "culturel",
 "médiatique",
 "citoyen"
];

export const NIVEAUX_POUVOIR = [
 "communal",
 "provincial",
 "régional",
 "communautaire",
 "fédéral",
 "européen",
 "international"
];

export const POSITIONS = [
 {
  "cle": "allie",
  "nom": "Allié·e"
 },
 {
  "cle": "indecis",
  "nom": "Indécis·e"
 },
 {
  "cle": "adversaire",
  "nom": "Adversaire"
 }
];

export const PESTEL_AXES = [
 {
  "cle": "P",
  "nom": "Politique",
  "aide": "Majorités, agenda, groupes de pression."
 },
 {
  "cle": "E",
  "nom": "Économique",
  "aide": "Conjoncture, financements, intérêts en jeu."
 },
 {
  "cle": "S",
  "nom": "Social",
  "aide": "Opinion, démographie, mouvements, culture."
 },
 {
  "cle": "T",
  "nom": "Technique",
  "aide": "Technologies, innovations, moyens disponibles."
 },
 {
  "cle": "V",
  "nom": "Environnement / santé",
  "aide": "Enjeux écologiques et sanitaires."
 },
 {
  "cle": "L",
  "nom": "Légal",
  "aide": "Normes, jurisprudence, réglementation."
 }
];

export const CHECKLIST = {
 "avant": [
  "Veille sur l'agenda politique : quelle fenêtre d'opportunité ?",
  "Cible identifiée et vérifiée (mandat, compétence réelle sur le sujet)",
  "Attention attirée en amont (lettre, pétition, événement, soutien public)",
  "Demande officielle d'être reçu·e envoyée",
  "Représentant·e·s choisi·e·s selon la cible et les profils du groupe",
  "Répartition des prises de parole décidée",
  "Documents à laisser préparés (fiche d'information, note de position)",
  "Aspects pratiques calés : lieu, heure, durée, qui prend note",
  "Réponses préparées aux objections attendues, et chronométrées"
 ],
 "pendant": [
  "Remercier de l'accueil, établir le lien",
  "Présenter le groupe et sa légitimité",
  "Exposer le problème, les solutions, les demandes d'action",
  "Faire le lien avec ce que la personne a déjà dit ou fait",
  "Écouter attentivement les résistances, poser des questions",
  "Rester clair et bref, sans jargon, sans accuser",
  "Tenter d'obtenir un engagement concret",
  "Remettre les documents écrits"
 ],
 "apres": [
  "Compte-rendu rédigé",
  "Points de suivi transmis (prochaines étapes, échéance)",
  "Évaluation faite avec le groupe",
  "Retour à l'équipe et aux allié·e·s",
  "Positionnement de la cible mis à jour dans la cartographie"
 ]
};

export const CRITERES = [
 {
  "cle": "impact",
  "nom": "Impact réel",
  "aide": "Amélioration concrète dans la vie des personnes concernées, y compris les plus vulnérables."
 },
 {
  "cle": "racine",
  "nom": "Traite les causes",
  "aide": "Règle un problème sous-jacent plutôt qu'un symptôme."
 },
 {
  "cle": "ampleur",
  "nom": "Ampleur et intensité",
  "aide": "Touche beaucoup de monde, et le problème est ressenti profondément."
 },
 {
  "cle": "gagnable",
  "nom": "Possible de gagner",
  "aide": "Des décideur·euses peuvent manifestement faire bouger les choses."
 },
 {
  "cle": "moment",
  "nom": "Bon moment",
  "aide": "Une décision politique est en cours ou à venir sur ce sujet."
 },
 {
  "cle": "lisible",
  "nom": "Facile à expliquer",
  "aide": "On peut faire comprendre l'enjeu simplement."
 },
 {
  "cle": "ressources",
  "nom": "Ressources disponibles",
  "aide": "Le groupe a le temps, les moyens et la compétence."
 },
 {
  "cle": "coherence",
  "nom": "Cohérence et légitimité",
  "aide": "Correspond à notre mission, nos valeurs, nos partenariats et notre stratégie longue."
 },
 {
  "cle": "participation",
  "nom": "Participation possible",
  "aide": "Les personnes concernées peuvent s'impliquer dans l'action."
 }
];

export const STRATEGIES = [
 {
  "nom": "Recherche et expertise",
  "txt": "Mobiliser la recherche, se construire une expertise pour appuyer ses arguments.",
  "x": 20,
  "y": 20
 },
 {
  "nom": "Droit et médiatisation juridique",
  "txt": "Soutenir un dépôt de plainte, médiatiser un procès — avec le consentement des personnes concernées.",
  "x": 78,
  "y": 32
 },
 {
  "nom": "Communication participative",
  "txt": "Faire parler les personnes concernées elles-mêmes, témoignages à l'appui.",
  "x": 52,
  "y": 74
 },
 {
  "nom": "Opposition, désigner un adversaire",
  "txt": "Le sommet de l'iceberg : viser une entreprise ou un cas qui symbolise le problème.",
  "x": 92,
  "y": 62
 },
 {
  "nom": "Appel au boycott",
  "txt": "Efficace à grande échelle sur des entreprises privées : on joue sur l'enjeu économique.",
  "x": 90,
  "y": 84
 },
 {
  "nom": "Campagne d'affichage",
  "txt": "Occuper l'espace public et aller chercher des soutiens hors de sa base habituelle.",
  "x": 62,
  "y": 80
 },
 {
  "nom": "Négociation",
  "txt": "Fonctionne si la cible est atteignable et qu'on a quelque chose à lui proposer.",
  "x": 14,
  "y": 42
 },
 {
  "nom": "Programme pilote",
  "txt": "Montrer l'exemple — coûteux, et risque de prendre la place du décideur.",
  "x": 22,
  "y": 62
 },
 {
  "nom": "Pétition",
  "txt": "Beaucoup de pétitions, peu de réussites, mais un outil légal qui oblige parfois à se prononcer.",
  "x": 66,
  "y": 46
 },
 {
  "nom": "Rencontres et lobbying",
  "txt": "Moments formels et informels avec la cible. Gourmand en ressources humaines.",
  "x": 26,
  "y": 88
 },
 {
  "nom": "Alliances",
  "txt": "Mise en commun structurée, sur le modèle des initiatives citoyennes européennes.",
  "x": 44,
  "y": 36
 },
 {
  "nom": "Porte-voix",
  "txt": "Une personnalité connue s'exprime pour la cause.",
  "x": 58,
  "y": 60
 },
 {
  "nom": "Mobilisation de rue",
  "txt": "Manifestations, actions symboliques, occupation.",
  "x": 88,
  "y": 90
 }
];

export const THEORIES = [
 {
  "nom": "Large leaps",
  "txt": "Le changement arrive par sauts brusques, quand un thème est traité autrement, reçoit plus d'attention ou que de nouveaux acteurs arrivent au pouvoir. Les médias y jouent un rôle central."
 },
 {
  "nom": "Théorie des coalitions",
  "txt": "Très présente en Belgique : le changement résulte de l'action collective d'individus partageant les mêmes analyses. Les convictions des décideur·euses ne bougent que sous pression de conditions externes."
 },
 {
  "nom": "Fenêtres d'opportunité",
  "txt": "Le changement passe par une opportunité. Trois conditions : problème bien défini, solutions faisables, contexte politique favorable."
 },
 {
  "nom": "Élites du pouvoir (Mills)",
  "txt": "Un groupe restreint détient le pouvoir de changer la politique. Une bonne cartographie permet d'identifier et d'atteindre les bonnes personnes."
 },
 {
  "nom": "Community organizing",
  "txt": "Le changement advient quand les personnes concernées se mobilisent elles-mêmes pour leurs droits. Il faut d'abord les renforcer."
 },
 {
  "nom": "Processus linéaire",
  "txt": "Les politiques se construiraient rationnellement sur base des connaissances scientifiques. L'influence est forte à la formulation, faible pendant l'analyse, et remonte à l'exécution."
 }
];

export const TYPO_ALLIES = [
 {
  "cle": "principal",
  "nom": "Allié·e principal·e",
  "txt": "Valeurs communes, alliance formelle, long terme."
 },
 {
  "cle": "secondaire",
  "nom": "Allié·e secondaire",
  "txt": "Accord sur la cause, soutien ponctuel, appui spécifique."
 },
 {
  "cle": "reseau",
  "nom": "Réseau",
  "txt": "Espace libre, partage d'information."
 },
 {
  "cle": "alliance",
  "nom": "Alliance",
  "txt": "Question commune, temporaire."
 },
 {
  "cle": "coalition",
  "nom": "Coalition",
  "txt": "Structurée, ressources mises en commun."
 },
 {
  "cle": "informe",
  "nom": "Tenu·e informé·e",
  "txt": "Pas membre, mais gardé·e dans la boucle."
 }
];

export const VIE_ALLIANCE = {
 "creation": [
  "Des acteurs capables de peser sur des cibles différentes",
  "Un engagement obtenu dès le départ",
  "Des partenaires au-delà du cercle habituel",
  "Des critères d'adhésion explicites",
  "Un point de contact identifié par organisation",
  "Un système de communication clair",
  "Un comité directeur constitué"
 ],
 "vie": [
  "Vision et mission communes formulées",
  "Planification d'activités partagée (même minimale)",
  "Messages définis ensemble",
  "Répartition claire entre actions communes et actions propres",
  "Plans d'action partagés au-delà de la coalition"
 ]
};

export const MEDIA_QUESTIONS = [
 "Qui est à l'écoute de ce média ?",
 "Quelles sont ses orientations politiques ?",
 "Qui le finance ?",
 "Quelle position a-t-il tenue par le passé sur notre sujet ?",
 "Comment accède-t-on à ce support ?",
 "Notre message risque-t-il d'être déformé ?",
 "Sous quelle forme peut-il nous couvrir ?"
];

export const ACCROCHES_MEDIA = [
 "Controverse, conflit ou scandale",
 "Injustice à grande échelle",
 "Intérêt commun d'un grand nombre",
 "Faits mystérieux ou inhabituels",
 "Porte-parole reconnu·e",
 "Témoin qui raconte lui-même son histoire",
 "Images extraordinaires"
];

export const INTERVIEW = [
 "Deux messages prioritaires identifiés — et répétés",
 "Faits et exemples concrets préparés",
 "Images mentales plutôt que concepts",
 "« Cette information doit être vérifiée » plutôt que « je ne sais pas »",
 "Ponts préparés pour les questions à stéréotype",
 "Ne jamais s'énerver, ne pas dévier, pas de jargon",
 "Trois quarts de seconde avant chaque réponse"
];

export const PETITION_CRITERES = [
 "Titre court, clair et attractif",
 "Message positif, axé sur la solution",
 "Urgence mise en avant",
 "Décideur·euse nommé·e et atteignable",
 "Problème expliqué, solution expliquée",
 "Connexion émotionnelle : en quoi on se sent concerné·e",
 "Consentement demandé pour recontacter (RGPD)"
];

export const MOBILISATION_OUTILS = [
 {
  "nom": "L'événement",
  "txt": "Atelier, réunion : maintenir un lien constant avec la base."
 },
 {
  "nom": "La planification participative",
  "txt": "Associer membres et bénévoles à la préparation des actions."
 },
 {
  "nom": "La pétition",
  "txt": "Faire signer un texte au groupe le plus large possible."
 },
 {
  "nom": "La manifestation",
  "txt": "Demander un investissement physique et public."
 },
 {
  "nom": "Les réunions publiques",
  "txt": "Faire venir des citoyen·ne·s témoigner, y compris en rencontre de lobbying."
 }
];

export const NIVEAUX_ENGAGEMENT = [
 {
  "cle": "aucun",
  "nom": "Pas touchée"
 },
 {
  "cle": "conscience",
  "nom": "Conscientisation"
 },
 {
  "cle": "volonte",
  "nom": "Volonté"
 },
 {
  "cle": "action",
  "nom": "Action"
 }
];