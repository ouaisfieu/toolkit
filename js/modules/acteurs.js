/* ============================================================
   CARTOGRAPHIE DES ACTEUR·RICE·S (outil 4)

   Une liste, et une carte influence × intérêt où l'on déplace
   les acteur·rice·s à la souris — déplacer, c'est noter. La
   couleur dit la position : allié·e, indécis·e, adversaire.

   Cette carte alimente le ciblage (outil 12), les fiches
   (outil 19), le suivi (outil 15) et le graphe des relations.
   ============================================================ */

import { h, autoGrandir } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { POUVOIRS, NIVEAUX_POUVOIR, POSITIONS } from "../data/referentiels.js";
import { aller, rafraichir } from "../core/router.js";
import { confirmer } from "../core/ui.js";
import { noterPosition, noter } from "../core/histoire.js";

const TYPES = ["élu·e", "cabinet", "administration", "association", "syndicat", "entreprise", "média", "expert·e", "citoyen·ne", "institution", "autre"];

let selection = null;
let toile = null;
let redessiner = () => {};

export default {
  encre: "voir",
  titre: "Cartographie des acteur·rice·s",

  actions() {
    return [
      h("button.btn", { onclick: () => aller("reseau") }, "Voir le réseau"),
      h("button.btn.primaire", { onclick: ajouter }, "Ajouter")
    ];
  },

  rendre(params) {
    const p = Store.projet;
    if (params[0]) selection = params[0];
    if (!p.acteurs.some(a => a.id === selection)) selection = p.acteurs[0]?.id || null;

    if (!p.acteurs.length) {
      return h("div",
        h("div.fiche-entete", h("h1", "Cartographie des acteur·rice·s"),
          h("p.resume", "Qui détient le pouvoir, qui nous soutient, qui hésite.")),
        h("div.vide",
          h("h3", "Personne pour l'instant"),
          h("p", "Recensez les cibles potentielles, leur intérêt pour la thématique et leur capacité d'influence — " +
            "puis leur position par rapport à vos objectifs. Beaucoup de campagnes échouent parce que la cible est mal identifiée."),
          h("div", { style: { marginTop: "var(--e4)" } },
            h("button.btn.primaire", { onclick: ajouter }, "Ajouter la première"),
            " ",
            h("a.btn", { href: "#/guide/4" }, "Lire la fiche")))
      );
    }

    toile = h("canvas", { height: 460, style: { height: "460px" } });
    removeEventListener("resize", redessiner);
    redessiner = () => dessiner(toile);
    requestAnimationFrame(redessiner);
    addEventListener("resize", redessiner, { passive: true });
    glisser(toile);

    return h("div.carto",
      h("div",
        h("div.toile-boite", toile,
          h("div.toile-legende",
            POSITIONS.map(pos => h("div", h("i", { style: { background: couleur(pos.cle) } }), pos.nom)),
            h("div", { style: { marginTop: "4px", color: "var(--encre-3)" } }, "déplacer = noter"))),
        h("p.aide", { style: { marginTop: "var(--e2)" } },
          "Horizontalement : l'intérêt porté à la thématique. Verticalement : la capacité d'influence. " +
          "En haut à droite, les acteur·rice·s qu'on ne peut pas ignorer."),
        fiche()
      ),
      h("div",
        h("div.rangee", { style: { marginBottom: "var(--e3)" } },
          h("b", { style: { fontSize: "var(--t-sm)" } }, p.acteurs.length + " acteur·rice·s"),
          h("button.btn.mini.pousse", { onclick: ajouter }, "+ Ajouter")),
        h("div.liste-acteurs",
          [...p.acteurs].sort((a, b) => (b.influence || 0) - (a.influence || 0)).map(a =>
            h("div.acteur-ligne", {
              "aria-selected": a.id === selection ? "true" : "false",
              onclick: () => { selection = a.id; rafraichir(); }
            },
              h("span",
                h("span", a.nom || "Sans nom"),
                h("small", [a.orga, a.type].filter(Boolean).join(" · ") || "—")),
              h("span", { style: { width: "10px", height: "10px", borderRadius: "50%", background: couleur(a.position) }, title: nomPosition(a.position) })
            ))
        )
      )
    );
  },

  demonter() { removeEventListener("resize", redessiner); }
};

/* ---------- Données ---------- */

function ajouter() {
  const a = {
    id: id("act"), nom: "", orga: "", type: "élu·e", pouvoirs: [], niveau: "",
    position: "indecis", influence: 3, interet: 3, notes: "", contact: {}, engagement: "aucun"
  };
  Store.majProjet(p => {
    p.acteurs.push(a);
    noter({ type: "acteur", acteurId: a.id, texte: "Nouvel acteur·rice dans la cartographie", vers: "#/acteurs" }, p);
  }, "ajout d'acteur");
  selection = a.id;
  rafraichir();
  setTimeout(() => document.querySelector("#nom-acteur")?.focus(), 60);
}

const maj = (aid, fn) => Store.majProjetLeger(p => { const a = p.acteurs.find(x => x.id === aid); if (a) fn(a); }, "acteur");

/* ---------- Fiche de l'acteur sélectionné ---------- */

function fiche() {
  const p = Store.projet;
  const a = p.acteurs.find(x => x.id === selection);
  if (!a) return null;

  return h("div.carte", { style: { marginTop: "var(--e4)" } },
    h("div.rangee", { style: { marginBottom: "var(--e3)" } },
      h("input", {
        id: "nom-acteur", type: "text", value: a.nom, placeholder: "Nom de la personne ou de l'organisation",
        style: { fontWeight: "600", fontSize: "var(--t-md)" },
        oninput: e => { maj(a.id, x => { x.nom = e.target.value; }); redessiner(); majListe(a.id, e.target.value); }
      }),
      h("button.btn.mini.fantome.danger", {
        onclick: async () => {
          if (await confirmer("Supprimer « " + (a.nom || "cet acteur") + " » ?", { detail: "Les liens qui le relient aux autres seront retirés aussi." })) {
            Store.majProjet(x => {
              x.acteurs = x.acteurs.filter(y => y.id !== a.id);
              x.liens = x.liens.filter(l => l.de !== a.id && l.vers !== a.id);
            }, "suppression d'acteur");
            selection = null; rafraichir();
          }
        }
      }, "Supprimer")),

    h("div.grille.trois",
      h("div.champ", h("label", "Organisation"),
        h("input", { type: "text", value: a.orga || "", oninput: e => maj(a.id, x => { x.orga = e.target.value; }) })),
      h("div.champ", h("label", "Type"),
        h("select", { onchange: e => { maj(a.id, x => { x.type = e.target.value; }); } },
          TYPES.map(t => h("option", { value: t, selected: a.type === t }, t)))),
      h("div.champ", h("label", "Niveau"),
        h("select", { onchange: e => maj(a.id, x => { x.niveau = e.target.value; }) },
          h("option", { value: "" }, "—"),
          NIVEAUX_POUVOIR.map(n => h("option", { value: n, selected: a.niveau === n }, n))))
    ),

    h("div.champ",
      h("label", "Position par rapport à nos objectifs"),
      h("div.groupe-btn", POSITIONS.map(pos => h("button.btn", {
        "aria-pressed": a.position === pos.cle,
        onclick: () => {
          Store.majProjet(p2 => {
            const cible = p2.acteurs.find(x => x.id === a.id);
            noterPosition(cible, cible.position, pos.cle, p2);
            cible.position = pos.cle;
          }, "position");
          rafraichir();
        }
      }, pos.nom)))),

    h("div.grille.deux",
      curseur("Influence", a.influence, v => { maj(a.id, x => { x.influence = v; }); redessiner(); }),
      curseur("Intérêt pour la thématique", a.interet, v => { maj(a.id, x => { x.interet = v; }); redessiner(); })
    ),

    h("div.champ",
      h("label", "Types de pouvoir"),
      h("p.aide", "Le pouvoir ne se limite jamais au pouvoir politique."),
      h("div.puces", POUVOIRS.map(pv => h("button.puce-etq" + ((a.pouvoirs || []).includes(pv) ? ".actif" : ""), {
        onclick: () => { Store.majProjet(p2 => {
          const t = p2.acteurs.find(x => x.id === a.id);
          t.pouvoirs = (t.pouvoirs || []).includes(pv) ? t.pouvoirs.filter(y => y !== pv) : [...(t.pouvoirs || []), pv];
        }, "pouvoirs"); rafraichir(); }
      }, pv)))),

    h("details",
      h("summary", { style: { cursor: "pointer", fontSize: "var(--t-sm)", color: "var(--accent)", marginBottom: "var(--e2)" } }, "Coordonnées"),
      h("div.grille.trois",
        ...[["courriel", "Courriel"], ["telephone", "Téléphone"], ["lieu", "Lieu"]].map(([k, l]) =>
          h("div.champ", h("label", l),
            h("input", { type: "text", value: a.contact?.[k] || "", oninput: e => maj(a.id, x => { (x.contact ||= {})[k] = e.target.value; }) })))
      )),

    h("div.champ", h("label", "Notes"),
      h("p.aide", "Ce qu'iel a dit publiquement, qui le·la connaît chez nous, ce qui a déjà été tenté."),
      autoGrandir(h("textarea", { value: a.notes || "", oninput: e => maj(a.id, x => { x.notes = e.target.value; }) })))
  );
}

function majListe(aid, nom) {
  const el = [...document.querySelectorAll(".acteur-ligne")].find(x => x.getAttribute("aria-selected") === "true");
  if (el) el.querySelector("span > span").textContent = nom || "Sans nom";
}

function curseur(label, valeur, surChangement) {
  const sortie = h("b", { style: { fontVariantNumeric: "tabular-nums" } }, String(valeur ?? 3));
  return h("div.champ",
    h("label", label, " ", sortie, h("span", { style: { color: "var(--encre-3)", fontWeight: "400" } }, " / 5")),
    h("input", {
      type: "range", min: 0, max: 5, step: 1, value: valeur ?? 3,
      oninput: e => { sortie.textContent = e.target.value; surChangement(+e.target.value); }
    })
  );
}

/* ---------- Carte ---------- */

const couleur = pos => getComputedStyle(document.documentElement)
  .getPropertyValue(pos === "allie" ? "--agir" : pos === "adversaire" ? "--juger" : "--voir").trim();
const nomPosition = c => POSITIONS.find(p => p.cle === c)?.nom || "—";

const M = { g: 58, d: 24, h: 24, b: 46 };
const versX = (v, l) => M.g + (v / 5) * (l - M.g - M.d);
const versY = (v, ht) => ht - M.b - (v / 5) * (ht - M.h - M.b);
const depuisX = (px, l) => Math.max(0, Math.min(5, Math.round((px - M.g) / (l - M.g - M.d) * 5)));
const depuisY = (py, ht) => Math.max(0, Math.min(5, Math.round((ht - M.b - py) / (ht - M.h - M.b) * 5)));

function dessiner(toile) {
  if (!toile?.isConnected) return;
  const dpr = devicePixelRatio || 1;
  const l = toile.clientWidth || 600, ht = toile.clientHeight || 460;
  toile.width = l * dpr; toile.height = ht * dpr;
  const c = toile.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, l, ht);

  const st = getComputedStyle(document.documentElement);
  const bord = st.getPropertyValue("--bord").trim();
  const encre3 = st.getPropertyValue("--encre-3").trim();
  const surface2 = st.getPropertyValue("--surface-2").trim();
  const fond = st.getPropertyValue("--surface").trim();
  const police = st.getPropertyValue("--texte").split(",")[0].replace(/"/g, "");

  /* quadrant « à ne pas ignorer » */
  c.fillStyle = surface2;
  c.fillRect(versX(2.5, l), versY(5, ht), versX(5, l) - versX(2.5, l), versY(2.5, ht) - versY(5, ht));

  c.strokeStyle = bord; c.lineWidth = 1;
  c.font = "10px " + police; c.fillStyle = encre3;
  for (let i = 0; i <= 5; i++) {
    const x = versX(i, l), y = versY(i, ht);
    c.beginPath(); c.moveTo(x, M.h); c.lineTo(x, ht - M.b); c.stroke();
    c.beginPath(); c.moveTo(M.g, y); c.lineTo(l - M.d, y); c.stroke();
    c.textAlign = "center"; c.fillText(i, x, ht - M.b + 15);
    c.textAlign = "right"; c.fillText(i, M.g - 8, y + 3);
  }

  c.font = "11px " + police; c.textAlign = "center";
  c.fillText("intérêt pour la thématique →", (l + M.g) / 2, ht - 10);
  c.save(); c.translate(15, (ht - M.b + M.h) / 2); c.rotate(-Math.PI / 2);
  c.fillText("capacité d'influence →", 0, 0); c.restore();

  const acteurs = Store.projet.acteurs;
  const placés = [];
  for (const a of acteurs) {
    const x = versX(a.interet ?? 3, l), y = versY(a.influence ?? 3, ht);
    /* décalage léger si superposition exacte */
    let dx = 0, dy = 0;
    while (placés.some(p => Math.hypot(p.x - (x + dx), p.y - (y + dy)) < 13)) { dx += 9; dy -= 6; }
    placés.push({ x: x + dx, y: y + dy, a });

    const r = a.id === selection ? 9 : 6.5;
    c.beginPath(); c.arc(x + dx, y + dy, r, 0, 7);
    c.fillStyle = couleur(a.position); c.fill();
    c.strokeStyle = fond; c.lineWidth = 2; c.stroke();
    if (a.id === selection) {
      c.beginPath(); c.arc(x + dx, y + dy, r + 5, 0, 7);
      c.strokeStyle = couleur(a.position); c.lineWidth = 1.5; c.stroke();
    }
    c.fillStyle = st.getPropertyValue("--encre").trim();
    c.font = (a.id === selection ? "600 " : "") + "11px " + police;
    const etiq = String(a.nom || "Sans nom").slice(0, 26);
    const aDroite = x + dx + r + 8 + c.measureText(etiq).width > l - 6;
    c.textAlign = aDroite ? "right" : "left";
    c.fillText(etiq, x + dx + (aDroite ? -r - 6 : r + 6), y + dy + 4);
  }
  toile._places = placés;
}

function glisser(toile) {
  let attrape = null;

  const pos = e => {
    const r = toile.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, l: r.width, ht: r.height };
  };

  toile.addEventListener("pointerdown", e => {
    const { x, y } = pos(e);
    const trouve = (toile._places || []).find(p => Math.hypot(p.x - x, p.y - y) < 14);
    if (!trouve) return;
    attrape = trouve.a.id;
    selection = attrape;
    toile.setPointerCapture(e.pointerId);
    /* On ne reconstruit pas la vue ici : cela remplacerait la toile
       en plein glissement. La fiche est mise à jour au relâchement. */
    dessiner(toile);
  });

  toile.addEventListener("pointermove", e => {
    if (!attrape) return;
    const { x, y, l, ht } = pos(e);
    maj(attrape, a => { a.interet = depuisX(x, l); a.influence = depuisY(y, ht); });
    dessiner(toile);
  });

  const relacher = () => { if (attrape) { attrape = null; majFiche(); } };
  toile.addEventListener("pointerup", relacher);
  toile.addEventListener("pointercancel", relacher);
}

function majFiche() { rafraichir(); }
