/* ============================================================
   DOSSIER — tout le travail, en un document.

   L'aperçu est exactement ce qui sortira à l'impression, et le
   markdown exporté est la même source : pas de mise en page
   parallèle qui diverge au bout de trois versions.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store } from "../core/store.js";
import { md } from "../core/md.js";
import { projetEnMarkdown, exportProjetJSON, exportZip, nomFichier } from "../core/exporter.js";
import { telecharger, copier, note, partager } from "../core/ui.js";
import { rafraichir } from "../core/router.js";
import { avancement } from "../core/avancement.js";
import { markdownEnDocx } from "../core/docx.js";
import { ics, acteursEnCsv, sourcesEnCsv, tachesEnCsv, evenements } from "../core/calendrier.js";

let options = { guide: false };

export default {
  titre: "Dossier",

  actions() {
    return [
      h("button.btn", { onclick: () => print() }, "Imprimer / PDF"),
      h("button.btn.primaire", { onclick: telechargerMd }, "Télécharger .md")
    ];
  },

  rendre() {
    const p = Store.projet;
    const source = projetEnMarkdown(p, { avecGuide: options.guide });
    const av = avancement(p);

    return h("div",
      h("div.carte.no-print", { style: { marginBottom: "var(--e5)" } },
        h("div.carte-titre", "Le dossier de « " + p.nom + " »"),
        h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } },
          "Seuls les ateliers remplis apparaissent. À ce stade, la campagne est nourrie à ",
          h("b", Math.round(av.global * 100) + " %"),
          " — un dossier incomplet reste utile pour une réunion d'équipe, moins pour un cabinet ministériel."),

        h("label", { style: { display: "flex", gap: "var(--e2)", alignItems: "center", fontSize: "var(--t-sm)", margin: "var(--e3) 0" } },
          h("input", {
            type: "checkbox", checked: options.guide,
            onchange: e => { options.guide = e.target.checked; rafraichir(); }
          }),
          h("span", "Inclure les points clés du guide (utile en interne, à retirer pour un envoi officiel)")),

        h("div.rangee",
          h("button.btn", { onclick: () => print() }, "Imprimer / PDF"),
          h("button.btn.primaire", { onclick: () => telechargerDocx(p, source) }, "Word (.docx)"),
          h("button.btn", { onclick: telechargerMd }, ".md"),
          h("button.btn", { onclick: () => telecharger(exportProjetJSON(p), nomFichier(p.nom) + ".json", "application/json") }, ".json"),
          h("button.btn", { onclick: telechargerZip }, ".zip"),
          h("button.btn.fantome", { onclick: () => copier(source, "Dossier copié") }, "Copier"),
          navigator.share ? h("button.btn.fantome", { onclick: () => partagerDossier(p, source) }, "Partager") : null),

        h("hr"),
        h("div.carte-titre", { style: { fontSize: "var(--t-base)" } }, "Autres sorties"),
        h("div.rangee",
          h("button.btn", {
            disabled: !evenements(p).length,
            title: evenements(p).length ? "" : "Aucune date dans cette campagne",
            onclick: () => { telecharger(ics(p), nomFichier(p.nom) + ".ics", "text/calendar"); note("Calendrier téléchargé — à ouvrir dans l'agenda du collectif"); }
          }, `Agenda .ics (${evenements(p).length})`),
          h("button.btn", { disabled: !p.acteurs.length, onclick: () => telecharger(acteursEnCsv(p), nomFichier(p.nom) + "-acteurs.csv", "text/csv") }, "Acteur·rice·s .csv"),
          h("button.btn", { disabled: !p.taches.length, onclick: () => telecharger(tachesEnCsv(p), nomFichier(p.nom) + "-taches.csv", "text/csv") }, "Tâches .csv"),
          h("button.btn", { disabled: !p.sources.length, onclick: () => telecharger(sourcesEnCsv(p), nomFichier(p.nom) + "-sources.csv", "text/csv") }, "Sources .csv")),

        h("p.aide", { style: { marginTop: "var(--e3)" } },
          "Pour un PDF : imprimer, puis choisir « Enregistrer au format PDF » comme destination. " +
          "La mise en page d'impression est prévue pour l'A4.")
      ),

      h("div.dossier-apercu",
        h("div.dossier-page-titre",
          h("h1", p.nom),
          p.sujet ? h("p", { style: { fontSize: "var(--t-md)", color: "var(--encre-2)", maxWidth: "var(--lisible)" } }, p.sujet) : null,
          h("div.meta",
            "Dossier de plaidoyer · ",
            new Date().toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" }),
            h("br"),
            "Établi avec Toolkit, d'après le ", h("em", "Petit guide du plaidoyer citoyen"),
            " (Justice et Paix, 2020) et le manuel d'ULB-Coopération (2021).")),
        h("div.md", { html: md(retirerTitre(source)) })
      )
    );
  }
};

function retirerTitre(source) {
  /* la page de titre est déjà rendue au-dessus : on repart après le filet */
  const i = source.indexOf("\n---\n");
  return i === -1 ? source : source.slice(i + 5);
}

function telechargerDocx(p, source) {
  const doc = markdownEnDocx(`# ${p.nom}\n\n${p.sujet ? "> " + p.sujet + "\n\n" : ""}${source}`,
    { titre: p.nom, auteur: "Toolkit — " + p.nom });
  telecharger(doc, nomFichier(p.nom) + ".docx");
  note("Document Word téléchargé");
}

function telechargerMd() {
  const p = Store.projet;
  telecharger(projetEnMarkdown(p, { avecGuide: options.guide }), nomFichier(p.nom) + ".md", "text/markdown");
  note("Dossier téléchargé");
}

async function telechargerZip() {
  await Store.forcerEcriture();
  const blob = await exportZip(Store.etat);
  telecharger(blob, `toolkit-${new Date().toISOString().slice(0, 10)}.zip`);
  note("Archive téléchargée");
}

async function partagerDossier(p, source) {
  const fichier = new File([source], nomFichier(p.nom) + ".md", { type: "text/markdown" });
  await partager({ titre: p.nom, texte: source.slice(0, 1200), fichiers: [fichier] });
}
