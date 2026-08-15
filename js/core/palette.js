/* ============================================================
   PALETTE — Ctrl+K.

   Une seule entrée pour tout : aller quelque part, lancer une
   commande, retrouver un acteur, une note, un document. La
   recherche porte sur le contenu réel de la campagne active,
   pas seulement sur les titres.
   ============================================================ */

import { $, h, vide } from "./dom.js";
import { Store } from "./store.js";
import { aller } from "./router.js";
import { OUTILS } from "../data/outils.js";
import { ROUTES } from "../routes.js";
import { texteSeul } from "./md.js";

const sansAccent = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

let commandes = [];
let selection = 0;
let resultats = [];

/** Commandes globales enregistrées par boot.js. */
export function enregistrerCommandes(liste) { commandes = liste; }

function index() {
  const p = Store.projet;
  const items = [];

  for (const c of commandes) items.push({ ...c, groupe: "Commande", poids: 3 });

  for (const r of ROUTES) {
    items.push({ titre: r.titre, groupe: "Aller à", poids: 2, action: () => aller(r.chemin) });
  }

  for (const o of OUTILS) {
    items.push({
      titre: o.titre, sous: o.resume, groupe: `Outil ${o.id}`, poids: 2,
      texte: o.objectif + " " + (o.questions || []).join(" "),
      action: () => aller("guide/" + o.id)
    });
    items.push({
      titre: "Atelier — " + o.titre, groupe: "Atelier", poids: 1,
      action: () => aller("atelier/" + o.atelier)
    });
  }

  if (!p) return items;

  for (const a of p.acteurs) items.push({
    titre: a.nom, sous: [a.orga, a.type].filter(Boolean).join(" · "), groupe: "Acteur·rice", poids: 2,
    texte: a.notes, action: () => aller("acteurs/" + a.id)
  });
  for (const o of p.objectifs) items.push({
    titre: o.decision || "Objectif", sous: o.temps, groupe: "Objectif", poids: 1,
    texte: [o.action, o.moyen].join(" "), action: () => aller("objectifs")
  });
  for (const t of p.taches) items.push({
    titre: t.titre, sous: t.qui, groupe: "Tâche", poids: 1, texte: t.notes, action: () => aller("taches")
  });
  for (const j of p.journal) items.push({
    titre: j.titre || "Entrée du carnet", sous: new Date(j.date).toLocaleDateString("fr-BE"), groupe: "Carnet", poids: 1,
    texte: j.texte, action: () => aller("journal")
  });
  for (const s of p.sources) items.push({
    titre: s.titre, sous: s.auteur, groupe: "Source", poids: 1, texte: [s.citation, s.url].join(" "), action: () => aller("sources")
  });
  for (const d of p.docs) items.push({
    titre: d.nom, groupe: "Document", poids: 2, texte: texteSeul(d.contenu).slice(0, 4000),
    action: () => aller("editeur/" + d.id)
  });
  for (const pr of Store.projets) {
    if (pr.id === p.id) continue;
    items.push({ titre: pr.nom, sous: pr.sujet, groupe: "Campagne", poids: 2, action: () => { Store.choisirProjet(pr.id); aller("accueil"); } });
  }

  return items;
}

function chercher(q) {
  const items = index();
  if (!q.trim()) {
    return items.filter(i => i.groupe === "Commande" || i.groupe === "Aller à").slice(0, 12);
  }
  const mots = sansAccent(q).split(/\s+/).filter(Boolean);
  const notes = [];
  for (const it of items) {
    const titre = sansAccent(it.titre);
    const secondaire = sansAccent([it.sous, it.groupe].filter(Boolean).join(" "));
    const corps = sansAccent(it.texte || "");
    let n = 0, tous = true;
    for (const m of mots) {
      if (titre.startsWith(m)) n += 12;
      else if (titre.includes(m)) n += 7;
      else if (secondaire.includes(m)) n += 3;
      else if (corps.includes(m)) n += 1.5;
      else { tous = false; break; }
    }
    if (tous) notes.push({ it, n: n + (it.poids || 0) });
  }
  return notes.sort((a, b) => b.n - a.n).slice(0, 24).map(x => x.it);
}

function dessiner() {
  const ul = $("#palette-liste");
  vide(ul);
  if (!resultats.length) {
    ul.append(h("li.rien", { role: "presentation" }, "Rien trouvé. La recherche porte sur la campagne active."));
    return;
  }
  resultats.forEach((r, i) => {
    ul.append(h("li", {
      role: "option", "aria-selected": i === selection ? "true" : "false",
      onclick: () => lancer(i),
      onmousemove: () => { if (selection !== i) { selection = i; dessiner(); } }
    },
      h("span", h("span", r.titre), r.sous && h("span.sur", r.sous)),
      h("span.ctx", r.groupe)
    ));
  });
  ul.children[selection]?.scrollIntoView({ block: "nearest" });
}

function lancer(i) {
  const r = resultats[i];
  if (!r) return;
  $("#palette-dlg").close();
  setTimeout(() => r.action?.(), 10);
}

export function ouvrirPalette(prefixe = "") {
  const dlg = $("#palette-dlg");
  const saisie = $("#palette-saisie");
  saisie.value = prefixe;
  selection = 0;
  resultats = chercher(prefixe);
  dessiner();
  if (!dlg.open) dlg.showModal();
  saisie.focus();
  saisie.select();
}

export function installerPalette() {
  const dlg = $("#palette-dlg");
  const saisie = $("#palette-saisie");

  saisie.addEventListener("input", () => {
    selection = 0;
    resultats = chercher(saisie.value);
    dessiner();
  });

  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); selection = (selection + 1) % Math.max(1, resultats.length); dessiner(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selection = (selection - 1 + resultats.length) % Math.max(1, resultats.length); dessiner(); }
    else if (e.key === "Enter") { e.preventDefault(); lancer(selection); }
  });

  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
}
