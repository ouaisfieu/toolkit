/* ============================================================
   REVUE — l'écran de relecture.

   À ouvrir avant une réunion de stratégie, ou avant d'envoyer
   le dossier. Les constats sont ignorables : on peut les écarter,
   ils réapparaîtront si la situation ne change pas.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store } from "../core/store.js";
import { revue, NOMS_GRAVITE } from "../core/revue.js";
import { rafraichir } from "../core/router.js";
import { copier } from "../core/ui.js";

const COULEURS = { serieux: "var(--danger)", important: "var(--alerte)", confort: "var(--bord-fort)" };

export default {
  titre: "Revue",

  actions() {
    return [h("button.btn", { onclick: () => copier(texte(), "Revue copiée") }, "Copier la revue")];
  },

  rendre() {
    const p = Store.projet;
    const ecartes = new Set(p.revueEcartee || []);
    const tous = revue(p);
    const constats = tous.filter(c => !ecartes.has(c.cle));
    const masques = tous.filter(c => ecartes.has(c.cle));

    if (!tous.length) {
      return h("div",
        h("div.fiche-entete", h("h1", "Revue de campagne")),
        h("div.vide",
          h("h3", "Rien à signaler"),
          h("p", "La relecture automatique ne trouve pas d'incohérence. Cela ne veut pas dire que la stratégie est bonne — " +
            "seulement qu'elle est cohérente avec elle-même. Le reste se discute en équipe.")));
    }

    const parGravite = ["serieux", "important", "confort"]
      .map(g => [g, constats.filter(c => c.gravite === g)])
      .filter(([, l]) => l.length);

    return h("div",
      h("div.fiche-entete",
        h("h1", "Revue de campagne"),
        h("p.resume", "Ce qui est rempli mais ne tient pas debout. Chaque constat cite la raison méthodologique " +
          "qui le motive — libre à vous de ne pas être d'accord.")),

      h("div.stats", { style: { marginBottom: "var(--e5)" } },
        ...["serieux", "important", "confort"].map(g => h("div.stat", {
          style: { borderColor: "color-mix(in srgb, " + COULEURS[g] + " 45%, var(--bord))" }
        },
          h("b", { style: { color: COULEURS[g] } }, constats.filter(c => c.gravite === g).length),
          h("span", NOMS_GRAVITE[g].toLowerCase())))),

      parGravite.map(([g, liste]) => h("section", { style: { marginBottom: "var(--e6)" } },
        h("h2", { style: { fontSize: "var(--t-md)", marginBottom: "var(--e3)", color: COULEURS[g] } }, NOMS_GRAVITE[g]),
        h("div", { style: { display: "grid", gap: "var(--e3)" } }, liste.map(c => constat(c, g)))
      )),

      masques.length ? h("details", { style: { marginTop: "var(--e5)" } },
        h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--encre-3)" } },
          `${masques.length} constat(s) écarté(s)`),
        h("div", { style: { display: "grid", gap: "var(--e2)", marginTop: "var(--e3)" } },
          masques.map(c => h("div.rangee", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)" } },
            h("span", { style: { flex: 1 } }, c.titre),
            h("button.btn.mini.fantome", { onclick: () => reprendre(c.cle) }, "Reprendre"))))) : null
    );
  }
};

function constat(c, g) {
  return h("div.carte", { style: { borderLeft: "3px solid " + COULEURS[g], padding: "var(--e4)" } },
    h("div.rangee", { style: { alignItems: "flex-start" } },
      h("div", { style: { flex: 1 } },
        h("b", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)" } }, c.titre),
        h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", margin: "4px 0 0" } }, c.detail)),
      h("button.btn.mini.fantome.no-print", { title: "Écarter ce constat", onclick: () => ecarter(c.cle) }, "Écarter")),
    h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", fontStyle: "italic", margin: "var(--e2) 0 0" } }, c.pourquoi),
    c.vers ? h("a.btn.mini.no-print", { href: c.vers, style: { marginTop: "var(--e3)" } }, c.action || "Y aller") : null
  );
}

const ecarter = cle => { Store.majProjet(p => { (p.revueEcartee ||= []).push(cle); }, "constat écarté"); rafraichir(); };
const reprendre = cle => { Store.majProjet(p => { p.revueEcartee = (p.revueEcartee || []).filter(x => x !== cle); }, "constat repris"); rafraichir(); };

function texte() {
  const p = Store.projet;
  const ecartes = new Set(p.revueEcartee || []);
  const l = revue(p).filter(c => !ecartes.has(c.cle));
  return `Revue de campagne — ${p.nom}\n${new Date().toLocaleDateString("fr-BE")}\n\n` +
    l.map(c => `[${NOMS_GRAVITE[c.gravite]}] ${c.titre}\n  ${c.detail}\n  → ${c.pourquoi}`).join("\n\n");
}
