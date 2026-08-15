/* ============================================================
   CARNET DE BORD (outil 15) — ce qui s'est passé, et ce qu'on
   en a compris. Sans journal, l'évaluation se fait de mémoire,
   c'est-à-dire mal.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { rafraichir } from "../core/router.js";
import { confirmer, note } from "../core/ui.js";

const TYPES = [
  { cle: "note", nom: "Note" },
  { cle: "rencontre", nom: "Rencontre" },
  { cle: "decision", nom: "Décision" },
  { cle: "veille", nom: "Veille" },
  { cle: "question", nom: "Question" }
];

let filtre = "";
let recherche = "";

export default {
  encre: "agir",
  titre: "Carnet de bord",

  actions() {
    return [h("button.btn.primaire", { onclick: () => ajouter() }, "Nouvelle entrée")];
  },

  rendre() {
    const p = Store.projet;
    const q = recherche.toLowerCase();
    const entrees = [...p.journal]
      .filter(e => !filtre || e.type === filtre)
      .filter(e => !q || (e.titre + " " + e.texte).toLowerCase().includes(q))
      .sort((a, b) => b.date - a.date);

    return h("div",
      h("div.fiche-entete",
        h("h1", "Carnet de bord"),
        h("p.resume", "Objectifs, actions, résultats, personnes impliquées. Les comptes rendus se rédigent dans les 48 heures — après, on invente.")),

      h("div.rangee", { style: { marginBottom: "var(--e4)" } },
        h("input", {
          type: "search", placeholder: "Chercher dans le carnet…", value: recherche,
          style: { maxWidth: "280px" },
          oninput: e => { recherche = e.target.value; rafraichir(); }
        }),
        h("div.groupe-btn",
          h("button.btn", { "aria-pressed": !filtre, onclick: () => { filtre = ""; rafraichir(); } }, "Tout"),
          TYPES.map(t => h("button.btn", { "aria-pressed": filtre === t.cle, onclick: () => { filtre = t.cle; rafraichir(); } }, t.nom)))),

      entrees.length ? h("div", entrees.map(entree))
        : h("div.vide",
            h("h3", p.journal.length ? "Rien ne correspond" : "Carnet vide"),
            h("p", p.journal.length ? "Modifiez la recherche ou le filtre."
              : "Notez la première rencontre, la première décision, le premier article repéré. C'est ce qui permettra, dans six mois, de montrer que vous avez contribué au résultat."),
            h("div", { style: { marginTop: "var(--e4)" } }, h("button.btn.primaire", { onclick: () => ajouter() }, "Écrire la première entrée")))
    );
  }
};

function ajouter(type = "note") {
  const e = { id: id("jrn"), date: Date.now(), type, titre: "", texte: "" };
  Store.majProjet(p => { p.journal.unshift(e); }, "nouvelle entrée");
  rafraichir();
  setTimeout(() => document.querySelector(`[data-entree="${e.id}"] input`)?.focus(), 60);
}

const maj = (eid, fn) => Store.majProjetLeger(p => { const e = p.journal.find(x => x.id === eid); if (e) fn(e); }, "carnet");

function entree(e) {
  const dateISO = new Date(e.date).toISOString().slice(0, 10);
  return h("div.entree", { dataset: { entree: e.id } },
    h("div.quand",
      h("input", {
        type: "date", value: dateISO, style: { border: "none", padding: 0, background: "none", fontSize: "var(--t-xs)" },
        onchange: ev => maj(e.id, x => { x.date = new Date(ev.target.value).getTime() || x.date; })
      }),
      h("select", {
        style: { border: "none", padding: 0, background: "none", fontSize: "var(--t-xs)", color: "var(--encre-3)", marginTop: "4px" },
        onchange: ev => maj(e.id, x => { x.type = ev.target.value; })
      }, TYPES.map(t => h("option", { value: t.cle, selected: (e.type || "note") === t.cle }, t.nom)))
    ),
    h("div",
      h("div.rangee",
        h("input", {
          type: "text", value: e.titre || "", placeholder: "Titre de l'entrée",
          style: { fontWeight: "600", border: "none", padding: "2px 0", background: "none", fontSize: "var(--t-md)", fontFamily: "var(--titre)" },
          oninput: ev => maj(e.id, x => { x.titre = ev.target.value; })
        }),
        h("button.btn.mini.fantome", {
          title: "Supprimer",
          onclick: async () => {
            if (await confirmer("Supprimer cette entrée ?")) {
              Store.majProjet(p => { p.journal = p.journal.filter(x => x.id !== e.id); }, "suppression");
              rafraichir();
            }
          }
        }, "×")),
      autoGrandir(h("textarea", {
        value: e.texte || "", placeholder: "Ce qui s'est passé, ce qui a été dit, ce que nous en tirons.",
        style: { border: "none", padding: 0, background: "none" },
        oninput: ev => maj(e.id, x => { x.texte = ev.target.value; })
      })))
  );
}
