/* ============================================================
   RÉVISER — mémoriser ce qu'on devra dire sans notes.

   Répétition espacée (algorithme SM-2 simplifié) sur les 38
   cartes des manuels, plus les vôtres : un chiffre, une réponse
   à une objection, le nom du bon interlocuteur. Avant une
   rencontre, dix minutes ici valent une relecture de trente.

   Aucun point d'expérience, aucun niveau, aucun badge : réviser
   n'est pas un jeu, et un collectif n'a pas besoin d'être noté.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { CARTES, PAQUETS, QUIZ_CONNAISSANCES } from "../data/cartes.js";
import { rafraichir } from "../core/router.js";
import { confirmer, note, demander } from "../core/ui.js";

let onglet = "reviser";
let session = null;
let devoile = false;
let quiz = null;

const JOUR = 86400000;
const auj = () => Math.floor(Date.now() / JOUR);

export default {
  encre: "juger",
  titre: "Réviser",

  actions() {
    return [h("button.btn", { onclick: nouvelleCarte }, "Nouvelle carte")];
  },

  rendre() {
    return h("div",
      h("div.onglets",
        onglets("reviser", "Réviser"),
        onglets("quiz", "Quiz"),
        onglets("paquets", "Toutes les cartes")),
      onglet === "reviser" ? vueRevision()
        : onglet === "quiz" ? vueQuiz()
        : vuePaquets()
    );
  }
};

const onglets = (cle, nom) => h("button", {
  "aria-selected": onglet === cle ? "true" : "false",
  onclick: () => { onglet = cle; rafraichir(); }
}, nom);

/* ---------- Le fonds de cartes ---------- */

function toutesCartes() {
  return [...CARTES, ...(Store.etat.revision.perso || [])];
}

function etatCarte(cid) {
  return Store.etat.revision.cartes[cid] || { echeance: 0, intervalle: 0, facilite: 2.5, revues: 0 };
}

function aReviser() {
  const j = auj();
  return toutesCartes().filter(c => etatCarte(c.id).echeance <= j);
}

/* ---------- Révision ---------- */

function vueRevision() {
  const dues = aReviser();

  if (!session || !session.file.length) {
    if (!dues.length) {
      const prochaine = toutesCartes()
        .map(c => etatCarte(c.id).echeance).filter(e => e > auj()).sort((a, b) => a - b)[0];
      return h("div.vide",
        h("h3", "Rien à réviser aujourd'hui"),
        h("p", prochaine
          ? `Les prochaines cartes reviennent dans ${prochaine - auj()} jour(s). L'oubli fait partie de la méthode : revenir trop tôt ne sert à rien.`
          : "Ajoutez des cartes, ou commencez par le paquet des fondamentaux."),
        h("div", { style: { marginTop: "var(--e4)" } },
          h("button.btn", { onclick: () => { onglet = "paquets"; rafraichir(); } }, "Voir toutes les cartes"), " ",
          h("button.btn.primaire", { onclick: nouvelleCarte }, "Créer une carte")));
    }
    return h("div",
      h("div.fiche-entete",
        h("h1", "Réviser"),
        h("p.resume", `${dues.length} carte(s) à revoir. Les cartes réussies reviennent de plus en plus tard ; celles qui résistent reviennent vite.`)),
      h("div.carte", { style: { textAlign: "center", padding: "var(--e7)" } },
        h("button.btn.primaire", {
          onclick: () => { session = { file: melanger(dues), faites: 0, total: dues.length }; devoile = false; rafraichir(); }
        }, "Commencer la session")));
  }

  const carte = session.file[0];
  const st = etatCarte(carte.id);

  return h("div",
    h("div.rangee", { style: { marginBottom: "var(--e4)" } },
      h("div", { style: { flex: 1 } }, h("div.jauge", h("i", { style: { width: (session.faites / session.total * 100) + "%" } }))),
      h("span", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)", fontVariantNumeric: "tabular-nums" } },
        `${session.faites}/${session.total}`)),

    h("div.carte.carte-revision", { onclick: () => { if (!devoile) { devoile = true; rafraichir(); } } },
      h("div",
        h("div", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)", marginBottom: "var(--e3)" } },
          nomPaquet(carte.paquet || carte.deck), st.revues ? ` · vue ${st.revues} fois` : " · nouvelle"),
        h("div.q", carte.q),
        devoile ? h("div.r", carte.r) : h("p.aide", { style: { marginTop: "var(--e5)" } }, "Cliquez pour retourner la carte"))),

    devoile ? h("div.notes-revision", { style: { marginTop: "var(--e4)" } },
      bouton("À revoir", 0, "Demain"),
      bouton("Difficile", 1, prochainTexte(st, 1)),
      bouton("Correct", 2, prochainTexte(st, 2)),
      bouton("Facile", 3, prochainTexte(st, 3))
    ) : null,

    h("div.rangee", { style: { marginTop: "var(--e5)", justifyContent: "center" } },
      h("button.btn.fantome.mini", { onclick: () => { session = null; rafraichir(); } }, "Arrêter la session"))
  );
}

const bouton = (nom, note_, sous) => h("button.btn" + (note_ >= 2 ? ".primaire" : ""), {
  onclick: () => noter(note_)
}, h("span", nom, h("span", { style: { display: "block", fontSize: "var(--t-xs)", opacity: ".7", fontWeight: "400" } }, sous)));

function prochainTexte(st, note_) {
  const j = calculer(st, note_).intervalle;
  return j <= 1 ? "demain" : j < 30 ? `dans ${j} j` : `dans ${Math.round(j / 30)} mois`;
}

/** SM-2 abrégé : trois notes utiles, une remise à zéro. */
function calculer(st, note_) {
  let { intervalle = 0, facilite = 2.5, revues = 0 } = st;
  if (note_ === 0) {
    intervalle = 1;
    facilite = Math.max(1.3, facilite - 0.2);
  } else {
    facilite = Math.max(1.3, Math.min(2.8, facilite + (note_ === 1 ? -0.15 : note_ === 3 ? 0.1 : 0)));
    intervalle = revues === 0 ? (note_ === 1 ? 1 : note_ === 3 ? 4 : 2)
      : Math.round(Math.max(1, intervalle) * facilite * (note_ === 1 ? 0.6 : note_ === 3 ? 1.3 : 1));
  }
  return { intervalle: Math.min(intervalle, 365), facilite, revues: revues + 1, echeance: auj() + Math.min(intervalle, 365) };
}

function noter(note_) {
  const carte = session.file[0];
  const suivant = calculer(etatCarte(carte.id), note_);
  Store.majLegere(e => {
    e.revision.cartes[carte.id] = suivant;
    e.revision.vues = (e.revision.vues || 0) + 1;
  }, "révision");
  session.file.shift();
  if (note_ === 0) session.file.push(carte);   // revient en fin de session
  else session.faites++;
  devoile = false;
  if (!session.file.length) { note("Session terminée"); session = null; }
  rafraichir();
}

const melanger = t => t.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const nomPaquet = cle => PAQUETS.find(p => p.id === cle)?.nom || "Mes cartes";

/* ---------- Quiz ---------- */

function vueQuiz() {
  if (!quiz) {
    return h("div",
      h("div.fiche-entete", h("h1", "Quiz"),
        h("p.resume", `${QUIZ_CONNAISSANCES.length} questions à choix multiple sur la méthode. Utile pour repérer ce qu'on croit savoir.`)),
      h("div.carte", { style: { textAlign: "center", padding: "var(--e7)" } },
        h("button.btn.primaire", { onclick: () => { quiz = { i: 0, bonnes: 0, questions: melanger([...QUIZ_CONNAISSANCES]), reponse: null }; rafraichir(); } }, "Commencer")));
  }

  if (quiz.i >= quiz.questions.length) {
    const pct = Math.round(quiz.bonnes / quiz.questions.length * 100);
    return h("div.carte", { style: { textAlign: "center", padding: "var(--e7)" } },
      h("h2", `${quiz.bonnes} / ${quiz.questions.length}`),
      h("p", pct >= 80 ? "La méthode est acquise." : pct >= 50 ? "L'essentiel est là, quelques zones à reprendre." : "À relire : le guide est fait pour ça."),
      h("div.rangee", { style: { justifyContent: "center", marginTop: "var(--e4)" } },
        h("button.btn.primaire", { onclick: () => { quiz = null; rafraichir(); } }, "Terminer"),
        h("a.btn", { href: "#/guide" }, "Ouvrir le guide")));
  }

  const q = quiz.questions[quiz.i];
  const repondu = quiz.reponse !== null;

  return h("div",
    h("div.rangee", { style: { marginBottom: "var(--e4)" } },
      h("div", { style: { flex: 1 } }, h("div.jauge", h("i", { style: { width: (quiz.i / quiz.questions.length * 100) + "%" } }))),
      h("span", { style: { fontSize: "var(--t-sm)", color: "var(--encre-3)" } }, `${quiz.i + 1}/${quiz.questions.length}`)),
    h("div.carte",
      h("h3", { style: { marginBottom: "var(--e4)" } }, q.q),
      h("div", { style: { display: "grid", gap: "var(--e2)" } },
        q.o.map((opt, j) => h("button.btn.bloc", {
          style: {
            justifyContent: "flex-start", textAlign: "left",
            borderColor: repondu && j === q.b ? "var(--ok)" : repondu && j === quiz.reponse ? "var(--danger)" : "",
            background: repondu && j === q.b ? "var(--agir-clair)" : ""
          },
          disabled: repondu,
          onclick: () => { quiz.reponse = j; if (j === q.b) quiz.bonnes++; rafraichir(); }
        }, opt))),
      repondu ? h("div",
        h("div.encart", q.e),
        h("button.btn.primaire", { onclick: () => { quiz.i++; quiz.reponse = null; rafraichir(); } },
          quiz.i + 1 >= quiz.questions.length ? "Voir le résultat" : "Question suivante")) : null)
  );
}

/* ---------- Toutes les cartes ---------- */

function vuePaquets() {
  const perso = Store.etat.revision.perso || [];
  const j = auj();

  return h("div",
    h("div.fiche-entete", h("h1", "Toutes les cartes"),
      h("p.resume", `${CARTES.length} cartes tirées des manuels, ${perso.length} de vous.`)),

    PAQUETS.map(pq => {
      const cartes = CARTES.filter(c => c.deck === pq.id);
      const dues = cartes.filter(c => etatCarte(c.id).echeance <= j).length;
      return h("div.carte",
        h("div.carte-titre", pq.nom,
          h("span", { style: { marginLeft: "auto", fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
            `${cartes.length} cartes · ${dues} à revoir`)),
        h("details", h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--accent)" } }, "Parcourir"),
          h("div", { style: { marginTop: "var(--e3)" } },
            cartes.map(c => h("div", { style: { marginBottom: "var(--e3)", fontSize: "var(--t-sm)" } },
              h("b", c.q), h("p", { style: { color: "var(--encre-2)", margin: "2px 0 0" } }, c.r))))));
    }),

    h("div.carte",
      h("div.carte-titre", "Mes cartes",
        h("button.btn.mini.pousse", { onclick: nouvelleCarte }, "Ajouter")),
      perso.length ? h("div", perso.map(c => h("div", { style: { marginBottom: "var(--e4)" } },
        h("div.rangee",
          h("input", {
            type: "text", value: c.q, style: { fontWeight: "600" },
            oninput: e => Store.majLegere(x => { x.revision.perso.find(y => y.id === c.id).q = e.target.value; }, "carte")
          }),
          h("button.btn.mini.fantome", {
            onclick: async () => {
              if (await confirmer("Supprimer cette carte ?")) {
                Store.maj(x => { x.revision.perso = x.revision.perso.filter(y => y.id !== c.id); }, "suppression");
                rafraichir();
              }
            }
          }, "×")),
        autoGrandir(h("textarea", {
          value: c.r, rows: 2,
          oninput: e => Store.majLegere(x => { x.revision.perso.find(y => y.id === c.id).r = e.target.value; }, "carte")
        }))
      ))) : h("p.aide", "Aucune carte personnelle. Depuis une fiche du guide, « En faire une carte de révision » en crée une automatiquement."))
  );
}

async function nouvelleCarte() {
  const q = await demander("La question", { placeholder: "Quel est le chiffre à retenir sur… ?", ok: "Suivant" });
  if (!q) return;
  const r = await demander("La réponse", { multi: true, ok: "Créer" });
  if (!r) return;
  Store.maj(e => { e.revision.perso.push({ id: id("crt"), q, r, paquet: "perso" }); }, "nouvelle carte");
  note("Carte ajoutée");
  onglet = "paquets";
  rafraichir();
}
