/* ============================================================
   EXPORT — sortir le travail de l'application.

   Trois formats, trois usages :
     .json  — pour réimporter, ici ou chez quelqu'un d'autre
     .md    — pour lire, relire, coller dans un traitement de texte
     .zip   — le tout, plus les documents rédigés
   Plus l'impression, qui donne le PDF.
   ============================================================ */

import { OUTILS, ORDRE, PARTIES } from "../data/outils.js";
import { ATELIERS } from "../data/ateliers.js";
import { CHECKLIST, PESTEL_AXES, PETALES, CRITERES, POSITIONS } from "../data/referentiels.js";
import { zip } from "./zip.js";

const jour = t => new Date(t).toLocaleDateString("fr-BE", { day: "2-digit", month: "long", year: "numeric" });
const propre = s => String(s ?? "").trim();
const bloc = (titre, corps) => propre(corps) ? `### ${titre}\n\n${propre(corps)}\n\n` : "";

/* ---------- Une campagne en markdown ---------- */

export function projetEnMarkdown(p, { avecGuide = false } = {}) {
  const L = [];
  L.push(`# ${p.nom}\n`);
  if (p.sujet) L.push(`> ${p.sujet}\n`);
  L.push(`*Dossier constitué le ${jour(Date.now())} — dernière modification le ${jour(p.modifie)}.*\n`);
  L.push(`\n---\n`);

  let partieCourante = null;
  for (const num of ORDRE) {
    const outil = OUTILS.find(o => o.id === num);
    if (!outil) continue;
    const schema = ATELIERS[outil.atelier];
    const donnees = p.ateliers?.[outil.atelier];
    const corps = atelierEnMarkdown(outil, schema, donnees, p);
    if (!corps) continue;

    if (outil.partie !== partieCourante) {
      partieCourante = outil.partie;
      const pt = PARTIES[partieCourante];
      L.push(`\n## ${pt.num}. ${pt.titre} — ${pt.accroche}\n`);
    }
    L.push(`\n### ${outil.id}. ${outil.titre}\n\n${corps}`);
    if (avecGuide && outil.pointcle) L.push(`\n> **Point clé** — ${sansBalises(outil.pointcle)}\n`);
  }

  /* Cartographie */
  if (p.acteurs?.length) {
    L.push(`\n## Cartographie des acteur·rice·s\n`);
    L.push(`| Acteur·rice | Type | Position | Influence | Intérêt | Notes |`);
    L.push(`|---|---|---|---|---|---|`);
    for (const a of p.acteurs) {
      L.push(`| ${cel(a.nom)}${a.orga ? " — " + cel(a.orga) : ""} | ${cel(a.type)} | ${cel(nomPosition(a.position))} | ${a.influence ?? "—"}/5 | ${a.interet ?? "—"}/5 | ${cel(a.notes)} |`);
    }
    L.push("");
    if (p.liens?.length) {
      L.push(`\n**Relations relevées :** ` + p.liens.map(l => {
        const de = p.acteurs.find(a => a.id === l.de)?.nom || "?";
        const vers = p.acteurs.find(a => a.id === l.vers)?.nom || "?";
        return `${de} → ${vers}${l.nature ? ` (${l.nature})` : ""}`;
      }).join(" · ") + "\n");
    }
  }

  /* Objectifs */
  if (p.objectifs?.length) {
    L.push(`\n## Objectifs\n`);
    for (const o of p.objectifs) {
      L.push(`- **${phraseSmart(o)}**`);
      if (o.indicateurs?.length) {
        for (const i of o.indicateurs) L.push(`  - [${i.fait ? "x" : " "}] ${i.texte}`);
      }
    }
    L.push("");
  }

  /* Plan d'action */
  if (p.taches?.length) {
    L.push(`\n## Plan d'action\n`);
    for (const col of ["a-faire", "en-cours", "fait"]) {
      const t = p.taches.filter(x => x.colonne === col);
      if (!t.length) continue;
      L.push(`\n**${nomColonne(col)}**\n`);
      for (const x of t) L.push(`- [${col === "fait" ? "x" : " "}] ${x.titre}${x.qui ? ` — *${x.qui}*` : ""}${x.echeance ? ` (${x.echeance})` : ""}`);
    }
    L.push("");
  }

  /* Carnet */
  if (p.journal?.length) {
    L.push(`\n## Carnet de bord\n`);
    for (const e of [...p.journal].sort((a, b) => b.date - a.date)) {
      L.push(`\n**${jour(e.date)} — ${e.titre || "Sans titre"}**\n`);
      if (e.texte) L.push(e.texte + "\n");
    }
  }

  /* Sources */
  if (p.sources?.length) {
    L.push(`\n## Sources\n`);
    for (const s of p.sources) {
      L.push(`- ${s.auteur ? `${s.auteur}, ` : ""}**${s.titre}**${s.annee ? ` (${s.annee})` : ""}${s.url ? ` — <${s.url}>` : ""}`);
      if (s.citation) L.push(`  > ${s.citation.replace(/\n/g, "\n  > ")}`);
    }
    L.push("");
  }

  return L.join("\n").replace(/\n{4,}/g, "\n\n\n");
}

/* ---------- Un atelier en markdown ---------- */

export function atelierEnMarkdown(outil, schema, d, projet) {
  if (!schema || !d) return "";
  const t = schema.type;

  if (t === "dominos" || t === "triple" || t === "sections" || t === "quadrants" || t === "fleur") {
    let s = "";
    const champs = schema.champs || [];
    for (const c of champs) s += bloc(c.label, d[c.cle]);
    for (const g of schema.groupes || []) for (const c of g.champs) s += bloc(c.label, d[c.cle]);
    for (const c of schema.notes || []) s += bloc(c.label, d[c.cle]);
    if (t === "fleur" && d.petales) {
      const lignes = (d.libelles || PETALES).map((p, i) =>
        `| ${p} | ${cel(d.petales?.nous?.[i])} | ${cel(d.petales?.eux?.[i])} |`);
      if (lignes.some(l => !/\|\s*\|\s*\|$/.test(l))) {
        s += `| Pétale | Nous | ${propre(d.cible) || "La cible"} |\n|---|---|---|\n` + lignes.join("\n") + "\n\n";
      }
    }
    for (const ctrl of schema.controles || []) {
      const coches = d[ctrl.cle] || {};
      const items = Object.entries(coches).filter(([, v]) => v).map(([k]) => k);
      if (items.length) s += `**${ctrl.titre}** — ${items.length} point(s) validé(s)\n\n`;
    }
    return s;
  }

  if (t === "pestel") {
    const lignes = PESTEL_AXES.filter(a => propre(d[a.cle])).map(a => `**${a.nom}** — ${propre(d[a.cle])}`);
    return lignes.length ? lignes.join("\n\n") + "\n" : "";
  }

  if (t === "arbre") {
    let s = "";
    for (const c of schema.champs) s += bloc(c.label, d[c.cle]);
    for (const c of schema.objectif) s += bloc(c.label, d[c.cle]);
    return s;
  }

  if (t === "chaine") {
    if (!propre(d.probleme)) return "";
    let s = `**Problème :** ${propre(d.probleme)}\n\n`;
    (d.pourquoi || []).forEach((v, i) => { if (propre(v)) s += `${i + 1}. *Pourquoi ?* ${propre(v)}\n`; });
    const derniere = (d.pourquoi || []).filter(propre).pop();
    if (derniere) s += `\n**Cause profonde retenue :** ${propre(d.racine) || derniere}\n`;
    return s;
  }

  if (t === "profil") {
    if (!d.resultat && !propre(d.equipe)) return "";
    let s = d.resultat ? `**Profil dominant :** ${d.resultat}\n\n` : "";
    s += bloc("Composition de l'équipe", d.equipe);
    s += bloc("Ce qui manque", d.manques);
    return s;
  }

  if (t === "priorisation") {
    const axes = d.axes || [];
    if (!axes.length) return "";
    const classe = [...axes].sort((a, b) => note(b, d) - note(a, d));
    let s = `| Rang | Axe stratégique | Note |\n|---|---|---|\n`;
    classe.forEach((a, i) => { s += `| ${i + 1} | ${cel(a.nom)} | ${note(a, d).toFixed(1)} |\n`; });
    if (propre(d.retenus)) s += `\n**Axes retenus :** ${propre(d.retenus)}\n`;
    return s + "\n";
  }

  if (t === "strategie") {
    const choix = (d.choisies || []);
    if (!choix.length && !propre(d.enchainement)) return "";
    let s = choix.length ? `**Registres retenus :** ${choix.join(", ")}\n\n` : "";
    s += bloc("Enchaînement prévu", d.enchainement);
    s += bloc("Repli si échec", d.repli);
    return s;
  }

  if (t === "echeances") {
    const l = (d.lignes || []).filter(x => propre(x.quoi));
    if (!l.length) return "";
    let s = `| Date | Échéance | Ce qu'elle ouvre | État |\n|---|---|---|---|\n`;
    for (const x of l.sort((a, b) => (a.date || "").localeCompare(b.date || ""))) {
      s += `| ${cel(x.date)} | ${cel(x.quoi)} | ${cel(x.pourquoi)} | ${cel(x.pret)} |\n`;
    }
    return s + "\n";
  }

  if (t === "message") {
    if (!propre(d.accroche) && !propre(d.probleme)) return "";
    return [
      d.accroche && `**${propre(d.accroche)}**`,
      propre(d.probleme), propre(d.importance),
      d.cible && `*Adressé à : ${propre(d.cible)}*`,
      d.demande && `**Nous demandons :** ${propre(d.demande)}`
    ].filter(Boolean).join("\n\n") + "\n";
  }

  if (t === "checklist") {
    let s = "";
    for (const [phase, items] of Object.entries(CHECKLIST)) {
      const coches = items.filter(i => d[phase]?.[i]);
      if (!coches.length) continue;
      s += `**${phase.charAt(0).toUpperCase() + phase.slice(1)}** (${coches.length}/${items.length})\n\n`;
      for (const i of items) s += `- [${d[phase]?.[i] ? "x" : " "}] ${i}\n`;
      s += "\n";
    }
    s += bloc("Notes", d.notes);
    return s;
  }

  if (t === "cibles") {
    let s = bloc("Cibles principales", d.principales) + bloc("Cibles secondaires", d.secondaires) + bloc("Allié·e·s", d.allies);
    const ind = (projet?.acteurs || []).filter(a => a.position === "indecis");
    if (ind.length) s += `**Indécis·es repéré·es dans la cartographie :** ${ind.map(a => a.nom).join(", ")}\n\n`;
    return s;
  }

  if (t === "ciblage") {
    const f = (d.fiches || []).filter(x => propre(x.nom));
    if (!f.length) return "";
    return f.map(x => [
      `**${propre(x.nom)}**`,
      x.action && `- Action souhaitée : ${propre(x.action)}`,
      x.acces && `- Niveau d'accès : ${propre(x.acces)}`,
      x.detonateur && `- Détonateur : ${propre(x.detonateur)}`,
      x.langage && `- Langage et canaux : ${propre(x.langage)}`,
      x.comptes && `- Rend des comptes à : ${propre(x.comptes)}`,
      x.notes && `- ${propre(x.notes)}`
    ].filter(Boolean).join("\n")).join("\n\n") + "\n";
  }

  if (t === "suivi") {
    let s = bloc("Ce que nous suivons", d.indicateurs) + bloc("Évolution des cibles", d.evolution) + bloc("Questions d'évaluation", d.evaluation);
    return s;
  }

  return "";
}

/* ---------- Formats ---------- */

export function exportJSON(etat) {
  return JSON.stringify({
    format: "toolkit", version: 1, exporte: new Date().toISOString(), etat
  }, null, 2);
}

export function exportProjetJSON(p) {
  return JSON.stringify({ format: "toolkit-campagne", version: 1, exporte: new Date().toISOString(), projet: p }, null, 2);
}

/** Archive complète : données, dossier lisible, documents rédigés. */
export async function exportZip(etat) {
  const fichiers = [{
    nom: "LISEZ-MOI.txt",
    contenu: `Archive Toolkit — ${new Date().toLocaleString("fr-BE")}

Contenu :
  toolkit.json          l'état complet, à réimporter dans Toolkit (Réglages → Importer)
  campagnes/*.md        chaque campagne en texte lisible, imprimable
  documents/*.md        les documents rédigés dans le module Rédaction

Toolkit ne dépose rien sur un serveur : cette archive est la seule copie
de sauvegarde qui existe en dehors de votre navigateur. Gardez-la ailleurs
que sur la machine qui a servi à la produire.

https://github.com/ouaisfieu/toolkit
`
  }, {
    nom: "toolkit.json",
    contenu: exportJSON(etat)
  }];

  for (const p of etat.projets) {
    fichiers.push({ nom: `campagnes/${nomFichier(p.nom)}.md`, contenu: projetEnMarkdown(p) });
    for (const d of p.docs || []) {
      fichiers.push({ nom: `documents/${nomFichier(p.nom)}/${nomFichier(d.nom)}.md`, contenu: d.contenu || "" });
    }
  }
  return zip(fichiers);
}

/* ---------- Utilitaires ---------- */

export function nomFichier(s) {
  return String(s || "sans-titre").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase().slice(0, 60) || "sans-titre";
}

export function phraseSmart(o) {
  const p = [];
  if (o.temps) p.push(`D'ici ${o.temps}`);
  if (o.decision) p.push(`obtenir ${o.decision}`);
  if (o.action) p.push(`en faisant ${o.action}`);
  if (o.moyen) p.push(`grâce à ${o.moyen}`);
  return p.join(", ") || o.titre || "Objectif à formuler";
}

const cel = s => String(s ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ");
const sansBalises = s => String(s ?? "").replace(/<[^>]+>/g, "");
const nomPosition = c => POSITIONS.find(p => p.cle === c)?.nom || c || "—";
const nomColonne = c => ({ "a-faire": "À faire", "en-cours": "En cours", "fait": "Fait" }[c] || c);
const note = (a, d) => CRITERES.reduce((n, c) => n + (a.notes?.[c.cle] || 0) * (d.poids?.[c.cle] ?? 1), 0)
  / Math.max(1, CRITERES.reduce((n, c) => n + (d.poids?.[c.cle] ?? 1), 0));

export { note as noteAxe };
