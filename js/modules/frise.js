/* ============================================================
   FRISE — la campagne dans le temps.

   En plaidoyer, on ne démontre pas que le résultat est le sien :
   on démontre qu'on y a contribué. Cela suppose de pouvoir
   montrer la suite des faits — qui a bougé, quand, après quoi.

   Rien n'est saisi ici : la frise assemble ce que les autres
   modules ont déjà daté.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store } from "../core/store.js";
import { frise, trajectoire, mouvements, TYPES } from "../core/histoire.js";
import { POSITIONS } from "../data/referentiels.js";
import { rafraichir } from "../core/router.js";

let filtre = "";
let avenir = true;

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const jourCourt = t => new Date(t).toLocaleDateString("fr-BE", { day: "numeric", month: "short" });
const clefMois = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth()).padStart(2, "0"); };
const nomMois = c => { const [a, m] = c.split("-"); return MOIS[+m] + " " + a; };

export default {
  titre: "Frise",
  encre: "juger",

  actions() {
    return [
      h("div.groupe-btn",
        h("button.btn", { "aria-pressed": avenir, onclick: () => { avenir = true; rafraichir(); } }, "Tout"),
        h("button.btn", { "aria-pressed": !avenir, onclick: () => { avenir = false; rafraichir(); } }, "Passé"))
    ];
  },

  rendre() {
    const p = Store.projet;
    const points = frise(p, { avenir }).filter(x => !filtre || x.type === filtre);
    const mvt = mouvements(p);

    if (!frise(p).length) {
      return h("div",
        h("div.fiche-entete", h("h1", "Frise"),
          h("p.resume", "La campagne dans le temps : bascules d'acteur·rice·s, entrées du carnet, échéances, tâches terminées.")),
        h("div.vide",
          h("h3", "Rien à situer dans le temps"),
          h("p", "La frise se remplit toute seule au fil du travail : dès qu'un·e acteur·rice change de position, " +
            "qu'une entrée est écrite au carnet ou qu'une échéance est notée, elle apparaît ici."),
          h("div", { style: { marginTop: "var(--e4)" } },
            h("a.btn.primaire", { href: "#/journal" }, "Écrire au carnet"), " ",
            h("a.btn", { href: "#/acteurs" }, "Cartographier"))));
    }

    const parMois = new Map();
    for (const x of points) {
      const c = clefMois(x.quand);
      if (!parMois.has(c)) parMois.set(c, []);
      parMois.get(c).push(x);
    }

    return h("div",
      h("div.fiche-entete",
        h("h1", "Frise de campagne"),
        h("p.resume", "Ce qui s'est passé, dans l'ordre. C'est la matière du récit qu'on fera devant un bailleur, " +
          "une assemblée générale ou une commission.")),

      mvt.total ? h("div.stats", { style: { marginBottom: "var(--e5)" } },
        h("div.stat", h("b", mvt.total), h("span", "bascules de position")),
        h("div.stat", { style: { borderColor: "color-mix(in srgb, var(--agir) 40%, var(--bord))" } },
          h("b", { style: { color: "var(--agir)" } }, mvt.versNous), h("span", "vers nous")),
        h("div.stat", { style: { borderColor: "color-mix(in srgb, var(--juger) 40%, var(--bord))" } },
          h("b", { style: { color: "var(--juger)" } }, mvt.contreNous), h("span", "en sens inverse")),
        h("div.stat", h("b", points.length), h("span", "événements"))
      ) : null,

      h("div.rangee.no-print", { style: { marginBottom: "var(--e4)" } },
        h("div.groupe-btn",
          h("button.btn", { "aria-pressed": !filtre, onclick: () => { filtre = ""; rafraichir(); } }, "Tout"),
          Object.entries(TYPES).filter(([c]) => points.some(x => x.type === c) || filtre === c)
            .map(([c, t]) => h("button.btn", { "aria-pressed": filtre === c, onclick: () => { filtre = c; rafraichir(); } }, t.nom)))),

      h("div", [...parMois.entries()].map(([c, liste]) => h("section", { style: { marginBottom: "var(--e6)" } },
        h("h2", { style: { fontSize: "var(--t-md)", color: "var(--encre-3)", marginBottom: "var(--e3)" } }, nomMois(c)),
        h("div", { style: { display: "grid", gap: "var(--e2)" } }, liste.map(evenement))
      ))),

      trajectoires(p)
    );
  }
};

function evenement(x) {
  const t = TYPES[x.type] || { nom: x.type, encre: "" };
  const futur = x.quand > Date.now();
  const corps = h("div", { style: { flex: 1, minWidth: 0 } },
    h("div", { style: { fontWeight: x.type === "position" ? "600" : "400" } }, x.texte || "—"),
    x.detail ? h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", marginTop: "2px" } },
      x.detail.length > 160 ? x.detail.slice(0, 160) + "…" : x.detail) : null
  );

  const ligne = h(x.vers ? "a" : "div", {
    href: x.vers || null,
    dataset: { encre: t.encre },
    style: {
      display: "flex", gap: "var(--e3)", alignItems: "flex-start",
      padding: "var(--e2) var(--e3)", borderRadius: "var(--r2)",
      border: "1px solid var(--bord)", background: "var(--surface)",
      textDecoration: "none", color: "inherit",
      opacity: futur ? ".72" : "1",
      borderLeft: "3px solid " + (futur ? "var(--bord-fort)" : "var(--accent)")
    }
  },
    h("span", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", minWidth: "58px", fontVariantNumeric: "tabular-nums", paddingTop: "2px" } },
      jourCourt(x.quand)),
    corps,
    h("span.puce-etq", { style: { flex: "none" } }, futur ? "à venir · " + t.nom : t.nom)
  );
  return ligne;
}

function trajectoires(p) {
  const bouges = p.acteurs.filter(a => trajectoire(p, a.id).length);
  if (!bouges.length) return null;

  return h("div.carte", { style: { marginTop: "var(--e6)" } },
    h("div.carte-titre", "Trajectoires"),
    h("p.aide", "Le déplacement des acteur·rice·s témoigne des progrès du plaidoyer — y compris l'apparition d'adversaires, " +
      "qui signale surtout qu'on est devenu visible."),
    h("div", { style: { display: "grid", gap: "var(--e4)", marginTop: "var(--e3)" } },
      bouges.map(a => {
        const t = trajectoire(p, a.id).filter(e => e.type === "position");
        if (!t.length) return null;
        const etapes = [t[0].avant, ...t.map(e => e.apres)];
        return h("div",
          h("div", { style: { fontWeight: "600", fontSize: "var(--t-sm)", marginBottom: "4px" } }, a.nom || "Sans nom"),
          h("div", { style: { display: "flex", gap: "var(--e2)", alignItems: "center", flexWrap: "wrap" } },
            etapes.map((cle, i) => [
              i ? h("span", { style: { color: "var(--encre-3)" } }, "→") : null,
              h("span.puce-etq", {
                style: {
                  background: cle === "allie" ? "var(--agir-clair)" : cle === "adversaire" ? "var(--juger-clair)" : "var(--voir-clair)",
                  color: cle === "allie" ? "var(--agir)" : cle === "adversaire" ? "var(--juger)" : "var(--voir)",
                  fontWeight: i === etapes.length - 1 ? "600" : "400"
                },
                title: i ? jourCourt(t[i - 1].date) : "au départ"
              }, POSITIONS.find(x => x.cle === cle)?.nom || "non située")
            ])
          )
        );
      })
    )
  );
}
