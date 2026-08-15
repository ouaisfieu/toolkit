/* ============================================================
   ROUTES — la carte de l'application.
   Chaque module est chargé à la demande (import dynamique) :
   le premier écran ne paie pas le prix des vingt autres.
   ============================================================ */

export const ROUTES = [
  { chemin: "accueil",   titre: "Tableau de bord",       icone: "accueil",   mod: () => import("./modules/accueil.js") },
  { chemin: "guide",     titre: "Le guide",              icone: "guide",     mod: () => import("./modules/guide.js"), encre: "voir" },
  { chemin: "atelier",   titre: "Atelier",               icone: "atelier",   mod: () => import("./modules/atelier.js"), cache: true },
  { chemin: "acteurs",   titre: "Cartographie",          icone: "acteurs",   mod: () => import("./modules/acteurs.js"), encre: "voir" },
  { chemin: "reseau",    titre: "Réseau",                icone: "reseau",    mod: () => import("./modules/reseau.js"), encre: "voir" },
  { chemin: "competences", titre: "Qui décide ?",        icone: "competences", mod: () => import("./modules/competences.js"), encre: "voir" },
  { chemin: "objectifs", titre: "Objectifs",             icone: "objectifs", mod: () => import("./modules/objectifs.js"), encre: "agir" },
  { chemin: "taches",    titre: "Plan d'action",         icone: "taches",    mod: () => import("./modules/taches.js"), encre: "agir" },
  { chemin: "journal",   titre: "Carnet de bord",        icone: "journal",   mod: () => import("./modules/journal.js"), encre: "agir" },
  { chemin: "frise",     titre: "Frise",                 icone: "frise",     mod: () => import("./modules/frise.js"), encre: "juger" },
  { chemin: "sources",   titre: "Sources",               icone: "sources",   mod: () => import("./modules/sources.js"), encre: "juger" },
  { chemin: "editeur",   titre: "Rédaction",             icone: "editeur",   mod: () => import("./modules/editeur.js") },
  { chemin: "cartes",    titre: "Réviser",               icone: "cartes",    mod: () => import("./modules/cartes.js"), encre: "juger" },
  { chemin: "publipostage", titre: "Publipostage",       icone: "publipostage", mod: () => import("./modules/publipostage.js"), encre: "agir" },
  { chemin: "dossier",   titre: "Dossier",               icone: "dossier",   mod: () => import("./modules/dossier.js") },
  { chemin: "revue",     titre: "Revue",                 icone: "revue",     mod: () => import("./modules/revue.js") },
  { chemin: "fusion",    titre: "Fusion",                icone: "fusion",    mod: () => import("./modules/fusion.js") },
  { chemin: "reglages",  titre: "Réglages",              icone: "reglages",  mod: () => import("./modules/reglages.js") }
];

/** Groupes affichés dans la colonne de gauche. */
export const NAV = [
  { titre: "", items: ["accueil", "guide"] },
  { titre: "Analyser", items: ["acteurs", "reseau", "competences", "sources"] },
  { titre: "Agir", items: ["objectifs", "taches", "journal", "frise"] },
  { titre: "Produire", items: ["editeur", "publipostage", "cartes", "dossier"] },
  { titre: "Vérifier", items: ["revue", "fusion"] }
];

export const routeDe = chemin => ROUTES.find(r => r.chemin === chemin);
