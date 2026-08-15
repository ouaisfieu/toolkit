/* ============================================================
   STORE — l'état de l'application et sa persistance.

   Un seul objet en mémoire, écrit dans IndexedDB après chaque
   modification (avec temporisation). localStorage ne sert qu'aux
   réglages d'affichage, pour éviter le flash au démarrage.

   Rien ne part sur un réseau. Il n'y a pas de serveur.
   ============================================================ */

import { bus } from "./bus.js";

const BASE = "toolkit";
const MAGASIN = "etat";
const CLE = "principal";
const VERSION_SCHEMA = 1;

/* ---------- IndexedDB, réduit à l'essentiel ---------- */

let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((ok, ko) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains(MAGASIN)) d.createObjectStore(MAGASIN);
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
  return dbp;
}

async function lire(cle) {
  const d = await db();
  return new Promise((ok, ko) => {
    const r = d.transaction(MAGASIN, "readonly").objectStore(MAGASIN).get(cle);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}

async function ecrire(cle, valeur) {
  const d = await db();
  return new Promise((ok, ko) => {
    const t = d.transaction(MAGASIN, "readwrite");
    t.objectStore(MAGASIN).put(valeur, cle);
    t.oncomplete = () => ok();
    t.onerror = () => ko(t.error);
  });
}

/* ---------- Identifiants ---------- */

export function id(prefixe = "x") {
  return prefixe + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- Formes par défaut ---------- */

export function projetVide(nom = "Nouvelle campagne") {
  const t = Date.now();
  return {
    id: id("prj"), nom, sujet: "", cree: t, modifie: t,
    /* Un atelier par outil du guide. Rempli au fil de l'eau. */
    ateliers: {},
    /* VOIR — la cartographie alimente le graphe, le ciblage et le dossier. */
    acteurs: [],
    liens: [],
    /* AGIR */
    objectifs: [],
    taches: [],
    /* Traces */
    histoire: [],
    journal: [],
    sources: [],
    docs: []
  };
}

export function etatVide() {
  const p = projetVide("Ma première campagne");
  return {
    schema: VERSION_SCHEMA,
    cree: Date.now(),
    reglages: { theme: "", densite: "", relecture: true },
    projets: [p],
    actif: p.id,
    /* Révision espacée : globale, les cartes servent d'une campagne à l'autre. */
    revision: { cartes: {}, perso: [], serie: { dernier: null, compte: 0, meilleur: 0 }, vues: 0 }
  };
}

/* ---------- Le magasin ---------- */

let etat = etatVide();
let pile = [];          // annulation
let pileRefaire = [];
let minuteur = null;
let charge = false;

function planifierEcriture() {
  bus.emet("sauvegarde:etat", "en cours");
  clearTimeout(minuteur);
  minuteur = setTimeout(async () => {
    try {
      await ecrire(CLE, etat);
      bus.emet("sauvegarde:etat", "enregistré");
      bus.emet("etat:persiste", etat);
    } catch (e) {
      console.error("[store] écriture impossible", e);
      bus.emet("sauvegarde:etat", "erreur");
    }
  }, 350);
}

export const Store = {
  get etat() { return etat; },
  get projet() { return etat.projets.find(p => p.id === etat.actif) || etat.projets[0]; },
  get projets() { return etat.projets; },
  get reglages() { return etat.reglages; },
  get pretAAnnuler() { return pile.length > 0; },

  async init() {
    try {
      const sauve = await lire(CLE);
      if (sauve && sauve.projets) etat = migrer(sauve);
      else {
        const legacy = recupererLocalStorage();
        etat = legacy || etatVide();
        if (legacy) console.info("[store] données reprises depuis localStorage");
      }
    } catch (e) {
      console.error("[store] lecture impossible, démarrage à vide", e);
      etat = etatVide();
    }
    if (!etat.projets.length) etat.projets.push(projetVide());
    if (!etat.projets.some(p => p.id === etat.actif)) etat.actif = etat.projets[0].id;
    charge = true;
    bus.emet("etat:charge", etat);
    return etat;
  },

  /** Modifie l'état. fn reçoit l'état complet. */
  maj(fn, raison = "") {
    if (!charge) console.warn("[store] modification avant chargement");
    pile.push(structuredClone(etat));
    if (pile.length > 40) pile.shift();
    pileRefaire.length = 0;
    fn(etat);
    const p = this.projet;
    if (p) p.modifie = Date.now();
    planifierEcriture();
    bus.emet("etat:change", { raison });
  },

  /** Modifie la campagne active. */
  majProjet(fn, raison = "") {
    this.maj(e => {
      const p = e.projets.find(x => x.id === e.actif);
      if (p) fn(p, e);
    }, raison);
  },

  /** Modification sans entrée dans la pile d'annulation (frappe au clavier). */
  majLegere(fn, raison = "") {
    fn(etat);
    const p = this.projet;
    if (p) p.modifie = Date.now();
    planifierEcriture();
    bus.emet("etat:change", { raison, leger: true });
  },

  majProjetLeger(fn, raison = "") {
    this.majLegere(e => {
      const p = e.projets.find(x => x.id === e.actif);
      if (p) fn(p, e);
    }, raison);
  },

  annuler() {
    if (!pile.length) return false;
    pileRefaire.push(structuredClone(etat));
    etat = pile.pop();
    planifierEcriture();
    bus.emet("etat:change", { raison: "annulation" });
    return true;
  },

  refaire() {
    if (!pileRefaire.length) return false;
    pile.push(structuredClone(etat));
    etat = pileRefaire.pop();
    planifierEcriture();
    bus.emet("etat:change", { raison: "rétablissement" });
    return true;
  },

  choisirProjet(pid) {
    if (!etat.projets.some(p => p.id === pid)) return;
    this.maj(e => { e.actif = pid; }, "changement de campagne");
    bus.emet("projet:change", this.projet);
  },

  creerProjet(nom, sujet = "") {
    const p = projetVide(nom || "Nouvelle campagne");
    p.sujet = sujet;
    this.maj(e => { e.projets.push(p); e.actif = p.id; }, "création de campagne");
    bus.emet("projet:change", p);
    return p;
  },

  supprimerProjet(pid) {
    this.maj(e => {
      e.projets = e.projets.filter(p => p.id !== pid);
      if (!e.projets.length) e.projets.push(projetVide());
      if (e.actif === pid) e.actif = e.projets[0].id;
    }, "suppression de campagne");
    bus.emet("projet:change", this.projet);
  },

  dupliquerProjet(pid) {
    const src = etat.projets.find(p => p.id === pid);
    if (!src) return;
    const copie = structuredClone(src);
    copie.id = id("prj");
    copie.nom = src.nom + " (copie)";
    copie.cree = copie.modifie = Date.now();
    this.maj(e => { e.projets.push(copie); e.actif = copie.id; }, "duplication");
    bus.emet("projet:change", copie);
  },

  /** Remplace tout l'état (import). */
  remplacer(nouvel) {
    pile.push(structuredClone(etat));
    etat = migrer(nouvel);
    if (!etat.projets?.length) etat.projets = [projetVide()];
    if (!etat.projets.some(p => p.id === etat.actif)) etat.actif = etat.projets[0].id;
    planifierEcriture();
    bus.emet("etat:change", { raison: "import" });
    bus.emet("projet:change", this.projet);
  },

  /** Ajoute des campagnes sans écraser l'existant. */
  fusionner(projets) {
    this.maj(e => {
      for (const p of projets) {
        p.id = e.projets.some(x => x.id === p.id) ? id("prj") : (p.id || id("prj"));
        e.projets.push(p);
      }
      if (projets.length) e.actif = projets[projets.length - 1].id;
    }, "fusion");
    bus.emet("projet:change", this.projet);
  },

  async vider() {
    etat = etatVide();
    await ecrire(CLE, etat);
    bus.emet("etat:change", { raison: "remise à zéro" });
    bus.emet("projet:change", this.projet);
  },

  /** Écriture immédiate (avant fermeture, avant export). */
  async forcerEcriture() {
    clearTimeout(minuteur);
    await ecrire(CLE, etat);
    bus.emet("sauvegarde:etat", "enregistré");
  },

  /** Réglages d'affichage : doublés dans localStorage pour le démarrage. */
  reglage(cle, valeur) {
    this.maj(e => { e.reglages[cle] = valeur; }, "réglage");
    try { localStorage.setItem("toolkit.reglages", JSON.stringify(etat.reglages)); } catch (e) {}
  }
};

/* ---------- Migrations ---------- */

function migrer(e) {
  if (!e.schema) e.schema = VERSION_SCHEMA;
  e.reglages ||= { theme: "", densite: "" };
  e.revision ||= { cartes: {}, perso: [], serie: { dernier: null, compte: 0, meilleur: 0 }, vues: 0 };
  e.projets ||= [];
  for (const p of e.projets) {
    p.ateliers ||= {};
    p.acteurs ||= []; p.liens ||= []; p.objectifs ||= []; p.taches ||= [];
    p.journal ||= []; p.sources ||= []; p.docs ||= []; p.histoire ||= [];
  }
  return e;
}

/** Récupération d'un état laissé par une version antérieure dans localStorage. */
function recupererLocalStorage() {
  try {
    const brut = localStorage.getItem("toolkit.etat");
    if (brut) return migrer(JSON.parse(brut));
  } catch (e) {}
  return null;
}
