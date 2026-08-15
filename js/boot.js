/* ============================================================
   DÉMARRAGE — assemble la coquille, puis rend la main au routeur.
   ============================================================ */

import { $, $$, h, vide, ic } from "./core/dom.js";
import { Store } from "./core/store.js";
import { bus } from "./core/bus.js";
import { demarrer, aller, rafraichir, chemin } from "./core/router.js";
import { NAV, routeDe } from "./routes.js";
import { installerPalette, ouvrirPalette, enregistrerCommandes } from "./core/palette.js";
import { note, modale, demander, telecharger } from "./core/ui.js";
import { installerFichier, etatLiaison, reprendre } from "./core/fs.js";
import { exportZip, exportJSON, nomFichier } from "./core/exporter.js";

/* ---------- Colonne de navigation ---------- */

function dessinerNav() {
  const nav = $("#nav");
  const { route } = chemin();
  vide(nav);
  const p = Store.projet;

  const compteurs = {
    acteurs: p?.acteurs.length, objectifs: p?.objectifs.length,
    taches: p?.taches.filter(t => t.colonne !== "fait").length,
    journal: p?.journal.length, sources: p?.sources.length, editeur: p?.docs.length
  };

  for (const groupe of NAV) {
    const bloc = h("div.nav-groupe");
    if (groupe.titre) bloc.append(h("div.nav-titre", groupe.titre));
    for (const cle of groupe.items) {
      const r = routeDe(cle);
      if (!r) continue;
      const n = compteurs[cle];
      bloc.append(h("a", {
        href: "#/" + r.chemin,
        "aria-current": route === r.chemin ? "page" : null,
        dataset: { encre: r.encre || "" }
      }, ic(r.icone), h("span", r.titre), n ? h("span.puce", n) : null));
    }
    nav.append(bloc);
  }

  nav.append(h("div.nav-groupe",
    h("a", { href: "#/reglages", "aria-current": route === "reglages" ? "page" : null },
      ic("reglages"), h("span", "Réglages"))));
}

/* ---------- Sélecteur de campagne ---------- */

function dessinerProjets() {
  const sel = $("#selecteur-projet");
  vide(sel);
  for (const p of Store.projets) {
    sel.append(h("option", { value: p.id, selected: p.id === Store.etat.actif }, p.nom));
  }
}

/* ---------- Thème ---------- */

function appliquerTheme() {
  const t = Store.reglages.theme || "";
  document.documentElement.dataset.theme = t;
  document.documentElement.dataset.densite = Store.reglages.densite || "";
  $("#btn-theme").textContent = t === "sombre" ? "☾" : t === "clair" ? "☀" : "◐";
  $("#btn-theme").title = "Thème : " + (t || "selon le système");
}

function basculerTheme() {
  const ordre = ["", "clair", "sombre"];
  const suivant = ordre[(ordre.indexOf(Store.reglages.theme || "") + 1) % 3];
  Store.reglage("theme", suivant);
  appliquerTheme();
}

/* ---------- Raccourcis ---------- */

const RACCOURCIS = [
  ["Ctrl/⌘ + K", "Recherche et commandes"],
  ["Ctrl/⌘ + S", "Enregistrer maintenant (l'enregistrement est de toute façon automatique)"],
  ["Ctrl/⌘ + Z", "Annuler la dernière modification"],
  ["Ctrl/⌘ + ⇧ + Z", "Rétablir"],
  ["Ctrl/⌘ + P", "Imprimer la vue (ou produire un PDF)"],
  ["g puis a", "Aller au tableau de bord"],
  ["g puis g", "Aller au guide"],
  ["g puis c", "Aller à la cartographie"],
  ["g puis t", "Aller au plan d'action"],
  ["g puis d", "Aller au dossier"],
  ["?", "Cette liste"]
];

const SAUTS = { a: "accueil", g: "guide", c: "acteurs", r: "reseau", o: "objectifs", t: "taches", j: "journal", s: "sources", e: "editeur", v: "cartes", d: "dossier", p: "reglages" };

function installerClavier() {
  let attenteG = false;
  addEventListener("keydown", e => {
    const dansChamp = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
    const cmd = e.ctrlKey || e.metaKey;

    if (cmd && e.key.toLowerCase() === "k") { e.preventDefault(); ouvrirPalette(); return; }
    if (cmd && e.key.toLowerCase() === "s") {
      e.preventDefault();
      Store.forcerEcriture().then(() => note("Enregistré"));
      return;
    }
    if (cmd && e.key.toLowerCase() === "z" && !dansChamp) {
      e.preventDefault();
      const ok = e.shiftKey ? Store.refaire() : Store.annuler();
      note(ok ? (e.shiftKey ? "Rétabli" : "Annulé") : "Rien à annuler");
      rafraichir();
      return;
    }
    if (dansChamp) return;

    if (e.key === "?") { e.preventDefault(); aide(); return; }
    if (e.key === "g") { attenteG = true; setTimeout(() => attenteG = false, 900); return; }
    if (attenteG && SAUTS[e.key]) { attenteG = false; aller(SAUTS[e.key]); }
  });
}

function aide() {
  modale({
    titre: "Raccourcis clavier",
    corps: h("div",
      h("table", h("tbody", RACCOURCIS.map(([k, t]) => h("tr", h("td", h("kbd", k)), h("td", t))))),
      h("p.aide", { style: { marginTop: "1rem", color: "var(--encre-3)", fontSize: "var(--t-xs)" } },
        "Tout est enregistré au fil de la frappe, dans ce navigateur. Pensez à exporter régulièrement : "
        + "vider les données du site efface aussi les vôtres.")),
    actions: [{ texte: "Fermer", valeur: true, primaire: true }]
  });
}

/* ---------- Tiroir mobile ---------- */

function installerTiroir() {
  const barre = $("#barre");
  const btn = $("#btn-menu");
  let voile = null;

  const fermer = () => {
    barre.classList.remove("ouverte");
    btn.setAttribute("aria-expanded", "false");
    voile?.remove(); voile = null;
  };
  const ouvrir = () => {
    barre.classList.add("ouverte");
    btn.setAttribute("aria-expanded", "true");
    voile = h("div.voile", { onclick: fermer });
    document.body.append(voile);
  };

  btn.addEventListener("click", () => barre.classList.contains("ouverte") ? fermer() : ouvrir());
  bus.sur("route:change", fermer);
}

/* ---------- Indicateur d'enregistrement ---------- */

function installerIndicateur() {
  const el = $("#etat-sauvegarde");
  let fichier = null;
  bus.sur("sauvegarde:etat", e => {
    el.textContent = e === "en cours" ? "…" : e === "erreur" ? "⚠ non enregistré" : (fichier ? "↓ " + fichier : "enregistré");
    el.style.color = e === "erreur" ? "var(--danger)" : "var(--encre-3)";
    el.title = e === "erreur"
      ? "L'enregistrement local a échoué. Exportez vos données sans tarder."
      : fichier ? "Recopié dans « " + fichier + " » à chaque modification" : "Enregistré dans ce navigateur";
  });
  bus.sur("fichier:lie", n => { fichier = n; });
}

/* ---------- Service worker ---------- */

async function installerSW() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  try {
    const reg = await navigator.serviceWorker.register("./sw.js");
    reg.addEventListener("updatefound", () => {
      const neuf = reg.installing;
      neuf?.addEventListener("statechange", () => {
        if (neuf.state === "installed" && navigator.serviceWorker.controller) {
          const t = note("Une nouvelle version est prête.");
          t.append(h("button.btn.mini", {
            style: { marginLeft: "8px" },
            onclick: () => { neuf.postMessage("passer"); location.reload(); }
          }, "Recharger"));
        }
      });
    });
  } catch (e) { console.info("[sw] non enregistré", e.message); }
}

/* ---------- Commandes de la palette ---------- */

function commandes() {
  enregistrerCommandes([
    { titre: "Nouvelle campagne", action: nouvelleCampagne },
    { titre: "Renommer la campagne", action: renommerCampagne },
    { titre: "Exporter tout (.zip)", action: async () => {
        await Store.forcerEcriture();
        telecharger(await exportZip(Store.etat), `toolkit-${new Date().toISOString().slice(0, 10)}.zip`);
        note("Archive téléchargée");
      } },
    { titre: "Exporter tout (.json)", action: () => {
        telecharger(exportJSON(Store.etat), `toolkit-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
      } },
    { titre: "Exporter cette campagne (.md)", action: async () => {
        const { projetEnMarkdown } = await import("./core/exporter.js");
        telecharger(projetEnMarkdown(Store.projet), nomFichier(Store.projet.nom) + ".md", "text/markdown");
      } },
    { titre: "Importer des données", action: () => aller("reglages") },
    { titre: "Imprimer / PDF", action: () => print() },
    { titre: "Changer de thème", action: basculerTheme },
    { titre: "Annuler la dernière modification", action: () => { Store.annuler(); rafraichir(); } },
    { titre: "Raccourcis clavier", action: aide }
  ]);
}

async function nouvelleCampagne() {
  const nom = await demander("Nom de la campagne", { placeholder: "Pistes cyclables à Ixelles", ok: "Créer" });
  if (!nom) return;
  Store.creerProjet(nom);
  aller("accueil");
  note("Campagne créée");
}

async function renommerCampagne() {
  const p = Store.projet;
  const nom = await demander("Renommer la campagne", { valeur: p.nom });
  if (!nom) return;
  Store.majProjet(x => { x.nom = nom; }, "renommage");
}

/* ---------- Sortie propre ---------- */

function installerSortie() {
  addEventListener("beforeunload", () => { Store.forcerEcriture(); });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") Store.forcerEcriture();
  });
}

/* ---------- Mise en route ---------- */

async function principal() {
  await Store.init();
  appliquerTheme();

  dessinerNav();
  dessinerProjets();
  commandes();
  installerPalette();
  installerClavier();
  installerTiroir();
  installerIndicateur();
  installerFichier();
  installerSortie();

  $("#btn-theme").addEventListener("click", basculerTheme);
  $("#btn-aide").addEventListener("click", aide);
  $("#btn-palette").addEventListener("click", () => ouvrirPalette());
  $("#btn-nouveau-projet").addEventListener("click", nouvelleCampagne);
  $("#selecteur-projet").addEventListener("change", e => {
    Store.choisirProjet(e.target.value);
    rafraichir();
  });

  bus.sur("etat:change", ({ leger }) => { if (!leger) { dessinerNav(); dessinerProjets(); } });
  bus.sur("route:change", dessinerNav);
  bus.sur("projet:change", () => { dessinerProjets(); dessinerNav(); });

  await demarrer();
  installerSW();

  /* Si un fichier était lié à la session précédente, on propose de le reprendre :
     l'autorisation ne peut être redemandée qu'après un geste de l'utilisateur. */
  const l = await etatLiaison();
  if (l.lie && !l.autorise) {
    const t = note("Fichier lié : « " + l.nom + " »");
    t.append(h("button.btn.mini", { style: { marginLeft: "8px" }, onclick: async () => {
      (await reprendre()) ? note("Sauvegarde automatique reprise") : note("Autorisation refusée", "erreur");
    } }, "Reprendre"));
  } else if (l.lie) {
    reprendre();
  }
}

principal().catch(e => {
  console.error(e);
  document.body.innerHTML = '<div style="max-width:60ch;margin:12vh auto;padding:2rem;font-family:system-ui">'
    + '<h1>Démarrage impossible</h1><p>' + String(e.message || e) + '</p>'
    + '<p style="color:#777;font-size:14px">Si vous avez ouvert le fichier par double-clic, passez par un petit serveur local : '
    + '<code>python3 -m http.server</code> dans le dossier, puis http://localhost:8000</p></div>';
});
