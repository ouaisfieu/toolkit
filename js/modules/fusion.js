/* ============================================================
   FUSION — l'écran d'arbitrage.

   Trois temps : on ouvre le fichier de l'autre, on choisit quelle
   campagne comparer à laquelle, puis on tranche. Le résultat part
   dans une nouvelle campagne : l'original n'est jamais écrasé.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { comparer, appliquer, apparierProjets } from "../core/fusion.js";
import { importerFichier } from "../core/importer.js";
import { choisirFichier } from "../core/fs.js";
import { rafraichir, aller } from "../core/router.js";
import { note, confirmer } from "../core/ui.js";

let siens = null;        // campagnes du fichier ouvert
let paires = [];
let choixPaire = 0;
let comparaison = null;
let choix = {};
let nomFichier = "";

export default {
  titre: "Fusion",

  actions() {
    return siens ? [h("button.btn.fantome", { onclick: () => { reset(); rafraichir(); } }, "Recommencer")] : [];
  },

  rendre() {
    if (!siens) return accueil();
    if (!comparaison) return choixCampagne();
    return arbitrage();
  },

  demonter() { /* l'état survit à la navigation : on peut aller vérifier ailleurs */ }
};

function reset() { siens = null; comparaison = null; choix = {}; paires = []; choixPaire = 0; }

/* ---------- 1. Ouvrir le fichier ---------- */

function accueil() {
  return h("div",
    h("div.fiche-entete",
      h("h1", "Fusionner deux versions"),
      h("p.resume", "Quand plusieurs personnes ont travaillé chacune de leur côté, cet écran compare les deux " +
        "fichiers et vous laisse trancher, ligne par ligne.")),

    h("div.carte",
      h("div.carte-titre", "Ouvrir le fichier de l'autre"),
      h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } },
        "Un export Toolkit (.json ou .zip). La campagne de cette personne sera comparée à la vôtre — " +
        "rien ne sera modifié tant que vous n'aurez pas validé."),
      h("button.btn.primaire", { onclick: ouvrir }, "Choisir un fichier")),

    h("div.carte",
      h("div.carte-titre", "Comment ça marche"),
      h("ol", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", paddingLeft: "1.2em" } },
        h("li", "Ce qui est identique des deux côtés est ignoré."),
        h("li", "Ce qui n'existe que chez l'autre est proposé à l'ajout — jamais imposé."),
        h("li", "Ce qui diffère des deux côtés vous est montré côte à côte : vous gardez le vôtre, prenez le sien, ou les deux."),
        h("li", "Le résultat crée une nouvelle campagne. Vos deux versions d'origine restent intactes.")),
      h("p.aide", "Les acteur·rice·s sont appariés par identifiant, et à défaut par nom : " +
        "si vous avez tou·te·s les deux ajouté « l'échevine de la mobilité », l'application le voit."))
  );
}

async function ouvrir() {
  const fichier = await choisirFichier(".json,.zip");
  if (!fichier) return;
  let r;
  try { r = await importerFichier(fichier); }
  catch (e) { note("Lecture impossible : " + e.message, "erreur"); return; }

  const liste = r.projets || r.etat?.projets || [];
  if (!liste.length) { note("Aucune campagne dans ce fichier", "erreur"); return; }

  siens = liste;
  nomFichier = fichier.name;
  paires = apparierProjets(Store.projets, siens);
  choixPaire = 0;
  rafraichir();
}

/* ---------- 2. Choisir quelle campagne ---------- */

function choixCampagne() {
  const paire = paires[choixPaire];
  let mienId = paire.mien?.id || Store.etat.actif;

  return h("div",
    h("div.fiche-entete",
      h("h1", "Que comparer ?"),
      h("p.resume", `« ${nomFichier} » contient ${siens.length} campagne(s).`)),

    h("div.carte",
      h("div.champ",
        h("label", "Campagne du fichier"),
        h("select", { onchange: e => { choixPaire = +e.target.value; rafraichir(); } },
          paires.map((p, i) => h("option", { value: i, selected: i === choixPaire },
            p.sien.nom + ` — ${p.sien.acteurs?.length || 0} acteur·rice·s, ${p.sien.journal?.length || 0} note(s)`)))),

      h("div.champ",
        h("label", "À comparer avec la vôtre"),
        h("select", { onchange: e => mienId = e.target.value },
          Store.projets.map(p => h("option", { value: p.id, selected: p.id === mienId }, p.nom))),
        paire.mien ? h("p.aide", "Correspondance devinée d'après le nom et les acteur·rice·s en commun.")
          : h("p.aide", "Aucune correspondance évidente : vérifiez que c'est bien la même campagne.")),

      h("div.rangee",
        h("button.btn.primaire", {
          onclick: () => {
            const mien = Store.projets.find(p => p.id === mienId);
            comparaison = comparer(mien, paires[choixPaire].sien);
            comparaison.mienId = mienId;
            choix = {};
            rafraichir();
          }
        }, "Comparer"),
        h("button.btn.fantome", { onclick: () => { reset(); rafraichir(); } }, "Annuler")))
  );
}

/* ---------- 3. Arbitrer ---------- */

function arbitrage() {
  const { divergences, ajouts, retraits, identiques } = comparaison;
  const total = divergences.length + ajouts.length;

  if (!total) {
    return h("div",
      h("div.fiche-entete", h("h1", "Rien à fusionner")),
      h("div.vide",
        h("h3", "Les deux versions disent la même chose"),
        h("p", `${identiques} élément(s) identiques, aucune divergence. ` +
          (retraits.length ? `${retraits.length} élément(s) n'existent que chez vous — ils sont conservés.` : "")),
        h("button.btn", { style: { marginTop: "var(--e4)" }, onclick: () => { reset(); rafraichir(); } }, "Fermer")));
  }

  const groupes = new Map();
  for (const d of [...divergences, ...ajouts]) {
    if (!groupes.has(d.groupe)) groupes.set(d.groupe, []);
    groupes.get(d.groupe).push(d);
  }

  const decides = Object.keys(choix).length;

  return h("div",
    h("div.fiche-entete",
      h("h1", "Arbitrage"),
      h("p.resume", `${divergences.length} divergence(s), ${ajouts.length} ajout(s) proposé(s), ${identiques} élément(s) déjà identiques.`)),

    h("div.carte.no-print", { style: { position: "sticky", top: "0", zIndex: "10" } },
      h("div.rangee",
        h("span", { style: { fontSize: "var(--t-sm)" } }, h("b", decides), ` tranché(s) sur ${total}`),
        h("div.pousse.rangee.serree",
          h("button.btn.mini", { onclick: () => tout("mien") }, "Tout garder le mien"),
          h("button.btn.mini", { onclick: () => tout("sien") }, "Tout prendre le sien"),
          h("button.btn.mini", { onclick: () => tout("deux") }, "Tout garder les deux"),
          h("button.btn.mini.primaire", { onclick: valider }, "Fusionner"))),
      h("div.jauge", { style: { marginTop: "var(--e2)" } }, h("i", { style: { width: (decides / total * 100) + "%" } }))),

    [...groupes.entries()].map(([nom, liste]) => h("section", { style: { marginTop: "var(--e5)" } },
      h("h2", { style: { fontSize: "var(--t-md)", marginBottom: "var(--e3)" } }, nom,
        h("span", { style: { color: "var(--encre-3)", fontWeight: "400", fontSize: "var(--t-xs)", marginLeft: "8px" } },
          liste.length + " point(s)")),
      h("div", { style: { display: "grid", gap: "var(--e3)" } }, liste.map(ligne))
    )),

    retraits.length ? h("details", { style: { marginTop: "var(--e6)" } },
      h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--encre-3)" } },
        `${retraits.length} élément(s) que vous seul·e avez — conservés d'office`),
      h("ul", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)", marginTop: "var(--e2)" } },
        retraits.map(r => h("li", `${r.groupe} — ${r.label}`)))) : null
  );
}

function ligne(d) {
  const c = choix[d.id];
  const ajout = !d.mien;

  const bloc = (titre, valeur, actif, quoi) => h("div", {
    onclick: () => { choix[d.id] = quoi; rafraichir(); },
    style: {
      flex: "1", minWidth: "0", cursor: "pointer", padding: "var(--e3)",
      border: "1px solid " + (actif ? "var(--accent)" : "var(--bord)"),
      background: actif ? "var(--accent-clair)" : "var(--surface)",
      borderRadius: "var(--r2)"
    }
  },
    h("div", { style: { fontSize: "var(--t-xs)", color: actif ? "var(--accent)" : "var(--encre-3)", fontWeight: "600", marginBottom: "4px" } }, titre),
    h("div", { style: { fontSize: "var(--t-sm)", whiteSpace: "pre-wrap", wordBreak: "break-word" } },
      (valeur || "— vide —").slice(0, 400))
  );

  return h("div.carte", { style: { padding: "var(--e4)", borderColor: c ? "var(--bord)" : "var(--bord-fort)" } },
    h("div.rangee", { style: { marginBottom: "var(--e3)" } },
      h("b", { style: { fontSize: "var(--t-sm)" } }, d.label),
      ajout ? h("span.puce-etq", "nouveau chez l'autre") : null,
      c ? h("span.puce-etq.actif.pousse", c === "mien" ? "le mien" : c === "sien" ? "le sien" : "les deux") : null),

    h("div", { style: { display: "flex", gap: "var(--e2)", flexWrap: "wrap" } },
      ajout ? null : bloc("Ma version", d.mien, c === "mien", "mien"),
      bloc(ajout ? "Chez l'autre" : "Sa version", d.sien, c === "sien", "sien")),

    h("div.rangee", { style: { marginTop: "var(--e2)" } },
      ajout
        ? h("button.btn.mini", { onclick: () => { choix[d.id] = "mien"; rafraichir(); } }, "Ne pas ajouter")
        : h("button.btn.mini", { onclick: () => { choix[d.id] = "deux"; rafraichir(); } },
            d.collection ? "Garder les deux entrées" : "Garder les deux textes"))
  );
}

function tout(quoi) {
  for (const d of [...comparaison.divergences, ...comparaison.ajouts]) choix[d.id] = quoi;
  rafraichir();
}

async function valider() {
  const mien = Store.projets.find(p => p.id === comparaison.mienId);
  const sien = paires[choixPaire].sien;
  const restants = [...comparaison.divergences, ...comparaison.ajouts].filter(d => !choix[d.id]).length;

  if (restants && !await confirmer(
    `${restants} point(s) non tranché(s)`,
    { detail: "Ils seront réglés en gardant votre version. Continuer ?", danger: false, ok: "Fusionner" })) return;

  const fusionne = appliquer(mien, sien, choix, comparaison);
  fusionne.id = id("prj");
  fusionne.nom = mien.nom + " (fusionnée)";
  fusionne.cree = Date.now();

  Store.maj(e => { e.projets.push(fusionne); e.actif = fusionne.id; }, "fusion");
  note("Campagne fusionnée créée — vos deux versions d'origine sont intactes");
  reset();
  aller("accueil");
}
