/* ============================================================
   RÉDACTION — éditeur markdown multi-documents.

   Reprend l'atelier d'écriture de « offre », mais branché sur la
   campagne : les modèles se remplissent avec le message, les
   objectifs, l'arbre à problème et la cible principale. Le
   parseur markdown est maison — aucun script distant, donc ça
   marche dans le train.
   ============================================================ */

import { h, $, debounce } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { md } from "../core/md.js";
import { MODELES, remplir } from "../data/modeles.js";
import { rafraichir, aller } from "../core/router.js";
import { modale, confirmer, note, telecharger, copier, demander } from "../core/ui.js";
import { nomFichier } from "../core/exporter.js";
import { markdownEnDocx } from "../core/docx.js";

let actif = null;
let mode = "split";

export default {
  titre: "Rédaction",
  large: true,

  actions() {
    return [
      h("div.groupe-btn",
        h("button.btn", { "aria-pressed": mode === "edition", onclick: () => { mode = "edition"; rafraichir(); } }, "Écrire"),
        h("button.btn", { "aria-pressed": mode === "split", onclick: () => { mode = "split"; rafraichir(); } }, "Deux volets"),
        h("button.btn", { "aria-pressed": mode === "apercu", onclick: () => { mode = "apercu"; rafraichir(); } }, "Lire")),
      h("button.btn.primaire", { onclick: nouveau }, "Nouveau")
    ];
  },

  rendre(params) {
    const p = Store.projet;
    if (params[0]) actif = params[0];
    if (!p.docs.some(d => d.id === actif)) actif = p.docs[0]?.id || null;

    $("#vue").classList.add("plein");

    if (!p.docs.length) {
      $("#vue").classList.remove("plein");
      return h("div.contenu",
        h("div.fiche-entete", h("h1", "Rédaction"),
          h("p.resume", "Lettres, notes de position, communiqués, comptes rendus. Les modèles se remplissent avec ce que contient déjà la campagne.")),
        h("div.grille.deux", MODELES.map(m => h("button.carte", {
          style: { textAlign: "left", cursor: "pointer", font: "inherit" },
          onclick: () => creerDepuis(m)
        },
          h("b", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)" } }, m.nom),
          h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)", margin: "4px 0 0" } }, m.resume)))));
    }

    const doc = p.docs.find(d => d.id === actif);
    const apercu = h("div.ed-apercu.md");
    const saisie = h("textarea.ed-saisie", {
      value: doc.contenu || "", spellcheck: "true",
      placeholder: "# Titre\n\nÉcrivez ici. Le markdown est rendu à droite.",
      oninput: e => {
        enregistrer(doc.id, e.target.value);
        rendreApercu(apercu, e.target.value);
      },
      onkeydown: e => {
        if (e.key === "Tab") { e.preventDefault(); inserer(saisie, "  "); }
        if ((e.ctrlKey || e.metaKey) && e.key === "b") { e.preventDefault(); entourer(saisie, "**"); }
        if ((e.ctrlKey || e.metaKey) && e.key === "i") { e.preventDefault(); entourer(saisie, "*"); }
      }
    });
    rendreApercu(apercu, doc.contenu || "");

    return h("div.editeur" + (mode === "split" ? "" : mode === "edition" ? ".mode-edition" : ".mode-apercu"),
      h("div.ed-fichiers",
        p.docs.map(d => h("div.f", {
          "aria-current": d.id === actif ? "true" : "false",
          onclick: () => { actif = d.id; rafraichir(); }
        },
          h("span", { style: { flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, d.nom || "sans titre"))),
        h("button.btn.mini.fantome.bloc", { style: { marginTop: "var(--e2)" }, onclick: nouveau }, "+ Nouveau"),
        h("hr"),
        h("div", { style: { display: "grid", gap: "4px" } },
          h("button.btn.mini.fantome", { onclick: () => renommer(doc.id) }, "Renommer"),
          h("button.btn.mini.fantome", { onclick: () => telecharger(doc.contenu || "", nomFichier(doc.nom) + ".md", "text/markdown") }, "Télécharger .md"),
          h("button.btn.mini.fantome", { onclick: () => copier(doc.contenu || "", "Document copié") }, "Copier"),
          h("button.btn.mini.fantome", { onclick: () => telecharger(markdownEnDocx(doc.contenu || "", { titre: doc.nom }), nomFichier(doc.nom) + ".docx") }, "Télécharger .docx"),
          h("button.btn.mini.fantome", { onclick: () => exporterHtml(doc) }, "Exporter en HTML"),
          h("button.btn.mini.fantome", { onclick: () => aller("publipostage") }, "Publiposter"),
          h("button.btn.mini.fantome.danger", { onclick: () => supprimer(doc.id) }, "Supprimer")),
        h("hr"),
        h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
          compte(doc.contenu || ""))
      ),
      mode === "apercu" ? null : saisie,
      mode === "edition" ? null : apercu
    );
  },

  demonter() { $("#vue").classList.remove("plein"); }
};

/* ---------- Documents ---------- */

const enregistrer = debounce((did, contenu) => {
  Store.majProjetLeger(p => {
    const d = p.docs.find(x => x.id === did);
    if (d) { d.contenu = contenu; d.modifie = Date.now(); }
  }, "document");
}, 220);

function rendreApercu(el, source) {
  el.innerHTML = md(source);
}

async function nouveau() {
  const choix = await modale({
    titre: "Nouveau document",
    corps: fermer => h("div", { style: { display: "grid", gap: "var(--e2)" } },
      MODELES.map(m => h("button.btn.bloc", {
        style: { justifyContent: "flex-start", textAlign: "left", height: "auto", padding: "var(--e3)" },
        onclick: () => fermer(m.id)
      }, h("span", h("b", m.nom), h("span", { style: { display: "block", fontSize: "var(--t-xs)", color: "var(--encre-3)", fontWeight: "400" } }, m.resume))))),
    actions: [{ texte: "Annuler", valeur: null }]
  });
  if (!choix) return;
  creerDepuis(MODELES.find(m => m.id === choix));
}

function creerDepuis(modele) {
  const p = Store.projet;
  const doc = {
    id: id("doc"), nom: modele.nom, modifie: Date.now(),
    contenu: remplir(modele.corps, valeursCampagne(p))
  };
  Store.majProjet(x => { x.docs.unshift(doc); }, "nouveau document");
  actif = doc.id;
  note("Document créé — les crochets signalent ce qui reste à compléter");
  aller("editeur/" + doc.id);
}

/** Ce que la campagne peut déjà fournir au modèle. */
function valeursCampagne(p) {
  const m = p.ateliers?.message || {};
  const arbre = p.ateliers?.arbre || {};
  const toc = p.ateliers?.toc || {};
  const cible = m.cible || p.acteurs.find(a => a.position === "indecis")?.nom || p.acteurs[0]?.nom || "";
  return {
    campagne: p.nom, sujet: p.sujet || p.nom,
    date: new Date().toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" }),
    lieu: "", cible,
    accroche: m.accroche, probleme: m.probleme || arbre.probleme,
    importance: m.importance, demande: m.demande,
    causes: arbre.causes, consequences: arbre.consequences, moyens: arbre.moyens,
    court: toc.court, moyen: toc.moyen, long: toc.long
  };
}

async function renommer(did) {
  const d = Store.projet.docs.find(x => x.id === did);
  const nom = await demander("Renommer le document", { valeur: d.nom });
  if (!nom) return;
  Store.majProjet(p => { p.docs.find(x => x.id === did).nom = nom; }, "renommage");
  rafraichir();
}

async function supprimer(did) {
  if (!await confirmer("Supprimer ce document ?")) return;
  Store.majProjet(p => { p.docs = p.docs.filter(x => x.id !== did); }, "suppression");
  actif = null;
  rafraichir();
}

function exporterHtml(doc) {
  const page = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${(doc.nom || "Document").replace(/[<>]/g, "")}</title>
<style>
  body{max-width:44em;margin:4rem auto;padding:0 1.5rem;font:16px/1.6 Georgia,serif;color:#1c1a17;background:#fbfaf7}
  h1,h2,h3{font-family:system-ui,sans-serif;line-height:1.2}
  table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:.4rem .6rem;text-align:left}
  blockquote{border-left:3px solid #ccc;margin:1.5rem 0;padding-left:1rem;color:#555}
  pre{background:#f3f1eb;padding:1rem;overflow-x:auto}code{font-family:ui-monospace,monospace}
  @media print{body{margin:0;max-width:none}}
</style></head><body>
${md(doc.contenu || "")}
</body></html>`;
  telecharger(page, nomFichier(doc.nom) + ".html", "text/html");
}

/* ---------- Aides à la frappe ---------- */

function inserer(ta, texte) {
  const d = ta.selectionStart, f = ta.selectionEnd;
  ta.value = ta.value.slice(0, d) + texte + ta.value.slice(f);
  ta.selectionStart = ta.selectionEnd = d + texte.length;
  ta.dispatchEvent(new Event("input"));
}

function entourer(ta, marque) {
  const d = ta.selectionStart, f = ta.selectionEnd;
  const sel = ta.value.slice(d, f);
  ta.value = ta.value.slice(0, d) + marque + sel + marque + ta.value.slice(f);
  ta.selectionStart = d + marque.length;
  ta.selectionEnd = f + marque.length;
  ta.dispatchEvent(new Event("input"));
}

function compte(t) {
  const mots = (t.trim().match(/\S+/g) || []).length;
  const signes = t.length;
  const minutes = Math.max(1, Math.round(mots / 200));
  return `${mots} mots · ${signes} signes · ~${minutes} min de lecture`;
}
