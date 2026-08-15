/* ============================================================
   AVANCEMENT — où en est la campagne.

   Sert au tableau de bord, au guide et au dossier. Un outil est
   « entamé » dès qu'un champ est rempli, « nourri » quand
   l'essentiel y est. Aucun score, aucun badge : juste de quoi
   savoir ce qui reste à faire.
   ============================================================ */

import { OUTILS, ORDRE } from "../data/outils.js";
import { ATELIERS } from "../data/ateliers.js";

const rempli = v => typeof v === "string" ? v.trim().length > 2
  : Array.isArray(v) ? v.some(rempli)
  : v && typeof v === "object" ? Object.values(v).some(rempli)
  : false;

/** Nombre de champs remplis pour un atelier donné. */
export function etatAtelier(cle, projet) {
  const schema = ATELIERS[cle];
  const d = projet?.ateliers?.[cle];
  if (!schema) return { part: 0, total: 0, taux: 0 };

  if (schema.type === "renvoi") {
    const n = schema.vers === "acteurs" ? (projet.acteurs?.length || 0)
      : schema.vers === "objectifs" ? (projet.objectifs?.length || 0) : 0;
    return { part: Math.min(n, 3), total: 3, taux: Math.min(1, n / 3), externe: true, nombre: n };
  }

  const champs = [
    ...(schema.champs || []),
    ...(schema.groupes || []).flatMap(g => g.champs),
    ...(schema.notes || [])
  ];

  if (champs.length) {
    const part = champs.filter(c => rempli(d?.[c.cle])).length;
    return { part, total: champs.length, taux: part / champs.length };
  }

  /* Types sans liste de champs déclarée : on regarde ce qui existe. */
  const total = 3;
  let part = 0;
  if (d) {
    if (schema.type === "pestel") part = Object.values(d).filter(rempli).length / 2;
    else if (schema.type === "chaine") part = (rempli(d.probleme) ? 1 : 0) + Math.min(2, (d.pourquoi || []).filter(rempli).length / 2);
    else if (schema.type === "priorisation") part = Math.min(3, (d.axes || []).length);
    else if (schema.type === "ciblage") part = Math.min(3, (d.fiches || []).length);
    else if (schema.type === "echeances") part = Math.min(3, (d.lignes || []).filter(l => rempli(l.quoi)).length);
    else if (schema.type === "checklist") part = Math.min(3, Object.values(d).flatMap(v => typeof v === "object" ? Object.values(v) : []).filter(Boolean).length / 4);
    else if (schema.type === "message") part = ["accroche", "probleme", "importance", "cible", "demande"].filter(k => rempli(d[k])).length * 0.6;
    else part = Object.values(d).filter(rempli).length;
  }
  part = Math.min(total, part);
  return { part: Math.round(part), total, taux: part / total };
}

/** Vue d'ensemble par partie (voir / juger / agir). */
export function avancement(projet) {
  const parties = { voir: { part: 0, total: 0 }, juger: { part: 0, total: 0 }, agir: { part: 0, total: 0 } };
  const details = [];
  for (const num of ORDRE) {
    const o = OUTILS.find(x => x.id === num);
    if (!o) continue;
    const e = etatAtelier(o.atelier, projet);
    details.push({ outil: o, ...e });
    parties[o.partie].part += e.taux;
    parties[o.partie].total += 1;
  }
  for (const k of Object.keys(parties)) parties[k].taux = parties[k].part / Math.max(1, parties[k].total);
  const global = details.reduce((n, d) => n + d.taux, 0) / Math.max(1, details.length);
  return { parties, details, global };
}

/** Ce qu'il paraît raisonnable de faire ensuite. */
export function prochainesEtapes(projet, max = 4) {
  const { details } = avancement(projet);
  const suggestions = [];

  for (const d of details) {
    if (d.taux >= 0.34) continue;
    suggestions.push({
      titre: d.outil.titre,
      raison: d.taux === 0 ? "pas encore ouvert" : "commencé, à compléter",
      vers: d.externe ? "#/" + ATELIERS[d.outil.atelier].vers : "#/atelier/" + d.outil.atelier,
      rang: d.outil.id + (d.taux === 0 ? 0 : 100)
    });
  }

  /* Signaux venus des autres modules. */
  const enRetard = (projet.taches || []).filter(t => t.colonne !== "fait" && t.echeance && t.echeance < aujourdhui());
  if (enRetard.length) suggestions.unshift({ titre: `${enRetard.length} tâche(s) en retard`, raison: "plan d'action", vers: "#/taches", rang: -10 });

  const sansIndicateur = (projet.objectifs || []).filter(o => !(o.indicateurs || []).length);
  if (projet.objectifs?.length && sansIndicateur.length) {
    suggestions.push({ titre: `${sansIndicateur.length} objectif(s) sans indicateur`, raison: "on ne saura pas si c'est gagné", vers: "#/objectifs", rang: 40 });
  }

  const indecis = (projet.acteurs || []).filter(a => a.position === "indecis");
  if (indecis.length >= 2) {
    suggestions.push({ titre: `${indecis.length} indécis·es à travailler`, raison: "ce sont les cibles les plus utiles", vers: "#/atelier/cibles", rang: 30 });
  }

  return suggestions.sort((a, b) => a.rang - b.rang).slice(0, max);
}

export const aujourdhui = () => new Date().toISOString().slice(0, 10);
