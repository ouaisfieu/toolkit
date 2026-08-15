/* ============================================================
   QUI DÉCIDE ? — l'aide au ciblage institutionnel.

   « Beaucoup de campagnes échouent parce que la cible est mal
   identifiée » (outil 4). En Belgique, la question n'est pas
   rhétorique : le bien-être animal est régional depuis 2014, le
   bail aussi, le chômage est coupé en deux, et à Bruxelles
   plusieurs matières passent par la Cocom.

   Ce module ne décide rien à votre place : il montre le partage
   des compétences, et dit franchement ce qui n'a pas pu être
   vérifié.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { NIVEAUX, SUJETS, RECOURS, SOURCES } from "../data/competences.js";
import { rafraichir, aller } from "../core/router.js";
import { note, copier } from "../core/ui.js";

let onglet = "sujets";
let recherche = "";
let ouvert = null;

const sansAccent = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nomNiveau = cle => NIVEAUX.find(n => n.cle === cle)?.nom || cle;
const aVerifier = s => /à vérifier/i.test(String(s ?? ""));

export default {
  titre: "Qui décide ?",
  encre: "voir",

  rendre() {
    return h("div",
      h("div.fiche-entete",
        h("h1", "Qui décide quoi"),
        h("p.resume", "La répartition des compétences en Belgique, et les voies d'interpellation ouvertes aux citoyen·ne·s. " +
          "Vérifié en août 2026 — le droit institutionnel bouge, recoupez avant d'envoyer.")),

      h("div.onglets",
        tab("sujets", "Par sujet"),
        tab("niveaux", "Par niveau"),
        tab("recours", "Voies de recours"),
        tab("sources", "Sources")),

      onglet === "sujets" ? vueSujets()
        : onglet === "niveaux" ? vueNiveaux()
        : onglet === "recours" ? vueRecours()
        : vueSources()
    );
  }
};

const tab = (cle, nom) => h("button", {
  "aria-selected": onglet === cle ? "true" : "false",
  onclick: () => { onglet = cle; ouvert = null; rafraichir(); }
}, nom);

/* ---------- Par sujet ---------- */

function vueSujets() {
  const q = sansAccent(recherche);
  const liste = SUJETS.filter(s => !q ||
    sansAccent(s.sujet + " " + s.detail + " " + (s.piege || "")).includes(q));

  return h("div",
    h("input", {
      type: "search", placeholder: "Chercher un sujet — logement, déchets, crèches, air…",
      value: recherche, style: { maxWidth: "420px", marginBottom: "var(--e4)" },
      oninput: e => { recherche = e.target.value; rafraichir(); }
    }),

    h("div", { style: { display: "grid", gap: "var(--e3)" } },
      liste.map(s => h("div.carte", { style: { padding: "var(--e4)" } },
        h("div.rangee", { style: { marginBottom: "var(--e2)" } },
          h("b", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-md)", flex: 1 } }, s.sujet),
          h("div.puces", s.niveaux.map(n => h("span.puce-etq.actif", nomNiveau(n))))),
        h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", margin: "0 0 var(--e2)" } }, s.detail),
        s.piege ? h("div.encart", { style: { margin: "0 0 var(--e2)" } }, h("b", "Piège — "), s.piege) : null,
        h("div.rangee",
          h("button.btn.mini", { onclick: () => versCartographie(s) }, "Ajouter la bonne cible à la cartographie"),
          h("button.btn.mini.fantome", { onclick: () => versCarnet(s) }, "Noter au carnet"))
      ))),

    liste.length ? null : h("div.vide", h("h3", "Rien sur ce sujet"),
      h("p", "Les 26 sujets couverts sont les plus fréquents en plaidoyer local. Pour le reste, l'onglet « Par niveau » " +
        "donne la logique générale de répartition."))
  );
}

function versCartographie(s) {
  const niveau = s.niveaux[0];
  const n = NIVEAUX.find(x => x.cle === niveau);
  const a = {
    id: id("act"), nom: "", orga: n?.organe || "", type: "élu·e",
    pouvoirs: ["politique"], niveau: correspondanceNiveau(niveau),
    position: "indecis", influence: 4, interet: 2,
    notes: `Compétent pour : ${s.sujet}.\n${s.detail}${s.piege ? "\nPiège : " + s.piege : ""}`,
    contact: {}, engagement: "aucun"
  };
  Store.majProjet(p => { p.acteurs.push(a); }, "cible institutionnelle");
  note("Ajouté à la cartographie — reste à nommer la personne");
  aller("acteurs/" + a.id);
}

const correspondanceNiveau = cle => ({
  commune: "communal", province: "provincial", region_wallonne: "régional",
  region_bruxelles: "régional", fwb: "communautaire", federal: "fédéral", europe: "européen"
}[cle] || "");

function versCarnet(s) {
  Store.majProjet(p => {
    p.journal.unshift({
      id: id("jrn"), date: Date.now(), type: "veille",
      titre: "Compétence — " + s.sujet,
      texte: `${s.detail}\n\nNiveau(x) : ${s.niveaux.map(nomNiveau).join(", ")}.${s.piege ? "\n\nPiège : " + s.piege : ""}`
    });
  }, "note de compétence");
  note("Noté au carnet");
}

/* ---------- Par niveau ---------- */

function vueNiveaux() {
  return h("div", { style: { display: "grid", gap: "var(--e3)" } },
    NIVEAUX.map(n => h("div.carte",
      h("div.carte-titre", n.nom),
      h("p", { style: { fontSize: "var(--t-sm)", margin: "0 0 var(--e2)" } },
        h("b", "Organe : "), n.organe),
      n.elu ? h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", margin: "0 0 var(--e3)" } }, n.elu) : null,
      h("div.puces", { style: { marginBottom: "var(--e3)" } },
        n.decide.map(d => h("span.puce-etq", d))),
      n.piege ? h("div.encart", h("b", "Piège — "), n.piege) : null,
      h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
        "Sujets qui en relèvent : ",
        SUJETS.filter(s => s.niveaux.includes(n.cle)).map(s => s.sujet).join(" · ") || "—")
    ))
  );
}

/* ---------- Voies de recours ---------- */

function vueRecours() {
  return h("div",
    h("div.encart", { style: { marginTop: 0 } },
      h("b", "Ce que la loi vous donne sans passer par personne. "),
      "Demander un document, faire inscrire un point à l'ordre du jour d'un conseil communal, " +
      "déposer une pétition : ces droits existent et sont datés."),

    h("div", { style: { display: "grid", gap: "var(--e3)", marginTop: "var(--e4)" } },
      RECOURS.map(r => {
        const deplie = ouvert === r.cle;
        return h("div.carte", { style: { padding: "var(--e4)" } },
          h("div.rangee", {
            style: { cursor: "pointer" },
            onclick: () => { ouvert = deplie ? null : r.cle; rafraichir(); }
          },
            h("b", { style: { flex: 1, fontFamily: "var(--titre)", fontSize: "var(--t-md)" } }, r.nom),
            h("span", { style: { color: "var(--encre-3)" } }, deplie ? "−" : "+")),

          deplie ? h("div", { style: { marginTop: "var(--e3)" } },
            ligne("Fondement", r.fondement),
            ligne("À qui s'adresser", r.aupres),
            h("div", { style: { marginBottom: "var(--e3)" } },
              h("div", { style: { fontSize: "var(--t-xs)", textTransform: "uppercase", letterSpacing: ".06em", color: "var(--encre-3)", fontWeight: "600" } }, "Conditions"),
              h("ul", { style: { fontSize: "var(--t-sm)", margin: "4px 0 0", paddingLeft: "1.1em" } },
                r.conditions.map(c => h("li", c)))),
            ligne("Délai", r.delai),
            ligne("Format", r.format),
            h("p.source", "Source : " + r.source),
            h("div.rangee",
              h("button.btn.mini", { onclick: () => versDocument(r) }, "Rédiger la demande"),
              h("button.btn.mini.fantome", { onclick: () => copier(texteRecours(r), "Fiche copiée") }, "Copier la fiche"))
          ) : h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)", margin: "var(--e2) 0 0" } },
            r.aupres)
        );
      }))
  );
}

function ligne(titre, valeur) {
  const doute = aVerifier(valeur);
  return h("div", { style: { marginBottom: "var(--e3)" } },
    h("div", { style: { fontSize: "var(--t-xs)", textTransform: "uppercase", letterSpacing: ".06em", color: "var(--encre-3)", fontWeight: "600" } }, titre),
    h("p", {
      style: {
        fontSize: "var(--t-sm)", margin: "4px 0 0",
        color: doute ? "var(--alerte)" : "var(--encre)"
      }
    }, valeur, doute ? h("span", { style: { fontSize: "var(--t-xs)" } }, "  (non confirmé — à recouper avant usage)") : null));
}

const texteRecours = r => [
  r.nom, "",
  "Fondement : " + r.fondement,
  "À qui : " + r.aupres,
  "Conditions :", ...r.conditions.map(c => "  · " + c),
  "Délai : " + r.delai,
  "Format : " + r.format,
  "Source : " + r.source
].join("\n");

/** Prépare un brouillon de demande dans la Rédaction. */
function versDocument(r) {
  const p = Store.projet;
  const auj = new Date().toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" });
  const corps = `# ${r.nom}

[Lieu], le ${auj}

**À l'attention de :** ${r.aupres}

Madame, Monsieur,

En application de ${r.fondement.split(";")[0].trim()}, je souhaite [décrire précisément ce que vous demandez —
le document visé, la question posée, le point à inscrire à l'ordre du jour].

[Contexte en deux phrases : pourquoi cette demande, dans le cadre de la campagne « ${p.nom} ».]

${r.conditions.map(c => "<!-- condition à respecter : " + c + " -->").join("\n")}

Conformément au texte précité, votre réponse est attendue dans le délai suivant : ${r.delai}.

Je vous remercie de l'attention portée à cette demande et vous prie d'agréer, Madame, Monsieur,
l'expression de ma considération distinguée.

[Nom, prénom]
[Adresse complète — souvent exigée pour établir la recevabilité]
[Courriel et téléphone]

---

*Fondement : ${r.fondement}*
*Format attendu : ${r.format}*
*Source : ${r.source}*
`;

  Store.majProjet(x => {
    x.docs.unshift({ id: id("doc"), nom: r.nom, contenu: corps, modifie: Date.now() });
  }, "modèle de recours");
  note("Brouillon créé dans la Rédaction");
  aller("editeur");
}

/* ---------- Sources ---------- */

function vueSources() {
  return h("div",
    h("p", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)", maxWidth: "var(--lisible)" } },
      "Le contenu de ce module a été recoupé sur ces sources en août 2026. Les points qui n'ont pas pu être " +
      "confirmés portent la mention « à vérifier » et s'affichent en couleur d'alerte : ils sont signalés " +
      "plutôt que devinés."),
    h("div.tableau-enveloppe", { style: { marginTop: "var(--e4)" } },
      h("table",
        h("thead", h("tr", h("th", "Source"), h("th", "Consultée"))),
        h("tbody", SOURCES.map(s => h("tr",
          h("td", s.url ? h("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.titre) : s.titre),
          h("td", { style: { whiteSpace: "nowrap", color: "var(--encre-3)" } }, s.consulte)))))),
    h("p.aide", { style: { marginTop: "var(--e4)" } },
      "Une erreur, un texte modifié depuis ? Le fichier ", h("code", "js/data/competences.js"),
      " est modifiable sans toucher au code.")
  );
}
