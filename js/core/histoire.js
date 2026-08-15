/* ============================================================
   HISTOIRE — ce qui a bougé, et quand.

   L'outil 15 demande de suivre « l'évolution du positionnement
   des cibles ». Encore faut-il garder trace de l'ancien état :
   sans horodatage, faire passer un·e élu·e d'indécis·e à allié·e
   efface l'information la plus utile de la campagne.

   Chaque événement est immuable. On n'en modifie aucun : on en
   ajoute. La frise (modules/frise.js) les mêle au carnet, aux
   échéances et aux tâches terminées.
   ============================================================ */

import { Store, id } from "./store.js";
import { POSITIONS, NIVEAUX_ENGAGEMENT } from "../data/referentiels.js";

export const TYPES = {
  position: { nom: "Position", encre: "voir" },
  engagement: { nom: "Engagement", encre: "voir" },
  acteur: { nom: "Acteur·rice", encre: "voir" },
  objectif: { nom: "Objectif", encre: "agir" },
  indicateur: { nom: "Indicateur", encre: "agir" },
  tache: { nom: "Tâche", encre: "agir" },
  note: { nom: "Carnet", encre: "agir" },
  echeance: { nom: "Échéance", encre: "juger" },
  jalon: { nom: "Jalon", encre: "juger" }
};

/**
 * Enregistre un événement daté dans la campagne active.
 * `p` est fourni quand on est déjà à l'intérieur d'une mutation
 * du magasin, pour éviter d'en ouvrir une seconde.
 */
export function noter(evt, p = null) {
  const entree = { id: id("evt"), date: Date.now(), ...evt };
  if (p) { (p.histoire ||= []).push(entree); return entree; }
  Store.majProjetLeger(x => { (x.histoire ||= []).push(entree); }, "histoire");
  return entree;
}

/** Changement de position d'un·e acteur·rice, avec l'ancienne valeur. */
export function noterPosition(acteur, avant, apres, p = null) {
  if (avant === apres) return null;
  return noter({
    type: "position", acteurId: acteur.id, qui: acteur.nom || "Sans nom",
    avant, apres,
    texte: `${acteur.nom || "Sans nom"} : ${nomPos(avant)} → ${nomPos(apres)}`
  }, p);
}

export function noterEngagement(acteur, avant, apres, p = null) {
  if (avant === apres) return null;
  return noter({
    type: "engagement", acteurId: acteur.id, qui: acteur.nom || "Sans nom",
    avant, apres,
    texte: `${acteur.nom || "Sans nom"} : ${nomEng(avant)} → ${nomEng(apres)}`
  }, p);
}

const nomPos = c => POSITIONS.find(x => x.cle === c)?.nom || "non située";
const nomEng = c => NIVEAUX_ENGAGEMENT.find(x => x.cle === c)?.nom || "pas touchée";

/* ---------- Lecture ---------- */

/**
 * Toute la campagne sur un axe de temps : les événements notés,
 * plus ce que les autres modules savent dater d'eux-mêmes.
 */
export function frise(p, { avenir = true } = {}) {
  const points = [];

  for (const e of p.histoire || []) {
    points.push({ ...e, quand: e.date, passe: true });
  }

  for (const j of p.journal || []) {
    points.push({
      id: j.id, type: "note", quand: j.date, passe: true,
      texte: j.titre || "Entrée du carnet", detail: (j.texte || "").slice(0, 200),
      sorte: j.type, vers: "#/journal"
    });
  }

  for (const t of p.taches || []) {
    if (t.colonne === "fait" && t.echeance) {
      points.push({ id: t.id, type: "tache", quand: dateDe(t.echeance), passe: true, texte: t.titre, vers: "#/taches" });
    } else if (t.echeance) {
      points.push({ id: t.id, type: "tache", quand: dateDe(t.echeance), texte: t.titre, aFaire: true, vers: "#/taches" });
    }
  }

  for (const o of p.objectifs || []) {
    if (o.echeance) points.push({
      id: o.id, type: "objectif", quand: dateDe(o.echeance),
      texte: o.decision || "Objectif", vers: "#/objectifs"
    });
  }

  for (const l of p.ateliers?.fenetres?.lignes || []) {
    if (l.date && l.quoi) points.push({
      id: "fen-" + l.date + l.quoi, type: "echeance", quand: dateDe(l.date),
      texte: l.quoi, detail: l.pourquoi, vers: "#/atelier/fenetres"
    });
  }

  const maintenant = Date.now();
  return points
    .filter(x => avenir || x.quand <= maintenant)
    .sort((a, b) => a.quand - b.quand);
}

const dateDe = s => { const t = Date.parse(s + "T12:00:00"); return isFinite(t) ? t : Date.now(); };

/** Trajectoire d'un·e acteur·rice : sa position au fil du temps. */
export function trajectoire(p, acteurId) {
  return (p.histoire || [])
    .filter(e => e.acteurId === acteurId && (e.type === "position" || e.type === "engagement"))
    .sort((a, b) => a.date - b.date);
}

/** Bilan : combien d'acteur·rice·s ont bougé, et dans quel sens. */
export function mouvements(p, depuis = 0) {
  const evts = (p.histoire || []).filter(e => e.type === "position" && e.date >= depuis);
  const rang = { adversaire: 0, indecis: 1, allie: 2 };
  let versNous = 0, contreNous = 0;
  for (const e of evts) {
    const d = (rang[e.apres] ?? 1) - (rang[e.avant] ?? 1);
    if (d > 0) versNous++;
    else if (d < 0) contreNous++;
  }
  return { total: evts.length, versNous, contreNous };
}
