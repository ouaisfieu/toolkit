/* ============================================================
   OBJECTIFS (outil 11) — la phrase SMART se compose en direct,
   puis se découpe en indicateurs, puis part au plan d'action.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { rafraichir, aller } from "../core/router.js";
import { confirmer, note, copier } from "../core/ui.js";
import { phraseSmart } from "../core/exporter.js";

const CRITERES_SMART = [
  ["S", "Spécifique", "Porte sur un élément précis, délimité — géographiquement par exemple."],
  ["M", "Mesurable", "Quantifiable, ou suivi par des indicateurs de résultat pour le qualitatif."],
  ["A", "Atteignable", "Ambitieux mais réaliste, compte tenu de vos capacités et de vos valeurs."],
  ["R", "Réaliste", "Réalisable avec les moyens disponibles : temps, personnes, argent."],
  ["T", "Temporel", "Sans échéance, l'objectif perd son caractère concret."]
];

export default {
  encre: "agir",
  titre: "Objectifs",

  actions() {
    return [h("button.btn.primaire", { onclick: ajouter }, "Nouvel objectif")];
  },

  rendre() {
    const p = Store.projet;

    return h("div",
      h("div.fiche-entete",
        h("h1", "Objectifs"),
        h("p.resume", "L'axe stratégique est de long terme ; les objectifs sont de court terme et se formulent précisément. " +
          "« D'ici (temps), obtenir (décision spécifique et mesurable), en faisant (action atteignable), grâce à (moyen réaliste). »")),

      p.objectifs.length ? h("div", p.objectifs.map(fiche))
        : h("div.vide",
            h("h3", "Aucun objectif"),
            h("p", "La vision se décline en objectif général, puis en sous-objectifs. Un objectif sans échéance n'est pas un objectif."),
            h("div", { style: { marginTop: "var(--e4)" } },
              h("button.btn.primaire", { onclick: ajouter }, "Formuler le premier"), " ",
              h("a.btn", { href: "#/guide/11" }, "Lire la fiche"))),

      h("div.carte", { style: { marginTop: "var(--e5)" } },
        h("div.carte-titre", "Les cinq critères"),
        h("div.grille.trois", CRITERES_SMART.map(([l, n, t]) => h("div",
          h("b", { style: { color: "var(--accent)" } }, l + " — " + n),
          h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", margin: "2px 0 0" } }, t)))))
    );
  }
};

function ajouter() {
  const o = { id: id("obj"), temps: "", decision: "", action: "", moyen: "", echeance: "", indicateurs: [] };
  Store.majProjet(p => { p.objectifs.push(o); }, "nouvel objectif");
  rafraichir();
}

const maj = (oid, fn) => Store.majProjetLeger(p => { const o = p.objectifs.find(x => x.id === oid); if (o) fn(o); }, "objectif");

function fiche(o) {
  const phrase = h("p", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)", lineHeight: "1.35" } }, phraseSmart(o));
  const rafraichirPhrase = () => { phrase.textContent = phraseSmart(Store.projet.objectifs.find(x => x.id === o.id)); };

  const champ = (cle, label, aide, prefixe) => h("div.champ",
    h("label", label),
    h("p.aide", aide),
    h("div", { style: { display: "flex", gap: "var(--e2)", alignItems: "flex-start" } },
      h("span", { style: { color: "var(--encre-3)", fontSize: "var(--t-sm)", paddingTop: "7px", whiteSpace: "nowrap" } }, prefixe),
      autoGrandir(h("textarea", {
        value: o[cle] || "", rows: 1,
        oninput: e => { maj(o.id, x => { x[cle] = e.target.value; }); rafraichirPhrase(); }
      }))));

  const listeIndicateurs = h("div", { style: { display: "grid", gap: "var(--e1)" } });
  const dessinerIndicateurs = () => {
    const cible = Store.projet.objectifs.find(x => x.id === o.id);
    listeIndicateurs.replaceChildren(
      ...(cible.indicateurs || []).map((ind, i) => h("label", { style: { display: "flex", gap: "var(--e2)", alignItems: "center", fontSize: "var(--t-sm)" } },
        h("input", {
          type: "checkbox", checked: !!ind.fait,
          onchange: e => { maj(o.id, x => { x.indicateurs[i].fait = e.target.checked; }); dessinerIndicateurs(); }
        }),
        h("input", {
          type: "text", value: ind.texte || "", placeholder: "Étape la plus petite possible",
          style: ind.fait ? { textDecoration: "line-through", color: "var(--encre-3)" } : {},
          oninput: e => maj(o.id, x => { x.indicateurs[i].texte = e.target.value; })
        }),
        h("button.btn.mini.fantome", {
          onclick: () => { maj(o.id, x => { x.indicateurs.splice(i, 1); }); dessinerIndicateurs(); }
        }, "×")
      ))
    );
    if (!(cible.indicateurs || []).length) listeIndicateurs.append(h("p.aide", "Aucun indicateur : on ne saura pas si c'est gagné."));
  };
  dessinerIndicateurs();

  const faits = (o.indicateurs || []).filter(i => i.fait).length;

  return h("div.carte",
    h("div.encart", { style: { marginTop: 0 } }, phrase),

    h("div.grille.deux",
      champ("temps", "Quand ?", "L'échéance, en clair.", "D'ici"),
      champ("decision", "Quoi ?", "La décision visée, spécifique et mesurable.", "obtenir")),
    h("div.grille.deux",
      champ("action", "Comment ?", "L'action que nous menons.", "en faisant"),
      champ("moyen", "Avec quoi ?", "Les moyens dont nous disposons vraiment.", "grâce à")),

    h("div.grille.deux",
      h("div.champ", h("label", "Date butoir"),
        h("input", { type: "date", value: o.echeance || "", oninput: e => maj(o.id, x => { x.echeance = e.target.value; }) })),
      h("div.champ", h("label", "Avancement"),
        h("div.jauge", { style: { marginTop: "10px" } },
          h("i", { style: { width: ((o.indicateurs || []).length ? faits / o.indicateurs.length * 100 : 0) + "%" } })),
        h("p.aide", `${faits}/${(o.indicateurs || []).length} indicateur(s) atteint(s)`))),

    h("div.champ",
      h("label", "Indicateurs"),
      h("p.aide", "Découper l'objectif en étapes les plus petites possibles : c'est ce qui permet de tenir dans la durée."),
      listeIndicateurs,
      h("button.btn.mini", {
        style: { marginTop: "var(--e2)" },
        onclick: () => { maj(o.id, x => { (x.indicateurs ||= []).push({ texte: "", fait: false }); }); dessinerIndicateurs(); }
      }, "Ajouter un indicateur")),

    h("div.rangee",
      h("button.btn.mini", { onclick: () => versTaches(o) }, "Créer les tâches correspondantes"),
      h("button.btn.mini.fantome", { onclick: () => copier(phraseSmart(o), "Objectif copié") }, "Copier"),
      h("button.btn.mini.fantome.danger.pousse", {
        onclick: async () => {
          if (await confirmer("Supprimer cet objectif ?")) {
            Store.majProjet(p => { p.objectifs = p.objectifs.filter(x => x.id !== o.id); }, "suppression");
            rafraichir();
          }
        }
      }, "Supprimer"))
  );
}

function versTaches(o) {
  const cible = Store.projet.objectifs.find(x => x.id === o.id);
  const source = (cible.indicateurs || []).filter(i => i.texte?.trim() && !i.fait);
  if (!source.length && !cible.action) { note("Rien à transformer : ajoutez des indicateurs"); return; }
  Store.majProjet(p => {
    if (source.length) {
      for (const i of source) {
        p.taches.push({ id: id("tch"), titre: i.texte, colonne: "a-faire", objectif: o.id, echeance: cible.echeance || "", qui: "", notes: "" });
      }
    } else {
      p.taches.push({ id: id("tch"), titre: cible.action, colonne: "a-faire", objectif: o.id, echeance: cible.echeance || "", qui: "", notes: "" });
    }
  }, "objectif vers tâches");
  note((source.length || 1) + " tâche(s) créée(s)");
  aller("taches");
}
