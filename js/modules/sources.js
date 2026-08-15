/* ============================================================
   SOURCES — les faits sur lesquels le plaidoyer repose.

   Un chiffre sans source ne tient pas trente secondes face à
   un cabinet. On note d'où il vient, et on peut le citer.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { rafraichir } from "../core/router.js";
import { confirmer, copier, note } from "../core/ui.js";

const TYPES = ["rapport", "étude", "article", "loi ou décret", "statistique", "témoignage", "communiqué", "autre"];
let recherche = "";
let etiquette = "";

export default {
  encre: "juger",
  titre: "Sources",

  actions() {
    return [h("button.btn.primaire", { onclick: ajouter }, "Ajouter une source")];
  },

  rendre() {
    const p = Store.projet;
    const q = recherche.toLowerCase();
    const toutesEtiquettes = [...new Set(p.sources.flatMap(s => s.tags || []))].sort();
    const liste = p.sources
      .filter(s => !etiquette || (s.tags || []).includes(etiquette))
      .filter(s => !q || [s.titre, s.auteur, s.citation, s.url].join(" ").toLowerCase().includes(q));

    return h("div",
      h("div.fiche-entete",
        h("h1", "Sources"),
        h("p.resume", "Rapports, études, textes légaux, témoignages. Chaque affirmation du dossier devrait pouvoir pointer ici.")),

      h("div.rangee", { style: { marginBottom: "var(--e4)" } },
        h("input", {
          type: "search", placeholder: "Chercher…", value: recherche, style: { maxWidth: "260px" },
          oninput: e => { recherche = e.target.value; rafraichir(); }
        }),
        toutesEtiquettes.length ? h("div.puces",
          h("button.puce-etq" + (etiquette ? "" : ".actif"), { onclick: () => { etiquette = ""; rafraichir(); } }, "toutes"),
          toutesEtiquettes.map(t => h("button.puce-etq" + (etiquette === t ? ".actif" : ""), {
            onclick: () => { etiquette = etiquette === t ? "" : t; rafraichir(); }
          }, t))) : null),

      liste.length ? h("div", liste.map(fiche))
        : h("div.vide",
            h("h3", p.sources.length ? "Rien ne correspond" : "Aucune source"),
            h("p", p.sources.length ? "Modifiez la recherche."
              : "Le premier réflexe, quand on trouve un chiffre utile : le noter ici avec sa provenance. Six mois plus tard, personne ne se souvient d'où il sortait."),
            h("div", { style: { marginTop: "var(--e4)" } }, h("button.btn.primaire", { onclick: ajouter }, "Ajouter la première")))
    );
  }
};

function ajouter() {
  const s = { id: id("src"), titre: "", auteur: "", annee: "", url: "", type: "rapport", citation: "", notes: "", tags: [], ajoute: Date.now() };
  Store.majProjet(p => { p.sources.unshift(s); }, "nouvelle source");
  rafraichir();
  setTimeout(() => document.querySelector(`[data-source="${s.id}"] input`)?.focus(), 60);
}

const maj = (sid, fn) => Store.majProjetLeger(p => { const s = p.sources.find(x => x.id === sid); if (s) fn(s); }, "source");

function fiche(s) {
  return h("div.carte", { dataset: { source: s.id } },
    h("div.rangee", { style: { marginBottom: "var(--e3)" } },
      h("input", {
        type: "text", value: s.titre || "", placeholder: "Titre du document",
        style: { fontWeight: "600", fontSize: "var(--t-md)" },
        oninput: e => maj(s.id, x => { x.titre = e.target.value; })
      }),
      h("button.btn.mini.fantome", { title: "Copier la référence", onclick: () => copier(reference(s), "Référence copiée") }, "Citer"),
      h("button.btn.mini.fantome", {
        title: "Supprimer",
        onclick: async () => {
          if (await confirmer("Supprimer cette source ?")) {
            Store.majProjet(p => { p.sources = p.sources.filter(x => x.id !== s.id); }, "suppression");
            rafraichir();
          }
        }
      }, "×")),

    h("div.grille.trois",
      h("div.champ", h("label", "Auteur ou institution"),
        h("input", { type: "text", value: s.auteur || "", oninput: e => maj(s.id, x => { x.auteur = e.target.value; }) })),
      h("div.champ", h("label", "Année"),
        h("input", { type: "text", value: s.annee || "", placeholder: "2024", oninput: e => maj(s.id, x => { x.annee = e.target.value; }) })),
      h("div.champ", h("label", "Type"),
        h("select", { onchange: e => maj(s.id, x => { x.type = e.target.value; }) },
          TYPES.map(t => h("option", { value: t, selected: s.type === t }, t))))),

    h("div.champ", h("label", "Adresse"),
      h("div.rangee",
        h("input", { type: "url", value: s.url || "", placeholder: "https://…", oninput: e => maj(s.id, x => { x.url = e.target.value; }) }),
        s.url ? h("a.btn.mini", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, "Ouvrir") : null)),

    h("div.champ", h("label", "Ce qu'on en retient"),
      h("p.aide", "Le chiffre, la phrase, le paragraphe exact — avec la page si c'est un PDF."),
      autoGrandir(h("textarea", { value: s.citation || "", oninput: e => maj(s.id, x => { x.citation = e.target.value; }) }))),

    h("div.champ", h("label", "Étiquettes"),
      h("div.rangee.serree",
        (s.tags || []).map(t => h("span.puce-etq", t, h("button", {
          title: "Retirer", onclick: () => { Store.majProjet(p => { const c = p.sources.find(x => x.id === s.id); c.tags = c.tags.filter(y => y !== t); }, "étiquette"); rafraichir(); }
        }, "×"))),
        h("input", {
          type: "text", placeholder: "ajouter…", style: { maxWidth: "140px" },
          onkeydown: e => {
            if (e.key !== "Enter" || !e.target.value.trim()) return;
            const v = e.target.value.trim();
            Store.majProjet(p => { const c = p.sources.find(x => x.id === s.id); c.tags = [...new Set([...(c.tags || []), v])]; }, "étiquette");
            rafraichir();
          }
        })))
  );
}

function reference(s) {
  const p = [];
  if (s.auteur) p.push(s.auteur);
  if (s.titre) p.push(`« ${s.titre} »`);
  if (s.annee) p.push(s.annee);
  let r = p.join(", ");
  if (s.url) r += ` — ${s.url}`;
  if (s.citation) r += `\n\n« ${s.citation.trim()} »`;
  return r;
}
