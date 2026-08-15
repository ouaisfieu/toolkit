/* ============================================================
   FUSION — recombiner le travail de plusieurs personnes.

   Sans serveur, deux militant·es qui travaillent le même week-end
   produisent deux fichiers divergents. Plutôt que d'inventer une
   synchronisation (qui exigerait un serveur, donc des comptes,
   donc une base de données pleine de noms d'élu·es), on compare
   les deux exports et on tranche ligne par ligne.

   Principe : rien n'est décidé automatiquement quand les deux
   côtés ont écrit quelque chose de différent. Ce qui n'existe que
   d'un côté est proposé à l'ajout, jamais imposé.
   ============================================================ */

import { OUTILS } from "../data/outils.js";
import { ATELIERS } from "../data/ateliers.js";
import { id } from "./store.js";

const propre = s => String(s ?? "").trim();
const cle = s => propre(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

/* ---------- Étiquettes lisibles ---------- */

function libelles(cleAtelier) {
  const schema = ATELIERS[cleAtelier];
  if (!schema) return {};
  const out = {};
  const prendre = c => { if (c?.cle) out[c.cle] = c.label || c.cle; };
  (schema.champs || []).forEach(prendre);
  (schema.groupes || []).forEach(g => (g.champs || []).forEach(prendre));
  (schema.notes || []).forEach(prendre);
  (schema.colonnes || []).forEach(prendre);
  return out;
}

const nomOutil = cleAtelier => OUTILS.find(o => o.atelier === cleAtelier)?.titre || cleAtelier;

/* ---------- Comparaison ---------- */

const COLLECTIONS = [
  { cle: "acteurs", nom: "Cartographie", etiquette: a => a.nom || "Sans nom", apparier: a => cle(a.nom) },
  { cle: "objectifs", nom: "Objectifs", etiquette: o => o.decision || "Objectif", apparier: o => cle(o.decision) },
  { cle: "taches", nom: "Plan d'action", etiquette: t => t.titre || "Tâche", apparier: t => cle(t.titre) },
  { cle: "journal", nom: "Carnet de bord", etiquette: j => (j.titre || "Entrée") + " — " + new Date(j.date).toLocaleDateString("fr-BE"), apparier: j => cle(j.titre) + "|" + new Date(j.date).toISOString().slice(0, 10) },
  { cle: "sources", nom: "Sources", etiquette: s => s.titre || "Source", apparier: s => cle(s.titre) },
  { cle: "docs", nom: "Documents", etiquette: d => d.nom || "Document", apparier: d => cle(d.nom) },
  { cle: "liens", nom: "Relations", etiquette: (l, p) => nomDe(p, l.de) + " → " + nomDe(p, l.vers), apparier: l => [l.de, l.vers].sort().join("|") }
];

const nomDe = (p, aid) => aid === "nous" ? "Nous" : (p?.acteurs?.find(a => a.id === aid)?.nom || "?");

/**
 * comparer(mien, sien) → { identiques, divergences[], ajouts[] }
 * Chaque divergence : { id, groupe, label, mien, sien, chemin }
 * Chaque ajout : { id, groupe, label, sien, chemin, collection }
 */
export function comparer(mien, sien) {
  const divergences = [];
  const ajouts = [];
  const retraits = [];
  let identiques = 0;

  const champ = (chemin, groupe, label, a, b) => {
    const va = propre(a), vb = propre(b);
    if (va === vb) { if (va) identiques++; return; }
    if (!va) ajouts.push({ id: chemin, groupe, label, sien: vb, chemin, sorte: "champ" });
    else if (!vb) retraits.push({ id: chemin, groupe, label, mien: va, chemin, sorte: "champ" });
    else divergences.push({ id: chemin, groupe, label, mien: va, sien: vb, chemin, sorte: "champ" });
  };

  /* Informations de la campagne */
  champ("nom", "Campagne", "Nom", mien.nom, sien.nom);
  champ("sujet", "Campagne", "Sujet", mien.sujet, sien.sujet);

  /* Ateliers */
  const clesAteliers = new Set([...Object.keys(mien.ateliers || {}), ...Object.keys(sien.ateliers || {})]);
  for (const ca of clesAteliers) {
    const et = libelles(ca);
    const A = mien.ateliers?.[ca] || {}, B = sien.ateliers?.[ca] || {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const a = A[k], b = B[k];
      if (typeof a === "object" || typeof b === "object") {
        /* sous-structures (listes de lignes, cases cochées) : comparées en bloc */
        const sa = JSON.stringify(a ?? null), sb = JSON.stringify(b ?? null);
        if (sa === sb) { identiques++; continue; }
        const label = (et[k] || k) + " (détail)";
        if (sa === "null" || sa === "{}" || sa === "[]") ajouts.push({ id: `ateliers.${ca}.${k}`, groupe: nomOutil(ca), label, sien: resume(b), valeur: b, chemin: `ateliers.${ca}.${k}`, sorte: "bloc" });
        else if (sb === "null" || sb === "{}" || sb === "[]") retraits.push({ id: `ateliers.${ca}.${k}`, groupe: nomOutil(ca), label, mien: resume(a), chemin: `ateliers.${ca}.${k}`, sorte: "bloc" });
        else divergences.push({ id: `ateliers.${ca}.${k}`, groupe: nomOutil(ca), label, mien: resume(a), sien: resume(b), valeur: b, chemin: `ateliers.${ca}.${k}`, sorte: "bloc" });
        continue;
      }
      champ(`ateliers.${ca}.${k}`, nomOutil(ca), et[k] || k, a, b);
    }
  }

  /* Collections */
  for (const col of COLLECTIONS) {
    const A = mien[col.cle] || [], B = sien[col.cle] || [];
    const parId = new Map(A.map(x => [x.id, x]));
    const parNom = new Map(A.filter(x => col.apparier(x)).map(x => [col.apparier(x), x]));
    const vus = new Set();

    for (const b of B) {
      const a = parId.get(b.id) || parNom.get(col.apparier(b));
      if (!a) {
        ajouts.push({
          id: col.cle + ":" + b.id, groupe: col.nom, label: col.etiquette(b, sien),
          sien: resume(b), valeur: b, collection: col.cle, sorte: "element"
        });
        continue;
      }
      vus.add(a.id);
      const diffs = champsDifferents(a, b);
      if (!diffs.length) { identiques++; continue; }
      divergences.push({
        id: col.cle + ":" + a.id, groupe: col.nom, label: col.etiquette(a, mien),
        mien: diffs.map(d => `${d.k} : ${court(d.a)}`).join(" · "),
        sien: diffs.map(d => `${d.k} : ${court(d.b)}`).join(" · "),
        valeur: b, cibleId: a.id, collection: col.cle, sorte: "element", diffs
      });
    }

    for (const a of A) {
      if (vus.has(a.id)) continue;
      if (B.some(b => b.id === a.id || (col.apparier(a) && col.apparier(b) === col.apparier(a)))) continue;
      retraits.push({
        id: col.cle + ":absent:" + a.id, groupe: col.nom, label: col.etiquette(a, mien),
        mien: resume(a), collection: col.cle, sorte: "absent"
      });
    }
  }

  return { identiques, divergences, ajouts, retraits };
}

function champsDifferents(a, b) {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === "id" || k === "modifie" || k === "cree") continue;
    const va = a[k], vb = b[k];
    if (JSON.stringify(va ?? null) === JSON.stringify(vb ?? null)) continue;
    out.push({ k, a: va, b: vb });
  }
  return out;
}

const court = v => {
  const s = typeof v === "object" ? resume(v) : String(v ?? "");
  return s.length > 70 ? s.slice(0, 70) + "…" : s;
};

function resume(v) {
  if (v == null) return "—";
  if (Array.isArray(v)) return v.length + " élément(s)";
  if (typeof v === "object") {
    const bouts = Object.entries(v)
      .filter(([k]) => !["id", "cree", "modifie"].includes(k))
      .map(([k, x]) => `${k} : ${typeof x === "object" ? (Array.isArray(x) ? x.length + " él." : "…") : String(x ?? "").slice(0, 40)}`)
      .filter(s => !/: *$/.test(s));
    return bouts.slice(0, 5).join(" · ") || "—";
  }
  return String(v);
}

/* ---------- Application ---------- */

/**
 * appliquer(mien, sien, choix) → nouvelle campagne.
 * `choix` : { [idDeLigne]: "mien" | "sien" | "deux" }
 * Le défaut, pour tout ce qui n'a pas été tranché, est "mien".
 */
export function appliquer(mien, sien, choix, comparaison) {
  const p = structuredClone(mien);
  const { divergences, ajouts } = comparaison;

  for (const d of [...divergences, ...ajouts]) {
    const c = choix[d.id] || (d.sorte === "element" || d.sorte === "champ" || d.sorte === "bloc" ? "mien" : "mien");
    if (c === "mien") continue;

    if (d.collection) {
      const liste = p[d.collection] ||= [];
      if (d.cibleId && c === "sien") {
        const i = liste.findIndex(x => x.id === d.cibleId);
        if (i >= 0) liste[i] = { ...structuredClone(d.valeur), id: d.cibleId };
      } else if (d.cibleId && c === "deux") {
        liste.push({ ...structuredClone(d.valeur), id: id(d.collection.slice(0, 3)) });
      } else {
        const neuf = structuredClone(d.valeur);
        if (liste.some(x => x.id === neuf.id)) neuf.id = id(d.collection.slice(0, 3));
        liste.push(neuf);
      }
      continue;
    }

    /* champ ou bloc d'atelier */
    const chemin = d.chemin.split(".");
    const valeur = d.sorte === "bloc" ? structuredClone(d.valeur)
      : c === "deux" ? [d.mien, d.sien].filter(Boolean).join("\n\n— — —\n\n")
      : d.sien;
    poser(p, chemin, valeur);
  }

  /* Les liens pointent vers des identifiants d'acteurs : on répare
     ceux qui viendraient de l'autre fichier. */
  const connus = new Set((p.acteurs || []).map(a => a.id));
  const parNom = new Map((p.acteurs || []).map(a => [cle(a.nom), a.id]));
  p.liens = (p.liens || []).map(l => {
    const rep = x => x === "nous" || connus.has(x) ? x : (parNom.get(cle(nomDe(sien, x))) || null);
    return { ...l, de: rep(l.de), vers: rep(l.vers) };
  }).filter(l => l.de && l.vers && l.de !== l.vers);

  p.modifie = Date.now();
  return p;
}

function poser(objet, chemin, valeur) {
  let n = objet;
  for (let i = 0; i < chemin.length - 1; i++) n = (n[chemin[i]] ||= {});
  n[chemin[chemin.length - 1]] = valeur;
}

/** Devine quelle campagne du fichier correspond à laquelle chez nous. */
export function apparierProjets(miens, siens) {
  const paires = [];
  for (const s of siens) {
    let meilleur = null, score = 0;
    for (const m of miens) {
      let n = 0;
      if (m.id === s.id) n += 10;
      if (cle(m.nom) === cle(s.nom)) n += 6;
      else if (cle(m.nom).split(" ").some(x => x.length > 3 && cle(s.nom).includes(x))) n += 2;
      const communs = (m.acteurs || []).filter(a => (s.acteurs || []).some(b => cle(b.nom) === cle(a.nom))).length;
      n += Math.min(4, communs);
      if (n > score) { score = n; meilleur = m; }
    }
    paires.push({ sien: s, mien: score >= 3 ? meilleur : null, score });
  }
  return paires;
}
