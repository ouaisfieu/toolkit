/* ============================================================
   ATELIER — le moteur qui transforme un schéma en interface.

   Un seul module pour les vingt-deux outils : les types communs
   (champs, quadrants, listes) sont génériques, les outils qui ont
   une forme propre (fleur de pouvoir, arbre, chaîne, carte des
   stratégies) ont leur widget. Tout s'enregistre à la frappe.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { OUTILS, ORDRE } from "../data/outils.js";
import { ATELIERS } from "../data/ateliers.js";
import {
  PESTEL_AXES, PETALES, CHECKLIST, CRITERES, STRATEGIES, QUIZ, PROFILS,
  VIE_ALLIANCE, INTERVIEW, ACCROCHES_MEDIA, PETITION_CRITERES, NIVEAUX_ENGAGEMENT, POSITIONS
} from "../data/referentiels.js";
import { etatAtelier } from "../core/avancement.js";
import { aller, rafraichir } from "../core/router.js";
import { note, copier, confirmer } from "../core/ui.js";
import { noteAxe } from "../core/exporter.js";
import { noterEngagement } from "../core/histoire.js";

let cleCourante = null;
let nettoyages = [];

/** Écoute le redimensionnement et retient de quoi s'en défaire. */
function surRedim(fn) {
  addEventListener("resize", fn, { passive: true });
  nettoyages.push(() => removeEventListener("resize", fn));
}

/* ---------- Accès aux données de l'atelier ---------- */

const donnees = cle => Store.projet.ateliers?.[cle] || {};
const ecrire = (cle, k, v) => Store.majProjetLeger(p => { (p.ateliers[cle] ||= {})[k] = v; }, "atelier");
const modifier = (cle, fn) => Store.majProjet(p => { fn(p.ateliers[cle] ||= {}, p); }, "atelier");
const modifierLeger = (cle, fn) => Store.majProjetLeger(p => { fn(p.ateliers[cle] ||= {}, p); }, "atelier");

/* ---------- Champs ---------- */

function zone(cle, spec) {
  const d = donnees(cle);
  const ta = autoGrandir(h("textarea", {
    value: d[spec.cle] || "", placeholder: spec.placeholder || "",
    rows: spec.court ? 2 : 3, id: "ch-" + cle + "-" + spec.cle,
    oninput: e => ecrire(cle, spec.cle, e.target.value)
  }));
  return h("div.champ",
    spec.label ? h("label", { for: ta.id }, spec.label) : null,
    spec.aide ? h("p.aide", spec.aide) : null,
    ta
  );
}

function ligneTexte(cle, spec) {
  const d = donnees(cle);
  return h("div.champ",
    spec.label ? h("label", { for: "ch-" + spec.cle }, spec.label) : null,
    spec.aide ? h("p.aide", spec.aide) : null,
    h("input", {
      type: "text", id: "ch-" + spec.cle, value: d[spec.cle] || "", placeholder: spec.placeholder || "",
      oninput: e => ecrire(cle, spec.cle, e.target.value)
    })
  );
}

/* ============================================================
   Le module
   ============================================================ */

export default {
  titre: params => OUTILS.find(o => o.atelier === params[0])?.titre || "Atelier",
  encre: undefined,

  actions(params) {
    const o = OUTILS.find(x => x.atelier === params[0]);
    if (!o) return [];
    return [h("a.btn", { href: "#/guide/" + o.id }, "Lire la fiche")];
  },

  demonter() {
    nettoyages.forEach(f => f());
    nettoyages = [];
  },

  rendre(params) {
    const cle = params[0];
    cleCourante = cle;
    nettoyages.forEach(f => f());
    nettoyages = [];
    const outil = OUTILS.find(o => o.atelier === cle);
    const schema = ATELIERS[cle];
    if (!outil || !schema) {
      return h("div.vide", h("h3", "Atelier introuvable"), h("p", "Cet outil n'existe pas."),
        h("a.btn", { href: "#/guide" }, "Voir le guide"));
    }

    this.encre = outil.partie;
    document.getElementById("app").dataset.encre = outil.partie;

    if (schema.type === "renvoi") {
      return h("div", entete(outil, cle),
        h("div.carte",
          h("p", schema.texte),
          h("a.btn.primaire", { href: "#/" + schema.vers }, "Ouvrir le module"))
      );
    }

    const corps = ({
      sections: sections, dominos, profil, fleur, quadrants, pestel, arbre, chaine,
      triple, priorisation, strategie, echeances, message, checklist, cibles, ciblage, suivi
    })[schema.type];

    return h("div",
      entete(outil, cle),
      corps ? corps(cle, schema, outil) : h("p", "Type d'atelier inconnu : " + schema.type),
      controles(cle, schema),
      navigation(outil)
    );
  }
};

/* ---------- Entête et navigation ---------- */

function entete(outil, cle) {
  const e = etatAtelier(cle, Store.projet);
  return h("div.fiche-entete",
    h("div.surtitre", "Atelier " + outil.id),
    h("h1", outil.titre),
    h("p.resume", outil.resume),
    outil.pointcle ? h("details", { style: { marginTop: "var(--e3)" } },
      h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--accent)" } }, "Rappel du point clé"),
      h("div.encart", { html: outil.pointcle })
    ) : null,
    h("div.jauge", { style: { marginTop: "var(--e4)" } }, h("i", { style: { width: Math.round(e.taux * 100) + "%" } }))
  );
}

function navigation(outil) {
  const liste = ORDRE.map(n => OUTILS.find(o => o.id === n));
  const i = liste.findIndex(o => o.id === outil.id);
  const lien = (o, sens) => {
    if (!o) return h("span");
    const a = ATELIERS[o.atelier];
    const href = a?.type === "renvoi" ? "#/" + a.vers : "#/atelier/" + o.atelier;
    return h("a.btn", { href }, sens < 0 ? "← " + o.titre : o.titre + " →");
  };
  return h("nav.rangee", { style: { marginTop: "var(--e6)", justifyContent: "space-between" } },
    lien(liste[i - 1], -1), h("a.btn.fantome", { href: "#/guide" }, "Le guide"), lien(liste[i + 1], 1));
}

/* ---------- Listes de contrôle attachées à un atelier ---------- */

const SOURCES = { VIE_ALLIANCE, INTERVIEW, ACCROCHES_MEDIA, PETITION_CRITERES };

function controles(cle, schema) {
  const liste = schema.controles || (schema.controle ? [{ ...schema.controle, cle: "controle" }] : []);
  if (!liste.length) return null;
  return h("div", liste.map(c => {
    const items = c.items || c.source.split(".").reduce((o, k) => o?.[k], SOURCES) || [];
    return blocCoches(cle, c.cle, c.titre, items, c.lecture);
  }));
}

function blocCoches(cle, sousCle, titre, items, lectureSeule) {
  const d = donnees(cle)[sousCle] || {};
  const n = items.filter(i => d[i]).length;
  return h("div.carte", { style: { marginTop: "var(--e4)" } },
    h("div.carte-titre", titre,
      !lectureSeule ? h("span", { style: { marginLeft: "auto", fontSize: "var(--t-xs)", color: "var(--encre-3)" } }, `${n}/${items.length}`) : null),
    h("div", { style: { display: "grid", gap: "var(--e2)" } },
      items.map(i => lectureSeule
        ? h("div", { style: { fontSize: "var(--t-sm)", color: "var(--encre-2)" } }, "· " + i)
        : h("label", { style: { display: "flex", gap: "var(--e2)", alignItems: "flex-start", cursor: "pointer" } },
            h("input", {
              type: "checkbox", checked: !!d[i], style: { marginTop: "3px" },
              onchange: e => modifierLeger(cle, a => { (a[sousCle] ||= {})[i] = e.target.checked; })
            }),
            h("span", i))
      ))
  );
}

/* ============================================================
   WIDGETS
   ============================================================ */

/* --- Champs groupés --- */
function sections(cle, schema) {
  if (schema.champs) return h("div.carte", schema.champs.map(c => zone(cle, c)));
  return h("div", (schema.groupes || []).map(g =>
    h("div.carte",
      h("div.carte-titre", g.titre),
      g.aide ? h("p.aide", g.aide) : null,
      g.champs.map(c => zone(cle, c))
    )));
}

/* --- Outil 1 : dominos --- */
function dominos(cle, schema) {
  return h("div.dominos",
    schema.champs.map((c, i) => h("div.domino",
      h("div.pip", i + 1),
      h("div", zone(cle, c))
    ))
  );
}

/* --- Outil 2 : profil --- */
function profil(cle) {
  const d = donnees(cle);
  const rep = d.reponses || Array(QUIZ.length).fill(null);
  const complet = rep.every(r => r !== null);
  const compte = { a: 0, b: 0, c: 0 };
  rep.forEach(r => { if (r !== null) compte[["a", "b", "c"][r]]++; });
  const gagnant = Object.entries(compte).sort((x, y) => y[1] - x[1])[0];

  const zoneResultat = h("div");
  const dessinerResultat = () => {
    zoneResultat.replaceChildren();
    if (!complet) {
      zoneResultat.append(h("p.aide", `Répondu à ${rep.filter(r => r !== null).length} question(s) sur ${QUIZ.length}.`));
      return;
    }
    const p = PROFILS[gagnant[0]];
    zoneResultat.append(h("div.encart",
      h("b", "Tendance dominante : " + p.nom), h("p", p.txt),
      h("p", { style: { margin: 0 } }, h("b", "Dans le collectif : "), p.role),
      h("p.aide", { style: { marginTop: "var(--e2)" } },
        "Une tendance, pas une étiquette : les frontières entre catégories sont poreuses. "
        + "L'intérêt est collectif — cartographier les profils du groupe pour repérer ce qui manque.")
    ));
  };
  dessinerResultat();

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Le test"),
      h("p.aide", "Sept questions. Choisissez la réponse la plus proche, sans trop réfléchir."),
      QUIZ.map((q, i) => h("fieldset", { style: { border: "none", padding: 0, margin: "0 0 var(--e4)" } },
        h("legend", { style: { fontWeight: "600", fontSize: "var(--t-sm)", padding: 0, marginBottom: "var(--e2)" } }, `${i + 1}. ${q.q}`),
        h("div", { style: { display: "grid", gap: "var(--e1)" } },
          q.r.map((txt, j) => h("label", { style: { display: "flex", gap: "var(--e2)", alignItems: "flex-start", cursor: "pointer", fontSize: "var(--t-sm)" } },
            h("input", {
              type: "radio", name: "q" + i, checked: rep[i] === j, style: { marginTop: "3px" },
              onchange: () => {
                modifier(cle, a => { a.reponses = [...(a.reponses || Array(QUIZ.length).fill(null))]; a.reponses[i] = j; });
                rafraichir();
              }
            }),
            h("span", txt)
          ))
        )
      )),
      zoneResultat,
      complet ? h("button.btn.mini", { onclick: () => { modifier(cle, a => { a.reponses = Array(QUIZ.length).fill(null); a.resultat = ""; }); rafraichir(); } }, "Recommencer") : null
    ),
    h("div.carte",
      h("div.carte-titre", "L'équipe"),
      h("p.aide", "Un collectif composé uniquement de chercheur·euses produira d'excellents dossiers que personne n'entendra."),
      h("div.grille.trois", Object.values(PROFILS).map(p => h("div", { style: { fontSize: "var(--t-sm)" } },
        h("b", p.nom), h("p", { style: { color: "var(--encre-3)", fontSize: "var(--t-xs)" } }, p.role)))),
      zone(cle, { cle: "equipe", label: "Qui tient quel rôle chez nous ?", aide: "Nom, tendance, ce qu'iel porte." }),
      zone(cle, { cle: "manques", label: "Quelle fonction n'est portée par personne ?", aide: "Et qui pourrait rejoindre le collectif pour la combler ?" })
    )
  );
}

/* --- Outil 3 : fleur de pouvoir --- */
function fleur(cle, schema) {
  const d = donnees(cle);
  const libelles = d.libelles?.length ? d.libelles : PETALES;
  const nous = d.petales?.nous || [];
  const eux = d.petales?.eux || [];

  const toile = h("canvas", { height: 340, style: { height: "340px" } });
  const redessiner = () => dessinerFleur(toile, libelles, nous, eux, d.cible);
  requestAnimationFrame(redessiner);
  surRedim(redessiner);

  const champ = (i, camp) => h("input", {
    type: "text", value: (camp === "nous" ? nous : eux)[i] || "",
    placeholder: camp === "nous" ? "nous" : "l'autre",
    oninput: e => {
      modifierLeger(cle, a => {
        a.petales ||= { nous: [], eux: [] };
        a.petales[camp] = [...(a.petales[camp] || [])];
        a.petales[camp][i] = e.target.value;
        a.libelles = libelles;
      });
      (camp === "nous" ? nous : eux)[i] = e.target.value;
      redessiner();
    }
  });

  return h("div",
    h("div.carte",
      schema.champs.map(c => ligneTexte(cle, c)),
      h("div.toile-boite", { style: { marginBottom: "var(--e4)" } }, toile,
        h("div.toile-legende",
          h("div", h("i", { style: { background: "var(--voir)" } }), "nous"),
          h("div", h("i", { style: { background: "var(--juger)" } }), d.cible || "la cible"))),
      h("div.tableau-enveloppe",
        h("table",
          h("thead", h("tr", h("th", "Pétale"), h("th", "Nous"), h("th", d.cible || "La cible"), h("th", ""))),
          h("tbody", libelles.map((p, i) => h("tr",
            h("td", h("input", {
              type: "text", value: p, style: { fontWeight: "600" },
              oninput: e => {
                libelles[i] = e.target.value;
                modifierLeger(cle, a => { a.libelles = [...libelles]; });
                redessiner();
              }
            })),
            h("td", champ(i, "nous")),
            h("td", champ(i, "eux")),
            h("td", h("button.btn.mini.fantome", {
              title: "Retirer ce pétale",
              onclick: () => {
                modifier(cle, a => {
                  a.libelles = libelles.filter((_, j) => j !== i);
                  a.petales = { nous: nous.filter((_, j) => j !== i), eux: eux.filter((_, j) => j !== i) };
                });
                rafraichir();
              }
            }, "×"))
          )))
        )),
      h("button.btn.mini", {
        style: { marginTop: "var(--e3)" },
        onclick: () => {
          modifier(cle, a => { a.libelles = [...libelles, "Nouveau critère"]; a.petales ||= { nous: [], eux: [] }; });
          rafraichir();
        }
      }, "Ajouter un pétale"),
      h("p.aide", { style: { marginTop: "var(--e3)" } },
        "La liste peut s'allonger : langue, validité, statut de séjour, situation familiale… Voir les 19 critères de discrimination repris par Unia.")
    ),
    h("div.carte", schema.notes.map(c => zone(cle, c)))
  );
}

function dessinerFleur(toile, libelles, nous, eux, nomCible) {
  const dpr = devicePixelRatio || 1;
  const l = toile.clientWidth || 600, ht = toile.clientHeight || 340;
  toile.width = l * dpr; toile.height = ht * dpr;
  const c = toile.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, l, ht);

  const st = getComputedStyle(document.documentElement);
  const bord = st.getPropertyValue("--bord").trim();
  const encre3 = st.getPropertyValue("--encre-3").trim();
  const encre = st.getPropertyValue("--encre").trim();
  const cVoir = st.getPropertyValue("--voir").trim();
  const cJuger = st.getPropertyValue("--juger").trim();

  const cx = l / 2, cy = ht / 2, R = Math.min(l, ht) * 0.34;
  const n = Math.max(3, libelles.length);

  /* toile de fond */
  c.strokeStyle = bord; c.lineWidth = 1;
  for (let k = 1; k <= 3; k++) {
    c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n;
      const x = cx + Math.cos(a) * R * k / 3, y = cy + Math.sin(a) * R * k / 3;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.stroke();
  }

  c.font = "11px " + st.getPropertyValue("--texte").split(",")[0].replace(/"/g, "");
  c.textAlign = "center"; c.textBaseline = "middle";

  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n;
    c.strokeStyle = bord;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();

    /* étiquette du pétale */
    const lx = cx + Math.cos(a) * (R + 26), ly = cy + Math.sin(a) * (R + 20);
    c.fillStyle = encre3;
    c.fillText(String(libelles[i] || "").slice(0, 18), lx, ly);

    /* les deux valeurs, en vis-à-vis sur le rayon */
    const vn = String(nous[i] || "").slice(0, 14);
    const ve = String(eux[i] || "").slice(0, 14);
    if (vn) {
      c.fillStyle = cVoir;
      c.fillText(vn, cx + Math.cos(a) * R * 0.42, cy + Math.sin(a) * R * 0.42 - 7);
    }
    if (ve) {
      c.fillStyle = cJuger;
      c.fillText(ve, cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78 + 7);
    }
  }

  c.fillStyle = encre;
  c.font = "600 12px " + st.getPropertyValue("--texte").split(",")[0].replace(/"/g, "");
  c.fillText("nous", cx, cy - 7);
  c.fillStyle = encre3;
  c.fillText(nomCible ? String(nomCible).slice(0, 20) : "la cible", cx, cy + 9);
}

/* --- Outil 6 : SWOT --- */
function quadrants(cle, schema) {
  const d = donnees(cle);
  return h("div",
    h("div.quadrants",
      schema.champs.map(c => h("div.quadrant", { dataset: { encre: c.signe === "+" ? "agir" : "juger" } },
        h("h4", h("span.pastille"), c.label,
          h("span", { style: { marginLeft: "auto", fontSize: "var(--t-xs)", color: "var(--encre-3)", fontWeight: "400" } }, c.origine)),
        h("p.aide", c.aide),
        autoGrandir(h("textarea", {
          value: d[c.cle] || "", placeholder: "Une idée par ligne",
          oninput: e => ecrire(cle, c.cle, e.target.value)
        }))
      ))),
    h("div.encart", { style: { marginTop: "var(--e4)" } },
      h("b", "Croiser, sinon ça ne sert à rien — "),
      "une stratégie tient quand elle utilise une force pour saisir une opportunité, " +
      "ou pour couvrir une faiblesse face à une menace."),
    h("div.carte", zone(cle, { cle: "croisements", label: "Croisements retenus", aide: "Force × opportunité, faiblesse × menace : ce que le tableau vous dit de faire." }))
  );
}

/* --- Outil 7 : PESTEL --- */
function pestel(cle) {
  return h("div.carte",
    h("p.aide", "Passer la problématique au filtre des six axes, sans se censurer au premier tour. Toutes les catégories ne sont pas pertinentes partout : ratisser large d'abord, trier ensuite."),
    PESTEL_AXES.map(a => zone(cle, { cle: a.cle, label: a.nom, aide: a.aide }))
  );
}

/* --- Outil 8 : arbre --- */
function arbre(cle, schema) {
  const d = donnees(cle);
  const face = d.face === "objectif" ? "objectif" : "probleme";
  const champs = face === "objectif" ? schema.objectif : schema.champs;

  return h("div",
    h("div.rangee", { style: { marginBottom: "var(--e4)" } },
      h("div.groupe-btn",
        h("button.btn", { "aria-pressed": face === "probleme", onclick: () => { modifier(cle, a => { a.face = "probleme"; }); rafraichir(); } }, "Arbre à problème"),
        h("button.btn", { "aria-pressed": face === "objectif", onclick: () => { modifier(cle, a => { a.face = "objectif"; }); rafraichir(); } }, "Arbre à objectif")),
      face === "probleme" ? h("button.btn.fantome", { onclick: () => basculerArbre(cle) }, "Positiver l'arbre →") : null
    ),
    h("div.arbre",
      champs.map((c, i) => h("div.etage." + ["branches", "tronc", "racines"][i % 3],
        h("div.etiq", c.label),
        h("p.aide", c.aide),
        autoGrandir(h("textarea", {
          value: d[c.cle] || "", rows: c.court ? 2 : 4,
          oninput: e => ecrire(cle, c.cle, e.target.value)
        }))
      ))),
    h("div.encart", { style: { marginTop: "var(--e4)" } },
      h("b", "Chaque cause devient un axe possible — "),
      "c'est le matériau de l'outil 17, la priorisation. ",
      h("a", { href: "#/atelier/axes" }, "Y aller")),
    face === "probleme" ? null : h("div.carte",
      h("p.aide", "L'approche peut être circulaire : les problèmes sont multidimensionnels, les causes interconnectées, parfois contradictoires. Ce n'est pas un défaut de l'outil."))
  );
}

function basculerArbre(cle) {
  const d = donnees(cle);
  if (!d.probleme && !d.causes) { note("Remplissez d'abord l'arbre à problème"); return; }
  modifier(cle, a => {
    a.face = "objectif";
    a.objectif ||= a.probleme ? "→ " + a.probleme : "";
    a.moyens ||= a.causes ? String(a.causes).split("\n").map(l => l.trim() ? "→ " + l : "").join("\n") : "";
    a.resultats ||= a.consequences ? String(a.consequences).split("\n").map(l => l.trim() ? "→ " + l : "").join("\n") : "";
  });
  note("Recopié en positif — à reformuler, les flèches sont là pour vous le rappeler");
  rafraichir();
}

/* --- Outil 9 : les 5 pourquoi --- */
function chaine(cle, schema) {
  const d = donnees(cle);
  const rep = d.pourquoi || Array(schema.profondeur).fill("");
  const derniereRemplie = rep.reduce((n, v, i) => v?.trim() ? i : n, -1);

  return h("div.carte",
    zone(cle, { cle: "probleme", label: schema.depart.label, aide: "Formulé simplement, sans solution incluse.", court: true }),
    h("div.chaine",
      rep.map((v, i) => h("div.maillon" + (i === derniereRemplie && derniereRemplie >= 2 ? ".racine" : ""),
        h("div.q", `Pourquoi ${i + 1}`),
        h("div", autoGrandir(h("textarea", {
          value: v || "", rows: 2,
          placeholder: i === 0 ? "Pourquoi ce problème existe-t-il ?" : "Et pourquoi cela ?",
          oninput: e => modifierLeger(cle, a => {
            a.pourquoi = [...(a.pourquoi || Array(schema.profondeur).fill(""))];
            a.pourquoi[i] = e.target.value;
          })
        })))
      ))),
    h("div.encart",
      h("b", "Attention à l'atterrissage — "),
      "l'exercice finit souvent sur des catégories très générales (« la faute du capitalisme », « l'héritage colonial »). " +
      "On ne travaille pas là-dessus directement : redescendez d'un cran vers une cause sur laquelle le collectif a prise."),
    zone(cle, { cle: "racine", label: "Cause profonde retenue", aide: "Celle sur laquelle nous pouvons agir." })
  );
}

/* --- Outil 10 : avec / sans / contre --- */
function triple(cle, schema) {
  const d = donnees(cle);
  return h("div",
    h("div.grille.trois",
      schema.champs.map(c => h("div.carte", { dataset: { encre: c.encre } },
        h("div.carte-titre", { style: { color: "var(--accent)" } }, c.label),
        h("p.aide", c.aide),
        autoGrandir(h("textarea", {
          value: d[c.cle] || "", placeholder: "Nos actions dans ce registre",
          oninput: e => ecrire(cle, c.cle, e.target.value)
        }))
      ))),
    h("div.carte", schema.notes.map(c => zone(cle, c))),
    h("div.encart", h("b", "Ces leviers ne s'excluent pas, ils se renforcent. "),
      "Beaucoup de collectifs en pratiquent plusieurs sans l'avoir décidé — nommer ce qu'on fait permet de le doser.")
  );
}

/* --- Outil 17 : priorisation --- */
function priorisation(cle) {
  const d = donnees(cle);
  const axes = d.axes || [];
  const poids = d.poids || {};

  const ajouter = () => { modifier(cle, a => { (a.axes ||= []).push({ id: id("axe"), nom: "", notes: {} }); }); rafraichir(); };

  const classe = [...axes].map(a => ({ a, n: noteAxe(a, d) })).sort((x, y) => y.n - x.n);

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Les axes envisagés"),
      h("p.aide", "Pour chaque cause du problème, la solution qu'on pourrait proposer : c'est un axe possible. Un axe stratégique = un plaidoyer. Deux ou trois au maximum."),
      axes.length ? h("div.tableau-enveloppe",
        h("table",
          h("thead", h("tr",
            h("th", { style: { minWidth: "200px" } }, "Axe"),
            CRITERES.map(c => h("th", { title: c.aide, style: { writingMode: "vertical-rl", height: "110px", whiteSpace: "nowrap" } }, c.nom)),
            h("th", "Note"), h("th", ""))),
          h("tbody", axes.map(a => h("tr",
            h("td", h("input", {
              type: "text", value: a.nom, placeholder: "Formulation de l'axe",
              oninput: e => modifierLeger(cle, x => { x.axes.find(y => y.id === a.id).nom = e.target.value; })
            })),
            CRITERES.map(c => h("td", { style: { padding: "2px" } }, h("select", {
              value: String(a.notes?.[c.cle] ?? ""), title: c.aide, style: { padding: "3px", minWidth: "52px" },
              onchange: e => { modifier(cle, x => { const t = x.axes.find(y => y.id === a.id); (t.notes ||= {})[c.cle] = +e.target.value; }); rafraichir(); }
            }, ["", "0", "1", "2", "3"].map(v => h("option", { value: v, selected: String(a.notes?.[c.cle] ?? "") === v }, v || "–"))))),
            h("td", { style: { fontWeight: "600", fontVariantNumeric: "tabular-nums" } }, noteAxe(a, d).toFixed(1)),
            h("td", h("button.btn.mini.fantome", {
              onclick: () => { modifier(cle, x => { x.axes = x.axes.filter(y => y.id !== a.id); }); rafraichir(); }
            }, "×"))
          )))
        )) : h("p.aide", "Aucun axe pour l'instant."),
      h("button.btn.mini", { style: { marginTop: "var(--e3)" }, onclick: ajouter }, "Ajouter un axe")
    ),

    h("div.carte",
      h("div.carte-titre", "Pondération des critères"),
      h("p.aide", "Tous les critères ne pèsent pas pareil selon les collectifs. 0 = on s'en moque, 3 = déterminant."),
      h("div.grille.deux", CRITERES.map(c => h("div",
        h("label", { style: { display: "flex", gap: "var(--e2)", alignItems: "center", fontSize: "var(--t-sm)" } },
          h("span", { style: { flex: 1 }, title: c.aide }, c.nom),
          h("input", {
            type: "range", min: 0, max: 3, step: 1, value: poids[c.cle] ?? 1, style: { width: "90px" },
            oninput: e => { modifierLeger(cle, a => { (a.poids ||= {})[c.cle] = +e.target.value; }); }
          })
        ))))
    ),

    classe.length ? h("div.carte",
      h("div.carte-titre", "Classement"),
      h("ol", { style: { paddingLeft: "1.2em" } },
        classe.map(({ a, n }) => h("li", { style: { marginBottom: "var(--e2)" } },
          h("b", a.nom || "Axe sans nom"), " ",
          h("span", { style: { color: "var(--encre-3)", fontSize: "var(--t-xs)" } }, n.toFixed(1) + "/3")))),
      h("div.encart", h("b", "Réalisable n'est pas réaliste. "),
        "Les décideur·euses diront toujours que la demande n'est pas réaliste — la vraie question est : le collectif a-t-il les moyens de mener l'action ?"),
      zone(cle, { cle: "retenus", label: "Axes retenus", aide: "Un seul si les ressources sont limitées. Trois, c'est déjà beaucoup." })
    ) : null
  );
}

/* --- Outil 18 : carte des stratégies --- */
function strategie(cle) {
  const d = donnees(cle);
  const choisies = new Set(d.choisies || []);
  const toile = h("canvas", { height: 420, style: { height: "420px" } });

  const redessiner = () => dessinerStrategies(toile, choisies);
  requestAnimationFrame(redessiner);
  surRedim(redessiner);

  toile.addEventListener("click", e => {
    const r = toile.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    const proche = STRATEGIES.map(s => ({ s, d: Math.hypot(s.x - x, s.y - y) })).sort((a, b) => a.d - b.d)[0];
    if (proche.d > 9) return;
    choisies.has(proche.s.nom) ? choisies.delete(proche.s.nom) : choisies.add(proche.s.nom);
    modifier(cle, a => { a.choisies = [...choisies]; });
    redessiner();
    rafraichir();
  });

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Où nous plaçons-nous ?"),
      h("p.aide", "Deux axes : de la coopération à la confrontation, du formel à l'informel. Cliquez sur les registres que vous pratiquez ou envisagez."),
      h("div.toile-boite", toile),
      h("div.puces", { style: { marginTop: "var(--e3)" } },
        STRATEGIES.map(s => h("button.puce-etq" + (choisies.has(s.nom) ? ".actif" : ""), {
          title: s.txt,
          onclick: () => {
            choisies.has(s.nom) ? choisies.delete(s.nom) : choisies.add(s.nom);
            modifier(cle, a => { a.choisies = [...choisies]; });
            rafraichir();
          }
        }, s.nom)))
    ),
    choisies.size ? h("div.carte",
      h("div.carte-titre", "Ce que cela suppose"),
      [...choisies].map(n => {
        const s = STRATEGIES.find(x => x.nom === n);
        return s ? h("p", { style: { fontSize: "var(--t-sm)" } }, h("b", s.nom + " — "), s.txt) : null;
      })
    ) : null,
    h("div.carte",
      zone(cle, { cle: "enchainement", label: "Enchaînement prévu", aide: "Action A ; si la cible accepte de nous recevoir, action B ; si elle refuse, action C." }),
      zone(cle, { cle: "repli", label: "Repli si ça échoue", aide: "Sur un plaidoyer long, on peut commencer par l'opposition pour être entendu·e, puis passer à la coopération. L'inverse est beaucoup plus difficile." })
    ),
    h("div.encart", h("b", "Aucune posture n'est supérieure. "),
      "Trois ONG peuvent viser la même vision avec des stratégies opposées, et se renforcer sans le vouloir.")
  );
}

function dessinerStrategies(toile, choisies) {
  const dpr = devicePixelRatio || 1;
  const l = toile.clientWidth || 600, ht = toile.clientHeight || 420;
  toile.width = l * dpr; toile.height = ht * dpr;
  const c = toile.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, l, ht);

  const st = getComputedStyle(document.documentElement);
  const bord = st.getPropertyValue("--bord").trim();
  const encre3 = st.getPropertyValue("--encre-3").trim();
  const accent = st.getPropertyValue("--accent").trim();
  const surface2 = st.getPropertyValue("--surface-2").trim();
  const encre = st.getPropertyValue("--encre").trim();
  const police = st.getPropertyValue("--texte").split(",")[0].replace(/"/g, "");

  const m = 54;
  const X = v => m + v / 100 * (l - 2 * m);
  const Y = v => m + v / 100 * (ht - 2 * m);

  c.fillStyle = surface2;
  c.fillRect(m, m, l - 2 * m, ht - 2 * m);
  c.strokeStyle = bord; c.lineWidth = 1;
  c.strokeRect(m, m, l - 2 * m, ht - 2 * m);
  c.beginPath();
  c.moveTo(X(50), m); c.lineTo(X(50), ht - m);
  c.moveTo(m, Y(50)); c.lineTo(l - m, Y(50));
  c.stroke();

  c.fillStyle = encre3;
  c.font = "11px " + police;
  c.textAlign = "center";
  c.fillText("coopération", m + 46, m - 14);
  c.fillText("confrontation", l - m - 48, m - 14);
  c.save();
  c.translate(m - 16, m + 40); c.rotate(-Math.PI / 2); c.fillText("formel", 0, 0); c.restore();
  c.save();
  c.translate(m - 16, ht - m - 40); c.rotate(-Math.PI / 2); c.fillText("informel", 0, 0); c.restore();

  for (const s of STRATEGIES) {
    const x = X(s.x), y = Y(s.y);
    const pris = choisies.has(s.nom);
    c.beginPath();
    c.arc(x, y, pris ? 7 : 4.5, 0, 7);
    c.fillStyle = pris ? accent : bord;
    c.fill();
    if (pris) { c.strokeStyle = accent; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 12, 0, 7); c.stroke(); }
    c.fillStyle = pris ? encre : encre3;
    c.font = (pris ? "600 " : "") + "10.5px " + police;
    const aDroite = x + 12 + c.measureText(s.nom).width > l - 6;
    c.textAlign = aDroite ? "right" : "left";
    c.fillText(s.nom, x + (aDroite ? -12 : 12), y + 3.5);
  }
}

/* --- Outil 16 : échéances --- */
function echeances(cle, schema) {
  const d = donnees(cle);
  const lignes = d.lignes || [];

  const majLigne = (i, k, v) => modifierLeger(cle, a => { a.lignes = [...(a.lignes || [])]; a.lignes[i] = { ...a.lignes[i], [k]: v }; });

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Le calendrier du pouvoir"),
      h("p.aide", "Élections, votes, budgets, accords de majorité, rapports attendus, journées internationales, procès. Certaines opportunités sont prévisibles, d'autres se créent."),
      h("div.tableau-enveloppe",
        h("table",
          h("thead", h("tr", schema.colonnes.map(c => h("th", c.label)), h("th", ""))),
          h("tbody",
            lignes.length ? lignes.map((l, i) => h("tr",
              schema.colonnes.map(c => h("td", { style: { padding: "4px" } },
                c.type === "date" ? h("input", { type: "date", value: l.date || "", oninput: e => majLigne(i, "date", e.target.value) })
                  : c.type === "choix" ? h("select", { onchange: e => majLigne(i, c.cle, e.target.value) },
                      c.options.map(o => h("option", { value: o, selected: l[c.cle] === o }, o)))
                  : h("input", { type: "text", value: l[c.cle] || "", placeholder: c.placeholder || "", oninput: e => majLigne(i, c.cle, e.target.value) })
              )),
              h("td", h("button.btn.mini.fantome", {
                onclick: () => { modifier(cle, a => { a.lignes = a.lignes.filter((_, j) => j !== i); }); rafraichir(); }
              }, "×"))
            )) : h("tr", h("td", { colspan: schema.colonnes.length + 1, style: { color: "var(--encre-3)" } }, "Aucune échéance notée."))
          ))),
      h("button.btn.mini", {
        style: { marginTop: "var(--e3)" },
        onclick: () => { modifier(cle, a => { (a.lignes ||= []).push({ date: "", quoi: "", pourquoi: "", pret: "à préparer" }); }); rafraichir(); }
      }, "Ajouter une échéance")
    ),
    h("div.encart", h("b", "Un message excellent envoyé trois semaines après le vote ne vaut rien. "),
      "Caler le calendrier du plaidoyer sur celui du pouvoir n'est pas de l'opportunisme, c'est la condition de l'écoute.")
  );
}

/* --- Outil 13 : message --- */
function message(cle) {
  const d = donnees(cle);
  const champs = [
    { cle: "accroche", label: "1. L'accroche", aide: "Un fait chiffré percutant, le plus petit dénominateur commun : « chaque seconde… », « le prix d'un café… »." },
    { cle: "probleme", label: "2. Le problème", aide: "Expliqué simplement. Un enfant de douze ans doit comprendre." },
    { cle: "importance", label: "3. Pourquoi c'est important", aide: "Pour la cible — et pourquoi maintenant." },
    { cle: "cible", label: "4. La cible", aide: "À qui on parle. Pas « le grand public »." },
    { cle: "demande", label: "5. L'action demandée", aide: "Sans demande d'action, c'est de la sensibilisation, pas du plaidoyer." }
  ];

  const apercu = h("div.carte", { style: { background: "var(--accent-clair)", borderColor: "var(--accent)" } });
  const dessiner = () => {
    const x = donnees(cle);
    apercu.replaceChildren(
      h("div.carte-titre", "Le message, tel qu'il sonnera"),
      x.accroche ? h("p", { style: { fontFamily: "var(--titre)", fontSize: "var(--t-lg)", lineHeight: "1.25" } }, x.accroche) : null,
      x.probleme ? h("p", x.probleme) : null,
      x.importance ? h("p", x.importance) : null,
      x.demande ? h("p", h("b", x.cible ? x.cible + " : " : ""), x.demande) : null,
      (!x.accroche && !x.probleme) ? h("p.aide", "Remplissez les cinq blocs : le message se compose ici.") : null,
      h("div.rangee", { style: { marginTop: "var(--e3)" } },
        h("button.btn.mini", { onclick: () => copier(texteMessage(donnees(cle)), "Message copié") }, "Copier"),
        h("button.btn.mini", { onclick: () => versRedaction(donnees(cle)) }, "Vers la rédaction")
      )
    );
  };
  dessiner();

  return h("div",
    h("div.carte",
      champs.map(c => {
        const el = zone(cle, c);
        el.querySelector("textarea").addEventListener("input", dessiner);
        return el;
      })
    ),
    apercu,
    h("div.encart", h("b", "Le moment de diffusion compte autant que le contenu. "),
      "Calez-le sur l'agenda politique ou un événement externe — voir ", h("a", { href: "#/atelier/fenetres" }, "les fenêtres d'opportunité"), "."),
    h("div.carte", zone(cle, { cle: "reserve", label: "Messages en réserve", aide: "Sur une affiche c'est l'accroche qui compte ; en rencontre, c'est le « pourquoi maintenant »." }))
  );
}

const texteMessage = x => [x.accroche, x.probleme, x.importance, (x.cible ? x.cible + " : " : "") + (x.demande || "")].filter(s => s && s.trim()).join("\n\n");

function versRedaction(x) {
  Store.majProjet(p => {
    p.docs.unshift({
      id: id("doc"), nom: "Message de plaidoyer", modifie: Date.now(),
      contenu: `# Message\n\n**${x.accroche || ""}**\n\n${x.probleme || ""}\n\n${x.importance || ""}\n\n**${x.cible ? x.cible + " : " : ""}${x.demande || ""}**\n`
    });
  }, "message vers rédaction");
  note("Document créé dans Rédaction");
  aller("editeur");
}

/* --- Outil 14 : check-list de rencontre --- */
function checklist(cle) {
  const d = donnees(cle);
  const titres = { avant: "Avant", pendant: "Pendant", apres: "Après" };
  const total = Object.values(CHECKLIST).flat().length;
  const faits = Object.entries(CHECKLIST).reduce((n, [ph, items]) => n + items.filter(i => d[ph]?.[i]).length, 0);

  return h("div",
    h("div.carte", { style: { display: "flex", alignItems: "center", gap: "var(--e4)" } },
      h("div", { style: { flex: 1 } },
        h("div.jauge", h("i", { style: { width: Math.round(faits / total * 100) + "%" } }))),
      h("b", { style: { fontVariantNumeric: "tabular-nums" } }, `${faits}/${total}`)),
    Object.entries(CHECKLIST).map(([ph, items]) => blocCoches(cle, ph, titres[ph], items)),
    h("div.encart", h("b", "Approchez les décideur·euses avant d'avoir quelque chose à leur demander. "),
      "Il est bien plus facile de demander ensuite. Et ne dévoilez pas toutes vos stratégies pour les atteindre."),
    h("div.carte",
      zone(cle, { cle: "roles", label: "Qui dit quoi, dans quel ordre ?" }),
      zone(cle, { cle: "unechose", label: "La seule chose que nous voulons obtenir en sortant", court: true }),
      zone(cle, { cle: "notes", label: "Compte rendu", aide: "À rédiger dans les 48 heures. Un modèle complet existe dans la Rédaction." })),
    h("button.btn", { onclick: () => aller("editeur") }, "Ouvrir le modèle de compte rendu")
  );
}

/* --- Outil 12 : cibles et alliances --- */
function cibles(cle) {
  const p = Store.projet;
  const parPosition = c => p.acteurs.filter(a => a.position === c);
  const indecis = parPosition("indecis");

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Ce que dit la cartographie"),
      p.acteurs.length ? h("div",
        h("div.grille.trois", POSITIONS.map(pos => h("div",
          h("b", { style: { display: "block" } }, parPosition(pos.cle).length + " " + pos.nom.toLowerCase()),
          h("p", { style: { fontSize: "var(--t-xs)", color: "var(--encre-3)" } },
            parPosition(pos.cle).map(a => a.nom).join(", ") || "—")))),
        indecis.length ? h("div.encart", { style: { marginTop: "var(--e4)" } },
          h("b", "Les indécis·es sont les cibles les plus intéressantes. "),
          "C'est sur elles que nous avons prise, et les convaincre peut faire basculer l'issue : ",
          indecis.map(a => a.nom).join(", ") + ".") : null
      ) : h("p.aide", "La cartographie est vide. ", h("a", { href: "#/acteurs" }, "La remplir d'abord"), " rend cet atelier bien plus utile.")
    ),
    h("div.carte",
      zone(cle, { cle: "principales", label: "Cibles de 1er niveau", aide: "Celles qui décident — qui ont le dernier mot." }),
      zone(cle, { cle: "secondaires", label: "Cibles de 2e niveau", aide: "Celles par qui il faut passer pour influencer les premières." }),
      zone(cle, { cle: "gagne", label: "Que gagne la cible à nous suivre ? Que risque-t-elle ?", aide: "C'est la matière de l'argumentaire." }),
      zone(cle, { cle: "allies", label: "Allié·e·s", aide: "Qui apporte ce qui nous manque : expertise, réseau, nombre, argent ?" }),
      zone(cle, { cle: "risques", label: "Risques de la collaboration", aide: "Ce que l'alliance fait courir à notre message." })
    ),
    h("div.encart",
      h("b", "Les allié·e·s ne partagent pas forcément toutes nos valeurs. "),
      "Au Botswana, des organisations LGBT se sont alliées à des pasteurs évangélistes contre les violences homophobes : " +
      "désaccord total sur le mariage, accord sur les poursuites judiciaires. C'est sur ce point-là qu'on s'allie.")
  );
}

/* --- Outil 19 : fiches de ciblage --- */
function ciblage(cle) {
  const d = donnees(cle);
  const fiches = d.fiches || [];
  const p = Store.projet;

  const champs = [
    { cle: "action", label: "Action souhaitée", aide: "Qu'attend-on précisément d'elle ? C'est ce qui servira au suivi." },
    { cle: "acces", label: "Niveau d'accès", aide: "Est-elle joignable ? Sinon, par quelle voie ?" },
    { cle: "detonateur", label: "Détonateur", aide: "À quel type d'argument est-elle réceptive ? Chiffres, droit, terrain, fiscalité ?" },
    { cle: "langage", label: "Langage et canaux", aide: "Comment s'exprime-t-elle, par où la contacter ?" },
    { cle: "comptes", label: "À qui rend-elle des comptes", aide: "La pression utile passe souvent par là." },
    { cle: "public", label: "Ce qu'elle a dit ou fait publiquement sur ce sujet" }
  ];

  const majFiche = (i, k, v) => modifierLeger(cle, a => { a.fiches = [...(a.fiches || [])]; a.fiches[i] = { ...a.fiches[i], [k]: v }; });

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Une fiche par cible prioritaire"),
      h("p.aide", "« Le ministère de la Santé » n'est pas une cible : qui, dans quel département, est responsable de ce dossier ? Ayez plusieurs contacts dans l'institution — le jour où la personne change, tout est à refaire."),
      h("div.rangee",
        h("button.btn.mini", {
          onclick: () => { modifier(cle, a => { (a.fiches ||= []).push({ id: id("cib"), nom: "" }); }); rafraichir(); }
        }, "Nouvelle fiche"),
        p.acteurs.filter(a => a.position !== "adversaire").length ? h("select", {
          style: { maxWidth: "260px" },
          onchange: e => {
            const a = p.acteurs.find(x => x.id === e.target.value);
            if (!a) return;
            modifier(cle, z => { (z.fiches ||= []).push({ id: id("cib"), nom: a.nom, comptes: a.orga, notes: a.notes }); });
            rafraichir();
          }
        }, h("option", { value: "" }, "…depuis la cartographie"),
          p.acteurs.filter(a => a.position !== "adversaire").map(a => h("option", { value: a.id }, a.nom))) : null
      )
    ),
    fiches.map((f, i) => h("div.carte",
      h("div.rangee", { style: { marginBottom: "var(--e3)" } },
        h("input", {
          type: "text", value: f.nom || "", placeholder: "Nom, fonction, institution",
          style: { fontWeight: "600", fontSize: "var(--t-md)" },
          oninput: e => majFiche(i, "nom", e.target.value)
        }),
        h("button.btn.mini.fantome", {
          onclick: async () => {
            if (await confirmer("Supprimer cette fiche ?")) {
              modifier(cle, a => { a.fiches = a.fiches.filter((_, j) => j !== i); }); rafraichir();
            }
          }
        }, "×")),
      h("div.grille.deux", champs.map(c => h("div.champ",
        h("label", c.label),
        c.aide ? h("p.aide", c.aide) : null,
        autoGrandir(h("textarea", { value: f[c.cle] || "", rows: 2, oninput: e => majFiche(i, c.cle, e.target.value) }))
      )))
    )),
    fiches.length ? null : h("p.aide", "Aucune fiche pour l'instant.")
  );
}

/* --- Outil 15 : suivi et évaluation --- */
function suivi(cle) {
  const p = Store.projet;
  const d = donnees(cle);

  return h("div",
    h("div.carte",
      h("div.carte-titre", "Où en sont les cibles ?"),
      h("p.aide", "Trois niveaux d'engagement : conscientisation (elle est informée), volonté (elle contribue au débat), action (elle décide)."),
      p.acteurs.length ? h("div.tableau-enveloppe", h("table",
        h("thead", h("tr", h("th", "Acteur·rice"), h("th", "Position"), h("th", "Engagement"))),
        h("tbody", p.acteurs.map(a => h("tr",
          h("td", a.nom),
          h("td", { style: { color: "var(--encre-3)" } }, POSITIONS.find(x => x.cle === a.position)?.nom || "—"),
          h("td", h("select", {
            onchange: e => Store.majProjet(x => {
              const cible = x.acteurs.find(y => y.id === a.id);
              noterEngagement(cible, cible.engagement || "aucun", e.target.value, x);
              cible.engagement = e.target.value;
            }, "engagement")
          }, NIVEAUX_ENGAGEMENT.map(n => h("option", { value: n.cle, selected: (a.engagement || "aucun") === n.cle }, n.nom))))
        )))
      )) : h("p.aide", "Rien à suivre tant que la cartographie est vide.")
    ),
    h("div.carte",
      zone(cle, { cle: "indicateurs", label: "Ce que nous suivons", aide: "Découper chaque objectif en indicateurs, puis en étapes les plus petites possibles. Les objectifs chiffrés vivent dans le module Objectifs." }),
      zone(cle, { cle: "veille", label: "Veille", aide: "Médiatique (alertes), politique (programmes, positions prises), et incidents critiques." }),
      zone(cle, { cle: "evolution", label: "Ce qui a bougé depuis le début", aide: "L'apparition d'adversaires est souvent bon signe : on devient visible." }),
      zone(cle, { cle: "evaluation", label: "Questions d'évaluation", aide: "L'approche fonctionne-t-elle ? Le message est-il adressé aux bonnes personnes, par le bon canal ? Ce changement sera-t-il durable ?" })
    ),
    h("div.encart",
      h("b", "On ne démontre pas que le résultat est le nôtre : on démontre qu'on y a contribué. "),
      "D'où l'importance des petites victoires pour tenir la motivation, et d'un plan B permanent."),
    h("div.rangee",
      h("a.btn", { href: "#/journal" }, "Ouvrir le carnet de bord"),
      h("a.btn", { href: "#/objectifs" }, "Voir les objectifs"))
  );
}
