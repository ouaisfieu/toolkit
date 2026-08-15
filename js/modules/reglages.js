/* ============================================================
   RÉGLAGES — apparence, campagnes, données.

   La section « vos données » dit la vérité : où c'est stocké,
   ce qui l'efface, comment en sortir. C'est le minimum quand on
   demande à un collectif d'y mettre ses cibles et ses alliances.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store } from "../core/store.js";
import { rafraichir, aller } from "../core/router.js";
import { confirmer, demander, note, telecharger, modale } from "../core/ui.js";
import { exportJSON, exportZip, projetEnMarkdown, nomFichier } from "../core/exporter.js";
import { importerFichier } from "../core/importer.js";
import { disponible, etatLiaison, lier, delier, reprendre, choisirFichier } from "../core/fs.js";
import { id } from "../core/store.js";

export default {
  titre: "Réglages",

  rendre() {
    const bloc = h("div");
    bloc.append(
      h("div.fiche-entete", h("h1", "Réglages")),
      apparence(),
      campagnes(),
      donnees(),
      liaison(),
      apropos()
    );
    return bloc;
  }
};

/* ---------- Apparence ---------- */

function apparence() {
  const r = Store.reglages;
  return h("div.carte",
    h("div.carte-titre", "Apparence"),
    h("div.champ",
      h("label", "Thème"),
      h("div.groupe-btn",
        ...[["", "Système"], ["clair", "Clair"], ["sombre", "Sombre"]].map(([v, n]) =>
          h("button.btn", {
            "aria-pressed": (r.theme || "") === v,
            onclick: () => { Store.reglage("theme", v); document.documentElement.dataset.theme = v; rafraichir(); }
          }, n)))),
    h("div.champ",
      h("label", "Densité"),
      h("div.groupe-btn",
        ...[["", "Confortable"], ["compacte", "Compacte"]].map(([v, n]) =>
          h("button.btn", {
            "aria-pressed": (r.densite || "") === v,
            onclick: () => { Store.reglage("densite", v); document.documentElement.dataset.densite = v; rafraichir(); }
          }, n))))
  );
}

/* ---------- Campagnes ---------- */

function campagnes() {
  return h("div.carte",
    h("div.carte-titre", "Campagnes",
      h("button.btn.mini.pousse", {
        onclick: async () => {
          const nom = await demander("Nom de la campagne", { ok: "Créer" });
          if (nom) { Store.creerProjet(nom); rafraichir(); }
        }
      }, "Nouvelle")),
    h("div.tableau-enveloppe",
      h("table",
        h("thead", h("tr", h("th", "Nom"), h("th", "Modifiée"), h("th", "Contenu"), h("th", ""))),
        h("tbody", Store.projets.map(p => h("tr",
          h("td",
            h("b", p.nom), p.id === Store.etat.actif ? h("span.puce-etq.actif", { style: { marginLeft: "6px" } }, "active") : null,
            p.sujet ? h("small", { style: { display: "block", color: "var(--encre-3)" } }, p.sujet) : null),
          h("td", { style: { color: "var(--encre-3)", whiteSpace: "nowrap" } },
            new Date(p.modifie).toLocaleDateString("fr-BE")),
          h("td", { style: { color: "var(--encre-3)", fontSize: "var(--t-xs)" } },
            `${p.acteurs.length} acteur·rice·s · ${p.taches.length} tâches · ${p.docs.length} documents`),
          h("td", h("div.rangee.serree",
            p.id !== Store.etat.actif ? h("button.btn.mini", { onclick: () => { Store.choisirProjet(p.id); aller("accueil"); } }, "Ouvrir") : null,
            h("button.btn.mini.fantome", { onclick: () => telecharger(projetEnMarkdown(p), nomFichier(p.nom) + ".md", "text/markdown") }, ".md"),
            h("button.btn.mini.fantome", { onclick: () => { Store.dupliquerProjet(p.id); rafraichir(); } }, "Dupliquer"),
            h("button.btn.mini.fantome.danger", {
              onclick: async () => {
                if (await confirmer(`Supprimer « ${p.nom} » ?`, { detail: "Tout le contenu de cette campagne sera perdu. Exportez-la d'abord si vous avez un doute." })) {
                  Store.supprimerProjet(p.id); rafraichir();
                }
              }
            }, "Supprimer")))
        )))))
  );
}

/* ---------- Données ---------- */

function donnees() {
  return h("div.carte",
    h("div.carte-titre", "Vos données"),
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", maxWidth: "var(--lisible)" } },
      "Tout est enregistré dans ce navigateur, sur cet appareil (IndexedDB). Rien n'est envoyé nulle part : " +
      "il n'y a pas de serveur, pas de compte, pas de mouchard. Conséquence directe : ",
      h("b", "vider les données de site efface aussi votre travail"), ", et un autre appareil ne verra rien. Exportez régulièrement."),

    h("div.rangee", { style: { marginTop: "var(--e4)" } },
      h("button.btn.primaire", { onclick: async () => {
        await Store.forcerEcriture();
        telecharger(await exportZip(Store.etat), `toolkit-${new Date().toISOString().slice(0, 10)}.zip`);
      } }, "Tout exporter (.zip)"),
      h("button.btn", { onclick: () => telecharger(exportJSON(Store.etat), `toolkit-${new Date().toISOString().slice(0, 10)}.json`, "application/json") }, "Sauvegarde .json"),
      h("button.btn", { onclick: importer }, "Importer un fichier"),
      h("a.btn", { href: "#/fusion" }, "Fusionner deux versions")),

    h("div.encart.neutre", { style: { marginTop: "var(--e4)" } },
      h("b", "Ce que Toolkit sait relire — "),
      "ses propres exports (.json, .zip), les exports de l'Atelier plaidoyer (toutes versions), " +
      "les exports KERN du dépôt 112 (dossiers, entités, contacts, notes, missions), et n'importe quel .md, " +
      "importé comme document. L'import ajoute des campagnes, il n'écrase rien."),

    h("hr"),
    h("div.rangee",
      h("button.btn.danger", {
        onclick: async () => {
          if (await confirmer("Tout effacer ?", { detail: "Toutes les campagnes, toutes les cartes, tous les documents. Cette opération est définitive.", ok: "Tout effacer" })) {
            const n = await demander("Pour confirmer, écrivez : effacer");
            if (n?.toLowerCase().trim() === "effacer") { await Store.vider(); note("Tout a été effacé"); aller("accueil"); }
            else note("Annulé");
          }
        }
      }, "Tout effacer"))
  );
}

async function importer() {
  const fichier = await choisirFichier();
  if (!fichier) return;

  let resultat;
  try { resultat = await importerFichier(fichier); }
  catch (e) { note("Import impossible : " + e.message, "erreur"); return; }

  const quoi = [];
  if (resultat.etat) quoi.push(`${resultat.etat.projets?.length || 0} campagne(s) — remplacera l'état actuel`);
  if (resultat.projets) quoi.push(`${resultat.projets.length} campagne(s) à ajouter`);
  if (resultat.docs) quoi.push(`${resultat.docs.length} document(s)`);
  if (resultat.cartes) quoi.push(`${resultat.cartes.length} carte(s)`);

  const choix = await modale({
    titre: "Importer « " + fichier.name + " »",
    corps: h("div",
      h("ul", (resultat.rapport || []).map(r => h("li", r))),
      h("p", { style: { fontSize: "var(--t-sm)" } }, quoi.join(" · ")),
      resultat.etat ? h("div.encart", { style: { borderColor: "var(--alerte)" } },
        h("b", "Attention : "), "ce fichier est une sauvegarde complète. La remplacer écrasera tout ce qui existe " +
        "dans ce navigateur. Vous pouvez aussi n'ajouter que ses campagnes.") : null),
    actions: [
      { texte: "Annuler", valeur: null },
      resultat.etat ? { texte: "Ajouter les campagnes", valeur: "fusion" } : null,
      { texte: resultat.etat ? "Tout remplacer" : "Importer", valeur: resultat.etat ? "remplacer" : "fusion", primaire: true }
    ].filter(Boolean)
  });
  if (!choix) return;

  if (choix === "remplacer" && resultat.etat) {
    Store.remplacer(resultat.etat);
  } else {
    const projets = resultat.projets || resultat.etat?.projets || [];
    if (projets.length) Store.fusionner(structuredClone(projets));
    if (resultat.docs?.length) {
      Store.majProjet(p => {
        for (const d of resultat.docs) p.docs.unshift({ id: id("doc"), nom: d.nom, contenu: d.contenu, modifie: Date.now() });
      }, "import de documents");
    }
    if (resultat.cartes?.length) {
      Store.maj(e => { e.revision.perso.push(...resultat.cartes); }, "import de cartes");
    }
  }
  note("Import terminé");
  aller("accueil");
}

/* ---------- Fichier lié ---------- */

function liaison() {
  const carte = h("div.carte", h("div.carte-titre", "Sauvegarde automatique sur le disque"));

  if (!disponible()) {
    carte.append(
      h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } },
        "Ce navigateur ne permet pas encore à une page d'écrire directement dans un fichier " +
        "(cette fonction existe sur Chrome, Edge et Opera de bureau). Sur Firefox et Safari, " +
        "l'export manuel reste la seule sauvegarde : prenez l'habitude de le faire en fin de séance."));
    return carte;
  }

  carte.append(
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", maxWidth: "var(--lisible)" } },
      "Liez un fichier .json de votre ordinateur : Toolkit y réécrit tout à chaque modification. " +
      "Posez-le dans un dossier synchronisé et vous avez une sauvegarde vivante, sans compte ni serveur."),
    h("div.rangee", { style: { marginTop: "var(--e3)" } },
      h("button.btn.primaire", { onclick: async () => { if (await lier()) rafraichir(); } }, "Lier un fichier"),
      h("button.btn.fantome", { onclick: async () => { await delier(); note("Fichier délié"); rafraichir(); } }, "Délier"))
  );

  etatLiaison().then(l => {
    if (!l.lie) return;
    carte.append(h("p.aide", { style: { marginTop: "var(--e3)" } },
      l.autorise ? `Fichier lié : « ${l.nom} ».` : `Fichier « ${l.nom} » lié, autorisation à confirmer.`,
      !l.autorise ? h("button.btn.mini", { style: { marginLeft: "8px" }, onclick: async () => { await reprendre(); rafraichir(); } }, "Autoriser") : null));
  });

  return carte;
}

/* ---------- À propos ---------- */

function apropos() {
  return h("div.carte",
    h("div.carte-titre", "À propos"),
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", maxWidth: "var(--lisible)" } },
      "Toolkit rassemble les outils du ", h("em", "Petit guide du plaidoyer citoyen"),
      " (Commission Justice et Paix francophone de Belgique, 2020) et du manuel de plaidoyer d'ULB-Coopération (2021), " +
      "lui-même nourri des formations ACE Europe et CAP!. La trame voir / juger / agir vient de Joseph Cardijn."),
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } },
      "Code sous licence MIT — ", h("a", { href: "https://github.com/ouaisfieu/toolkit", target: "_blank", rel: "noopener" }, "github.com/ouaisfieu/toolkit"),
      ". Les contenus méthodologiques appartiennent à leurs auteurs et sont repris à des fins pédagogiques."),
    h("div.rangee",
      h("button.btn.mini.fantome", { onclick: () => document.getElementById("btn-aide").click() }, "Raccourcis clavier"))
  );
}
