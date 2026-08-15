/* ============================================================
   PUBLIPOSTAGE — une lettre par destinataire.

   L'action la plus classique du plaidoyer : le même texte adressé
   à trente élu·es, avec le nom, la fonction et l'accroche qui
   changent. Ici, le modèle vient de la Rédaction et les
   destinataires de la cartographie.

   Sortie au choix : documents dans la campagne, archive .zip
   (markdown ou Word), ou un seul document à imprimer, une lettre
   par page.
   ============================================================ */

import { h, autoGrandir, debounce } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { md } from "../core/md.js";
import { MODELES } from "../data/modeles.js";
import { POSITIONS } from "../data/referentiels.js";
import { zip } from "../core/zip.js";
import { markdownEnDocx } from "../core/docx.js";
import { nomFichier } from "../core/exporter.js";
import { telecharger, note } from "../core/ui.js";
import { rafraichir, aller } from "../core/router.js";

let source = null;          // { sorte: "doc"|"modele", id }
let choisis = new Set();
let filtre = { position: "", influenceMin: 0 };
let apercuIndex = 0;

const CHAMPS = [
  ["nom", "le nom de la personne"],
  ["orga", "son organisation"],
  ["fonction", "son type (élu·e, association…)"],
  ["courriel", "son courriel"],
  ["lieu", "sa commune"],
  ["campagne", "le nom de la campagne"],
  ["sujet", "le sujet de la campagne"],
  ["accroche", "l'accroche du message"],
  ["demande", "l'action demandée"],
  ["date", "la date du jour"]
];

export default {
  titre: "Publipostage",
  encre: "agir",

  rendre() {
    const p = Store.projet;

    if (!p.acteurs.length) {
      return h("div",
        h("div.fiche-entete", h("h1", "Publipostage")),
        h("div.vide", h("h3", "Aucun destinataire"),
          h("p", "Le publipostage puise dans la cartographie : commencez par y recenser les personnes à qui vous écrivez."),
          h("a.btn.primaire", { href: "#/acteurs", style: { marginTop: "var(--e4)" } }, "Aller à la cartographie")));
    }

    const destinataires = p.acteurs.filter(a =>
      (!filtre.position || a.position === filtre.position) &&
      (a.influence ?? 0) >= filtre.influenceMin);

    if (!choisis.size) destinataires.forEach(a => choisis.add(a.id));
    const retenus = destinataires.filter(a => choisis.has(a.id));
    const modele = texteSource(p);

    return h("div",
      h("div.fiche-entete",
        h("h1", "Publipostage"),
        h("p.resume", "Un modèle, N destinataires. Les marques entre doubles accolades sont remplacées pour chacun·e.")),

      h("div.grille.deux",
        h("div",
          h("div.carte",
            h("div.carte-titre", "1. Le modèle"),
            h("div.champ",
              h("select", { onchange: e => { source = JSON.parse(e.target.value); rafraichir(); } },
                h("option", { value: JSON.stringify(null) }, "— choisir —"),
                p.docs.length ? h("optgroup", { label: "Mes documents" },
                  p.docs.map(d => h("option", {
                    value: JSON.stringify({ sorte: "doc", id: d.id }),
                    selected: source?.sorte === "doc" && source.id === d.id
                  }, d.nom))) : null,
                h("optgroup", { label: "Modèles" },
                  MODELES.filter(m => m.id !== "vierge").map(m => h("option", {
                    value: JSON.stringify({ sorte: "modele", id: m.id }),
                    selected: source?.sorte === "modele" && source.id === m.id
                  }, m.nom))))),
            source ? h("div",
              h("p.aide", "Modifiable ici sans toucher au document d'origine."),
              autoGrandir(h("textarea", {
                value: modele, rows: 12, style: { fontFamily: "var(--mono)", fontSize: "var(--t-xs)" },
                oninput: debounce(e => { brouillon = e.target.value; rafraichirApercu(); }, 300)
              }))) : null,
            h("details", { style: { marginTop: "var(--e3)" } },
              h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--accent)" } }, "Marques disponibles"),
              h("div", { style: { marginTop: "var(--e2)", display: "grid", gap: "3px" } },
                CHAMPS.map(([c, quoi]) => h("div", { style: { fontSize: "var(--t-xs)" } },
                  h("code", `{{${c}}}`), " — ", h("span", { style: { color: "var(--encre-3)" } }, quoi)))))),

          h("div.carte",
            h("div.carte-titre", "2. Les destinataires",
              h("span", { style: { marginLeft: "auto", fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
                `${retenus.length} retenu·e(s)`)),
            h("div.rangee", { style: { marginBottom: "var(--e3)" } },
              h("select", { style: { maxWidth: "160px" }, onchange: e => { filtre.position = e.target.value; choisis.clear(); rafraichir(); } },
                h("option", { value: "" }, "toutes positions"),
                POSITIONS.map(x => h("option", { value: x.cle, selected: filtre.position === x.cle }, x.nom))),
              h("label", { style: { fontSize: "var(--t-xs)", display: "flex", gap: "4px", alignItems: "center" } },
                "influence ≥",
                h("select", { style: { width: "auto" }, onchange: e => { filtre.influenceMin = +e.target.value; choisis.clear(); rafraichir(); } },
                  [0, 1, 2, 3, 4, 5].map(n => h("option", { value: n, selected: filtre.influenceMin === n }, n))))),
            h("div", { style: { display: "grid", gap: "2px", maxHeight: "34vh", overflowY: "auto" } },
              destinataires.map(a => h("label", {
                style: { display: "flex", gap: "var(--e2)", alignItems: "center", fontSize: "var(--t-sm)", padding: "2px 0" }
              },
                h("input", {
                  type: "checkbox", checked: choisis.has(a.id),
                  onchange: e => { e.target.checked ? choisis.add(a.id) : choisis.delete(a.id); rafraichir(); }
                }),
                h("span", { style: { flex: 1 } }, a.nom || "Sans nom",
                  a.orga ? h("span", { style: { color: "var(--encre-3)" } }, " · " + a.orga) : null),
                a.contact?.courriel ? h("span", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } }, "✉") : null)))),

          retenus.length && modele ? h("div.carte",
            h("div.carte-titre", "3. Produire"),
            h("div.rangee",
              h("button.btn.primaire", { onclick: () => versDocuments(retenus) }, `${retenus.length} documents dans la campagne`),
              h("button.btn", { onclick: () => versZip(retenus, "md") }, "Archive .md"),
              h("button.btn", { onclick: () => versZip(retenus, "docx") }, "Archive Word"),
              h("button.btn", { onclick: () => versUnSeul(retenus) }, "Un seul document"),
              h("button.btn.fantome", { onclick: () => copierAdresses(retenus) }, "Copier les adresses"))) : null
        ),

        h("div", { id: "zone-apercu" }, apercu(retenus))
      )
    );
  }
};

/* ---------- Le modèle ---------- */

let brouillon = null;

function texteSource(p) {
  if (brouillon != null) return brouillon;
  if (!source) return "";
  if (source.sorte === "doc") return p.docs.find(d => d.id === source.id)?.contenu || "";
  return MODELES.find(m => m.id === source.id)?.corps || "";
}

const rafraichirApercu = () => {
  const zone = document.getElementById("zone-apercu");
  if (!zone) return;
  const p = Store.projet;
  const retenus = p.acteurs.filter(a => choisis.has(a.id));
  zone.replaceChildren(apercu(retenus));
};

/* ---------- Remplacement ---------- */

function valeurs(p, a) {
  const m = p.ateliers?.message || {};
  return {
    nom: a.nom || "", orga: a.orga || "", fonction: a.type || "",
    courriel: a.contact?.courriel || "", lieu: a.contact?.lieu || "",
    campagne: p.nom, sujet: p.sujet || p.nom,
    accroche: m.accroche || "", demande: m.demande || "",
    probleme: m.probleme || "", importance: m.importance || "",
    cible: a.nom || "",
    date: new Date().toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" })
  };
}

export function fusionner(texte, v) {
  return String(texte).replace(/\{\{(\w+)\}\}/g, (_, c) =>
    v[c] && String(v[c]).trim() ? v[c] : `[${c}]`);
}

/* ---------- Aperçu ---------- */

function apercu(retenus) {
  const p = Store.projet;
  const modele = texteSource(p);
  if (!modele) return h("div.vide", h("h3", "Choisissez un modèle"), h("p", "L'aperçu s'affichera ici, destinataire par destinataire."));
  if (!retenus.length) return h("div.vide", h("h3", "Aucun destinataire retenu"));

  const i = Math.min(apercuIndex, retenus.length - 1);
  const a = retenus[i];
  const texte = fusionner(modele, valeurs(p, a));
  const manques = [...texte.matchAll(/\[(\w+)\]/g)].map(m => m[1]);

  return h("div.carte",
    h("div.rangee", { style: { marginBottom: "var(--e3)" } },
      h("b", { style: { fontSize: "var(--t-sm)" } }, `Aperçu ${i + 1}/${retenus.length}`),
      h("div.pousse.rangee.serree",
        h("button.btn.mini", { disabled: i === 0, onclick: () => { apercuIndex = i - 1; rafraichirApercu(); } }, "←"),
        h("button.btn.mini", { disabled: i >= retenus.length - 1, onclick: () => { apercuIndex = i + 1; rafraichirApercu(); } }, "→"))),
    manques.length ? h("div.encart", { style: { borderColor: "var(--alerte)" } },
      h("b", "À compléter : "), [...new Set(manques)].join(", ")) : null,
    h("div.md", { html: md(texte) })
  );
}

/* ---------- Sorties ---------- */

function lettres(retenus) {
  const p = Store.projet;
  const modele = texteSource(p);
  return retenus.map(a => ({
    acteur: a,
    nom: `${nomFichier(p.nom)}-${nomFichier(a.nom || "destinataire")}`,
    contenu: fusionner(modele, valeurs(p, a))
  }));
}

function versDocuments(retenus) {
  const l = lettres(retenus);
  Store.majProjet(p => {
    for (const x of l) p.docs.unshift({ id: id("doc"), nom: "Lettre — " + (x.acteur.nom || "destinataire"), contenu: x.contenu, modifie: Date.now() });
  }, "publipostage");
  note(`${l.length} document(s) créé(s) dans la Rédaction`);
  aller("editeur");
}

async function versZip(retenus, format) {
  const l = lettres(retenus);
  const fichiers = [];
  for (const x of l) {
    if (format === "docx") {
      const blob = markdownEnDocx(x.contenu, { titre: "Lettre — " + (x.acteur.nom || "") });
      fichiers.push({ nom: x.nom + ".docx", contenu: new Uint8Array(await blob.arrayBuffer()) });
    } else {
      fichiers.push({ nom: x.nom + ".md", contenu: x.contenu });
    }
  }
  fichiers.push({
    nom: "destinataires.csv",
    contenu: "﻿" + ["Nom;Organisation;Courriel;Fichier",
      ...l.map(x => `${x.acteur.nom};${x.acteur.orga || ""};${x.acteur.contact?.courriel || ""};${x.nom}.${format}`)].join("\r\n")
  });
  telecharger(zip(fichiers), `publipostage-${nomFichier(Store.projet.nom)}.zip`);
  note(`${l.length} lettre(s) dans l'archive`);
}

function versUnSeul(retenus) {
  const l = lettres(retenus);
  const contenu = l.map(x => x.contenu.trim()).join("\n\n---\n\n");
  Store.majProjet(p => {
    p.docs.unshift({
      id: id("doc"), nom: `Publipostage — ${l.length} lettres`, contenu, modifie: Date.now()
    });
  }, "publipostage");
  note("Document créé — chaque filet marque un saut de page à l'impression");
  aller("editeur");
}

function copierAdresses(retenus) {
  const adr = retenus.map(a => a.contact?.courriel).filter(Boolean);
  if (!adr.length) { note("Aucune adresse enregistrée dans la cartographie", "erreur"); return; }
  navigator.clipboard?.writeText(adr.join(", "));
  note(`${adr.length} adresse(s) copiée(s)`);
}
