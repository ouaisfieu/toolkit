/* ============================================================
   TABLEAU DE BORD — l'état de la campagne en un écran.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store } from "../core/store.js";
import { avancement, prochainesEtapes, aujourdhui } from "../core/avancement.js";
import { PARTIES } from "../data/outils.js";
import { aller } from "../core/router.js";
import { demander } from "../core/ui.js";

const dateCourte = t => new Date(t).toLocaleDateString("fr-BE", { day: "numeric", month: "short" });

export default {
  titre: () => Store.projet?.nom || "Tableau de bord",

  actions() {
    return [
      h("button.btn", { onclick: async () => {
        const nom = await demander("Renommer la campagne", { valeur: Store.projet.nom });
        if (nom) { Store.majProjet(p => { p.nom = nom; }, "renommage"); aller("accueil"); }
      } }, "Renommer"),
      h("button.btn.primaire", { onclick: () => aller("dossier") }, "Voir le dossier")
    ];
  },

  rendre() {
    const p = Store.projet;
    const av = avancement(p);
    const etapes = prochainesEtapes(p);
    const vierge = av.global < 0.02 && !p.acteurs.length && !p.journal.length;

    return h("div",
      enTete(p),
      vierge ? demarrage() : null,
      h("div.grille.trois", { style: { marginBottom: "var(--e5)" } },
        ...["voir", "juger", "agir"].map(cle => carteAvancement(cle, av.parties[cle]))
      ),
      h("div.grille.deux",
        h("div",
          etapes.length ? h("div.carte",
            h("div.carte-titre", "Ce qui vient ensuite"),
            h("p.aide", { style: { color: "var(--encre-3)", fontSize: "var(--t-xs)", marginTop: "-6px" } },
              "Suggestions, pas obligations : un plaidoyer se mène rarement dans l'ordre du manuel."),
            h("div", { style: { display: "grid", gap: "var(--e2)" } },
              etapes.map(e => h("a.acteur-ligne", { href: e.vers, style: { textDecoration: "none", color: "inherit" } },
                h("span", h("span", e.titre), h("small", e.raison)),
                h("span", { style: { color: "var(--encre-3)" } }, "→")
              ))
            )
          ) : h("div.carte",
            h("div.carte-titre", "Tout est entamé"),
            h("p", "Les vingt-deux outils ont été ouverts au moins une fois. La suite se joue dans le carnet de bord et le plan d'action.")
          ),
          agenda(p)
        ),
        h("div",
          chiffres(p),
          message(p),
          dernieresNotes(p)
        )
      )
    );
  }
};

function enTete(p) {
  return h("div", { style: { marginBottom: "var(--e5)" } },
    h("h1", p.nom),
    h("p", { style: { color: "var(--encre-2)", maxWidth: "var(--lisible)" } },
      p.sujet || h("button.btn.mini", {
        onclick: async () => {
          const s = await demander("En une phrase, de quoi parle cette campagne ?", { placeholder: "Obtenir des pistes cyclables séparées sur l'axe X" });
          if (s) { Store.majProjet(x => { x.sujet = s; }, "sujet"); aller("accueil"); }
        }
      }, "Décrire la campagne en une phrase")
    )
  );
}

function demarrage() {
  return h("div.carte", { style: { borderColor: "var(--accent)" } },
    h("div.carte-titre", "Par où commencer"),
    h("p", "Trois entrées possibles, selon ce dont vous disposez déjà :"),
    h("div.grille.trois", { style: { marginTop: "var(--e3)" } },
      lien("Lire le guide", "Les 22 outils, leur méthode et leurs pièges. À parcourir avant de remplir.", "#/guide"),
      lien("Poser le problème", "L'arbre à problème : causes, tronc, conséquences. C'est le matériau de tout le reste.", "#/atelier/arbre"),
      lien("Cartographier", "Qui décide, qui influence, qui hésite. La carte qui alimente le ciblage et le message.", "#/acteurs")
    ),
    h("p.aide", { style: { marginTop: "var(--e4)", fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
      "Vous avez déjà travaillé dans l'Atelier plaidoyer ou dans KERN ? ",
      h("a", { href: "#/reglages" }, "Importez le fichier"), " : les campagnes, acteurs et notes sont repris.")
  );
}

const lien = (titre, texte, href) => h("a", {
  href, style: {
    display: "block", padding: "var(--e3)", border: "1px solid var(--bord)", borderRadius: "var(--r2)",
    textDecoration: "none", color: "inherit"
  }
}, h("b", titre), h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", margin: "4px 0 0" } }, texte));

function carteAvancement(cle, part) {
  const pt = PARTIES[cle];
  const pct = Math.round(part.taux * 100);
  return h("div.carte", { dataset: { encre: cle }, style: { padding: "var(--e4)" } },
    h("div", { style: { display: "flex", alignItems: "baseline", gap: "var(--e2)", marginBottom: "var(--e2)" } },
      h("b", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)", color: "var(--accent)" } }, pt.titre),
      h("span", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } }, pt.accroche),
      h("span", { style: { marginLeft: "auto", fontVariantNumeric: "tabular-nums", fontSize: "var(--t-sm)" } }, pct + " %")
    ),
    h("div.jauge", h("i", { style: { width: pct + "%" } })),
    h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", margin: "var(--e2) 0 0" } }, pt.intro)
  );
}

function chiffres(p) {
  const enRetard = p.taches.filter(t => t.colonne !== "fait" && t.echeance && t.echeance < aujourdhui()).length;
  return h("div.stats", { style: { marginBottom: "var(--e4)" } },
    stat(p.acteurs.length, "acteur·rice·s", "#/acteurs"),
    stat(p.objectifs.length, "objectifs", "#/objectifs"),
    stat(p.taches.filter(t => t.colonne !== "fait").length, enRetard ? `à faire — ${enRetard} en retard` : "à faire", "#/taches"),
    stat(p.sources.length, "sources", "#/sources")
  );
}

const stat = (n, quoi, href) => h("a.stat", { href, style: { textDecoration: "none", color: "inherit", display: "block" } },
  h("b", n), h("span", quoi));

function message(p) {
  const m = p.ateliers?.message;
  if (!m?.accroche && !m?.demande) return null;
  return h("div.carte",
    h("div.carte-titre", "Le message"),
    m.accroche && h("p", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)" } }, m.accroche),
    m.demande && h("p", { style: { fontSize: "var(--t-sm)" } }, h("b", "Nous demandons : "), m.demande),
    h("a.btn.mini", { href: "#/atelier/message" }, "Retravailler")
  );
}

function agenda(p) {
  const lignes = [];
  for (const t of p.taches) if (t.colonne !== "fait" && t.echeance) lignes.push({ date: t.echeance, quoi: t.titre, ou: "#/taches", type: "tâche" });
  for (const l of p.ateliers?.fenetres?.lignes || []) if (l.date && l.quoi) lignes.push({ date: l.date, quoi: l.quoi, ou: "#/atelier/fenetres", type: "fenêtre" });
  for (const o of p.objectifs) if (o.echeance) lignes.push({ date: o.echeance, quoi: o.decision || "Objectif", ou: "#/objectifs", type: "objectif" });
  if (!lignes.length) return null;

  const auj = aujourdhui();
  lignes.sort((a, b) => a.date.localeCompare(b.date));
  const aVenir = lignes.filter(l => l.date >= auj).slice(0, 6);
  const passees = lignes.filter(l => l.date < auj);

  return h("div.carte",
    h("div.carte-titre", "Échéances"),
    passees.length ? h("p", { style: { fontSize: "var(--t-sm)", color: "var(--danger)" } },
      `${passees.length} échéance(s) dépassée(s)`) : null,
    h("div", { style: { display: "grid", gap: "var(--e2)" } },
      aVenir.map(l => h("a", { href: l.ou, style: { display: "flex", gap: "var(--e3)", textDecoration: "none", color: "inherit", fontSize: "var(--t-sm)" } },
        h("span", { style: { color: "var(--accent)", fontVariantNumeric: "tabular-nums", minWidth: "58px" } }, dateCourte(l.date)),
        h("span", l.quoi),
        h("span", { style: { marginLeft: "auto", fontSize: "var(--t-xs)", color: "var(--encre-3)" } }, l.type)
      ))
    )
  );
}

function dernieresNotes(p) {
  const notes = [...p.journal].sort((a, b) => b.date - a.date).slice(0, 3);
  if (!notes.length) return null;
  return h("div.carte",
    h("div.carte-titre", "Carnet de bord"),
    notes.map(n => h("div", { style: { marginBottom: "var(--e3)" } },
      h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } }, dateCourte(n.date)),
      h("b", n.titre || "Sans titre"),
      h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", margin: "2px 0 0" } },
        (n.texte || "").slice(0, 140) + ((n.texte || "").length > 140 ? "…" : ""))
    )),
    h("a.btn.mini", { href: "#/journal" }, "Tout le carnet")
  );
}
