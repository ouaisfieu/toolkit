/* ============================================================
   LE GUIDE — la face « on lit » des vingt-deux outils.
   ============================================================ */

import { h } from "../core/dom.js";
import { OUTILS, ORDRE, PARTIES, PHASES } from "../data/outils.js";
import { ATELIERS } from "../data/ateliers.js";
import { Store, id } from "../core/store.js";
import { etatAtelier } from "../core/avancement.js";
import { note, copier } from "../core/ui.js";

export default {
  encre: "voir",
  titre: params => params[0] ? (OUTILS.find(o => String(o.id) === params[0])?.titre || "Le guide") : "Le guide",

  actions(params) {
    if (!params[0]) return [];
    const o = OUTILS.find(x => String(x.id) === params[0]);
    if (!o) return [];
    const a = ATELIERS[o.atelier];
    return [
      h("a.btn.primaire", { href: a?.type === "renvoi" ? "#/" + a.vers : "#/atelier/" + o.atelier }, "Ouvrir l'atelier")
    ];
  },

  rendre(params) {
    return params[0] ? fiche(params[0]) : sommaire();
  }
};

/* ---------- Sommaire ---------- */

function sommaire() {
  const p = Store.projet;
  const bloc = h("div");

  bloc.append(
    h("div.fiche-entete",
      h("h1", "Les vingt-deux outils"),
      h("p.resume", "Quinze outils du ", h("em", "Petit guide du plaidoyer citoyen"),
        " (Justice et Paix, 2020), et sept compléments tirés du manuel d'ULB-Coopération (2021). " +
        "Chaque outil a deux faces : le guide, qui explique, et l'atelier, où l'on remplit."),
      h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)" } },
        "L'ordre proposé est pédagogique. Un plaidoyer réel avance rarement ainsi : on revient sur l'analyse " +
        "quand le terrain la contredit, et c'est très bien.")
    )
  );

  for (const cle of ["voir", "juger", "agir"]) {
    const pt = PARTIES[cle];
    const outils = ORDRE.map(n => OUTILS.find(o => o.id === n)).filter(o => o && o.partie === cle);
    bloc.append(
      h("section", { dataset: { encre: cle }, style: { marginBottom: "var(--e6)" } },
        h("h2", { style: { color: "var(--accent)", marginBottom: "var(--e1)" } }, `${pt.num}. ${pt.titre}`),
        h("p", { style: { color: "var(--encre-2)", maxWidth: "var(--lisible)" } }, pt.intro),
        h("div.grille.deux", { style: { marginTop: "var(--e4)" } },
          outils.map(o => vignette(o, p))
        )
      )
    );
  }

  return bloc;
}

function vignette(o, projet) {
  const e = etatAtelier(o.atelier, projet);
  const pct = Math.round(e.taux * 100);
  return h("a.carte", {
    href: "#/guide/" + o.id,
    style: { textDecoration: "none", color: "inherit", padding: "var(--e4)", display: "block" }
  },
    h("div", { style: { display: "flex", alignItems: "center", gap: "var(--e2)", marginBottom: "var(--e2)" } },
      h("span.num", { style: { display: "grid", placeItems: "center", width: "24px", height: "24px", borderRadius: "50%", background: "var(--accent-clair)", color: "var(--accent)", fontSize: "var(--t-xs)", fontWeight: "700", flex: "none" } }, o.id),
      h("b", { style: { fontFamily: "var(--titre)" } }, o.titre),
      o.complement ? h("span.puce-etq", { style: { marginLeft: "auto" } }, "complément") : null
    ),
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", margin: "0 0 var(--e3)" } }, o.resume),
    h("div.jauge", h("i", { style: { width: pct + "%" } })),
    h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", marginTop: "4px" } },
      pct === 0 ? "atelier vierge" : pct >= 90 ? "atelier complet" : `atelier rempli à ${pct} %`)
  );
}

/* ---------- Fiche ---------- */

function fiche(param) {
  const o = OUTILS.find(x => String(x.id) === String(param));
  if (!o) return h("div.vide", h("h3", "Outil introuvable"), h("p", "Le numéro demandé n'existe pas."),
    h("a.btn", { href: "#/guide" }, "Retour au sommaire"));

  const pt = PARTIES[o.partie];
  const phase = PHASES.find(f => f.cle === o.phase);
  const a = ATELIERS[o.atelier];
  const e = etatAtelier(o.atelier, Store.projet);
  const voisins = ORDRE.map(n => OUTILS.find(x => x.id === n));
  const i = voisins.findIndex(x => x.id === o.id);

  return h("div", { dataset: { encre: o.partie } },
    h("div.fiche-entete.prose",
      h("div.surtitre", `${pt.titre} · ${phase?.nom || ""}${o.complement ? " · complément" : ""}`),
      h("h1", `${o.id}. ${o.titre}`),
      h("p.resume", o.resume)
    ),

    h("div.prose",
      h("h3", "Objectif"),
      h("p", { html: o.objectif }),

      o.methode?.length ? h("div", h("h3", "Méthode"),
        h("ul", o.methode.map(m => h("li", { html: m })))) : null,

      o.pointcle ? h("div.encart", h("b", "Point clé — "), h("span", { html: o.pointcle })) : null,

      o.exemple ? h("div", h("h3", "Exemple"),
        h("p", { style: { fontStyle: "italic", color: "var(--encre-2)" }, html: o.exemple })) : null,

      o.questions?.length ? h("div", h("h3", "Questions à se poser"),
        h("ul", o.questions.map(q => h("li", h("span", { html: q }),
          " ", h("button.btn.mini.fantome", {
            title: "Noter cette question dans le carnet de bord",
            onclick: () => versCarnet(o, q)
          }, "→ carnet")
        )))) : null,

      o.source ? h("p.source", { html: "Source : " + o.source }) : null
    ),

    h("div.carte", { style: { marginTop: "var(--e6)" } },
      h("div.carte-titre", "L'atelier"),
      h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } },
        a?.type === "renvoi" ? a.texte : "Remplissez cet outil sur votre propre cause. Tout est enregistré au fil de la frappe."),
      h("div.jauge", h("i", { style: { width: Math.round(e.taux * 100) + "%" } })),
      h("div.rangee", { style: { marginTop: "var(--e3)" } },
        h("a.btn.primaire", { href: a?.type === "renvoi" ? "#/" + a.vers : "#/atelier/" + o.atelier }, "Ouvrir l'atelier"),
        h("button.btn", { onclick: () => carteDepuis(o) }, "En faire une carte de révision"),
        h("button.btn.fantome", { onclick: () => copier(texteFiche(o), "Fiche copiée") }, "Copier la fiche")
      )
    ),

    h("nav.rangee", { style: { marginTop: "var(--e5)", justifyContent: "space-between" } },
      i > 0 ? h("a.btn", { href: "#/guide/" + voisins[i - 1].id }, "← " + voisins[i - 1].titre) : h("span"),
      h("a.btn.fantome", { href: "#/guide" }, "Sommaire"),
      i < voisins.length - 1 ? h("a.btn", { href: "#/guide/" + voisins[i + 1].id }, voisins[i + 1].titre + " →") : h("span")
    )
  );
}

/* ---------- Passerelles ---------- */

function versCarnet(o, question) {
  Store.majProjet(p => {
    p.journal.unshift({
      id: id("jrn"), date: Date.now(), type: "question",
      titre: `Question — ${o.titre}`,
      texte: sansBalises(question) + "\n\n"
    });
  }, "question au carnet");
  note("Question notée dans le carnet");
}

function carteDepuis(o) {
  Store.maj(e => {
    e.revision.perso.push({
      id: id("crt"), q: `${o.titre} — à quoi sert cet outil ?`,
      r: sansBalises(o.objectif), paquet: "perso", origine: "outil:" + o.id
    });
  }, "nouvelle carte");
  note("Carte ajoutée au paquet personnel");
}

function texteFiche(o) {
  const s = sansBalises;
  return [
    `${o.id}. ${o.titre}`, "",
    s(o.objectif), "",
    ...(o.methode || []).map(m => "— " + s(m)), "",
    o.pointcle ? "Point clé : " + s(o.pointcle) : "",
    o.exemple ? "\nExemple : " + s(o.exemple) : "",
    o.questions?.length ? "\nQuestions :\n" + o.questions.map(q => "  · " + s(q)).join("\n") : "",
    o.source ? "\nSource : " + s(o.source) : ""
  ].filter(x => x !== "").join("\n");
}

const sansBalises = s => String(s ?? "").replace(/<[^>]+>/g, "");
