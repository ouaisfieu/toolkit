/* ============================================================
   PLAN D'ACTION — un tableau à trois colonnes.
   Glisser-déposer à la souris, flèches au clavier : une tâche
   ne doit jamais être prisonnière d'un geste.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { rafraichir } from "../core/router.js";
import { confirmer, modale } from "../core/ui.js";
import { aujourdhui } from "../core/avancement.js";
import { phraseSmart } from "../core/exporter.js";

const COLONNES = [
  { cle: "a-faire", nom: "À faire" },
  { cle: "en-cours", nom: "En cours" },
  { cle: "fait", nom: "Fait" }
];

export default {
  encre: "agir",
  titre: "Plan d'action",
  large: false,

  actions() {
    return [h("button.btn.primaire", { onclick: () => ajouter("a-faire") }, "Nouvelle tâche")];
  },

  rendre() {
    const p = Store.projet;
    const retard = p.taches.filter(t => t.colonne !== "fait" && t.echeance && t.echeance < aujourdhui());

    return h("div",
      h("div.fiche-entete",
        h("h1", "Plan d'action"),
        h("p.resume", "Ce que le collectif fait cette semaine. Les objectifs disent où l'on va ; ici, on avance."),
        retard.length ? h("div.encart", { style: { borderColor: "var(--danger)", background: "transparent" } },
          h("b", `${retard.length} tâche(s) en retard : `), retard.map(t => t.titre).join(", ")) : null),

      h("div.kanban", COLONNES.map(colonne)),

      p.objectifs.length ? h("div.carte", { style: { marginTop: "var(--e5)" } },
        h("div.carte-titre", "Rattachement aux objectifs"),
        p.objectifs.map(o => {
          const t = p.taches.filter(x => x.objectif === o.id);
          const faits = t.filter(x => x.colonne === "fait").length;
          return h("div", { style: { marginBottom: "var(--e3)" } },
            h("div", { style: { display: "flex", gap: "var(--e2)", fontSize: "var(--t-sm)" } },
              h("span", { style: { flex: 1 } }, phraseSmart(o)),
              h("span", { style: { color: "var(--encre-3)", whiteSpace: "nowrap" } }, `${faits}/${t.length}`)),
            h("div.jauge", { style: { marginTop: "4px" } }, h("i", { style: { width: (t.length ? faits / t.length * 100 : 0) + "%" } })));
        })) : null
    );
  }
};

function colonne(col) {
  const p = Store.projet;
  const taches = p.taches.filter(t => t.colonne === col.cle);

  const zone = h("div.colonne", {
    ondragover: e => { e.preventDefault(); zone.classList.add("survol"); },
    ondragleave: () => zone.classList.remove("survol"),
    ondrop: e => {
      e.preventDefault();
      zone.classList.remove("survol");
      const tid = e.dataTransfer.getData("text/plain");
      if (tid) { deplacer(tid, col.cle); }
    }
  },
    h("h3", col.nom, h("span.compte", taches.length)),
    taches.map(carte),
    h("button.btn.mini.fantome.bloc", { onclick: () => ajouter(col.cle) }, "+ Ajouter")
  );
  return zone;
}

function carte(t) {
  const p = Store.projet;
  const enRetard = t.colonne !== "fait" && t.echeance && t.echeance < aujourdhui();
  const obj = p.objectifs.find(o => o.id === t.objectif);

  const el = h("div.tache", {
    draggable: "true", tabindex: "0",
    ondragstart: e => { e.dataTransfer.setData("text/plain", t.id); el.classList.add("glisse"); },
    ondragend: () => el.classList.remove("glisse"),
    onclick: () => editer(t.id),
    onkeydown: e => {
      const i = COLONNES.findIndex(c => c.cle === t.colonne);
      if (e.key === "ArrowRight" && i < 2) { e.preventDefault(); deplacer(t.id, COLONNES[i + 1].cle); }
      else if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); deplacer(t.id, COLONNES[i - 1].cle); }
      else if (e.key === "Enter") { e.preventDefault(); editer(t.id); }
    }
  },
    h("div", t.titre || "Sans titre"),
    h("div.meta",
      t.echeance ? h("span", { class: enRetard ? "retard" : "" }, dateCourte(t.echeance)) : null,
      t.qui ? h("span", "· " + t.qui) : null,
      obj ? h("span", { title: phraseSmart(obj) }, "· objectif") : null)
  );
  return el;
}

const dateCourte = d => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short" });

function deplacer(tid, colonne) {
  Store.majProjet(p => {
    const t = p.taches.find(x => x.id === tid);
    if (t) t.colonne = colonne;
  }, "déplacement de tâche");
  rafraichir();
}

function ajouter(colonne) {
  const t = { id: id("tch"), titre: "", colonne, echeance: "", qui: "", notes: "", objectif: "" };
  Store.majProjet(p => { p.taches.push(t); }, "nouvelle tâche");
  editer(t.id, true);
}

async function editer(tid, neuve = false) {
  const p = Store.projet;
  const t = p.taches.find(x => x.id === tid);
  if (!t) return;
  let brouillon = { ...t };

  const r = await modale({
    titre: neuve ? "Nouvelle tâche" : "Modifier la tâche",
    corps: fermer => h("div",
      h("div.champ", h("label", "Intitulé"),
        h("input", { type: "text", value: brouillon.titre, placeholder: "Ce qu'il faut faire, formulé comme une action",
          oninput: e => brouillon.titre = e.target.value,
          onkeydown: e => { if (e.key === "Enter") { e.preventDefault(); fermer("ok"); } } })),
      h("div.grille.deux",
        h("div.champ", h("label", "Échéance"),
          h("input", { type: "date", value: brouillon.echeance || "", oninput: e => brouillon.echeance = e.target.value })),
        h("div.champ", h("label", "Qui s'en charge"),
          h("input", { type: "text", value: brouillon.qui || "", oninput: e => brouillon.qui = e.target.value }))),
      h("div.champ", h("label", "Colonne"),
        h("select", { onchange: e => brouillon.colonne = e.target.value },
          COLONNES.map(c => h("option", { value: c.cle, selected: brouillon.colonne === c.cle }, c.nom)))),
      p.objectifs.length ? h("div.champ", h("label", "Rattacher à un objectif"),
        h("select", { onchange: e => brouillon.objectif = e.target.value },
          h("option", { value: "" }, "—"),
          p.objectifs.map(o => h("option", { value: o.id, selected: brouillon.objectif === o.id }, phraseSmart(o).slice(0, 70))))) : null,
      h("div.champ", h("label", "Notes"),
        autoGrandir(h("textarea", { value: brouillon.notes || "", oninput: e => brouillon.notes = e.target.value })))
    ),
    actions: [
      { texte: "Supprimer", valeur: "suppr", classe: "danger" },
      { texte: "Annuler", valeur: null },
      { texte: "Enregistrer", valeur: "ok", primaire: true }
    ]
  });

  if (r === "ok") {
    Store.majProjet(x => { Object.assign(x.taches.find(y => y.id === tid), brouillon); }, "tâche");
  } else if (r === "suppr") {
    if (await confirmer("Supprimer cette tâche ?")) {
      Store.majProjet(x => { x.taches = x.taches.filter(y => y.id !== tid); }, "suppression de tâche");
    }
  } else if (neuve && !brouillon.titre.trim()) {
    Store.majProjet(x => { x.taches = x.taches.filter(y => y.id !== tid); }, "annulation");
  }
  rafraichir();
}
