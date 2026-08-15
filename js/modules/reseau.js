/* ============================================================
   RÉSEAU — le graphe des relations (outils 4, 12 et 20).

   La cartographie dit qui pèse. Le graphe dit par qui passer :
   on relie les acteur·rice·s entre eux, on ajoute le collectif,
   et l'application calcule le chemin le plus court de nous
   jusqu'à une cible. « Qui, dans notre réseau, a déjà un lien
   avec cette personne ? » — la question de l'outil 19, résolue
   sur la carte.
   ============================================================ */

import { h } from "../core/dom.js";
import { Store, id } from "../core/store.js";
import { POSITIONS } from "../data/referentiels.js";
import { aller, rafraichir } from "../core/router.js";
import { note } from "../core/ui.js";

const NATURES = ["connaît", "travaille avec", "influence", "finance", "dépend de", "s'oppose à"];

let noeuds = [], arcs = [], anim = null, toile = null;
let depuis = null, chemin = [];

export default {
  encre: "voir",
  titre: "Réseau",

  actions() {
    return [h("button.btn", { onclick: () => aller("acteurs") }, "Cartographie")];
  },

  rendre() {
    const p = Store.projet;
    if (p.acteurs.length < 2) {
      return h("div",
        h("div.fiche-entete", h("h1", "Réseau"), h("p.resume", "Qui connaît qui — et par qui passer pour atteindre une cible.")),
        h("div.vide", h("h3", "Il faut au moins deux acteur·rice·s"),
          h("p", "Le graphe se construit à partir de la cartographie. Ajoutez-y quelques personnes, puis reliez-les ici."),
          h("a.btn.primaire", { href: "#/acteurs", style: { marginTop: "var(--e4)" } }, "Aller à la cartographie")));
    }

    toile = h("canvas", { height: 520, style: { height: "520px" } });
    preparer(p);
    interactions(toile, p);
    lancer();

    return h("div.carto",
      h("div",
        h("div.toile-boite", toile,
          h("div.toile-legende",
            h("div", h("i", { style: { background: "var(--encre)" } }), "nous"),
            POSITIONS.map(pos => h("div", h("i", { style: { background: coul(pos.cle) } }), pos.nom)))),
        h("p.aide", { style: { marginTop: "var(--e2)" } },
          "Faites glisser pour déplacer. Tirez d'un point à un autre pour créer un lien.")
      ),
      h("div",
        cheminUtile(p),
        h("div.carte",
          h("div.carte-titre", "Liens"),
          p.liens.length ? h("div", { style: { display: "grid", gap: "var(--e1)", maxHeight: "38vh", overflowY: "auto" } },
            p.liens.map(l => h("div", { style: { display: "flex", gap: "var(--e2)", alignItems: "center", fontSize: "var(--t-sm)" } },
              h("span", { style: { flex: 1 } }, nom(p, l.de), " → ", nom(p, l.vers)),
              h("select", {
                style: { width: "auto", fontSize: "var(--t-xs)", padding: "2px 18px 2px 6px" },
                onchange: e => Store.majProjet(x => { x.liens.find(y => y.id === l.id).nature = e.target.value; }, "lien")
              }, NATURES.map(n => h("option", { value: n, selected: l.nature === n }, n))),
              h("button.btn.mini.fantome", {
                onclick: () => { Store.majProjet(x => { x.liens = x.liens.filter(y => y.id !== l.id); }, "lien"); rafraichir(); }
              }, "×")
            ))) : h("p.aide", "Aucun lien. Tirez d'un point à un autre sur le graphe, ou utilisez le menu ci-dessous."),
          ajoutManuel(p)
        )
      )
    );
  },

  demonter() { cancelAnimationFrame(anim); anim = null; }
};

/* ---------- Construction ---------- */

const coul = pos => getComputedStyle(document.documentElement)
  .getPropertyValue(pos === "allie" ? "--agir" : pos === "adversaire" ? "--juger" : pos === "nous" ? "--encre" : "--voir").trim();
const nom = (p, aid) => aid === "nous" ? "Nous" : (p.acteurs.find(a => a.id === aid)?.nom || "?");

function preparer(p) {
  const anciens = new Map(noeuds.map(n => [n.id, n]));
  noeuds = [
    { id: "nous", nom: "Nous", position: "nous", influence: 4, fixe: true },
    ...p.acteurs.map(a => ({ id: a.id, nom: a.nom || "Sans nom", position: a.position, influence: a.influence ?? 3 }))
  ].map((n, i, t) => {
    const a = anciens.get(n.id);
    const angle = i / t.length * Math.PI * 2;
    return { ...n, x: a?.x ?? 300 + Math.cos(angle) * 150, y: a?.y ?? 250 + Math.sin(angle) * 130, vx: 0, vy: 0 };
  });
  arcs = p.liens.map(l => ({ ...l }));
  /* le collectif est relié à ses allié·e·s : sinon il flotte hors du graphe */
  for (const a of p.acteurs) {
    if (a.position === "allie" && !arcs.some(l => (l.de === "nous" && l.vers === a.id) || (l.vers === "nous" && l.de === a.id))) {
      arcs.push({ id: "auto-" + a.id, de: "nous", vers: a.id, nature: "allié·e", auto: true });
    }
  }
}

/* ---------- Simulation ---------- */

function lancer() {
  let energie = 1;
  const pas = () => {
    if (!toile?.isConnected) return;
    const l = toile.clientWidth || 600, ht = toile.clientHeight || 520;

    for (const n of noeuds) {
      if (n.attrape) continue;
      /* répulsion */
      for (const m of noeuds) {
        if (n === m) continue;
        const dx = n.x - m.x, dy = n.y - m.y;
        const d2 = Math.max(400, dx * dx + dy * dy);
        const f = 7000 / d2;
        n.vx += dx * f * 0.02; n.vy += dy * f * 0.02;
      }
      /* attraction vers le centre — plus forte pour les points isolés,
         sinon ils partent se coller dans un coin */
      const relie = arcs.some(a => a.de === n.id || a.vers === n.id);
      const rappel = relie ? 0.002 : 0.012;
      n.vx += (l / 2 - n.x) * rappel;
      n.vy += (ht / 2 - n.y) * rappel;
    }
    /* ressorts */
    for (const a of arcs) {
      const s = noeuds.find(n => n.id === a.de), t = noeuds.find(n => n.id === a.vers);
      if (!s || !t) continue;
      const dx = t.x - s.x, dy = t.y - s.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const f = (d - 120) * 0.008;
      if (!s.attrape) { s.vx += dx / d * f; s.vy += dy / d * f; }
      if (!t.attrape) { t.vx -= dx / d * f; t.vy -= dy / d * f; }
    }

    for (const n of noeuds) {
      if (n.attrape) continue;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x = Math.max(72, Math.min(l - 72, n.x + n.vx * energie));
      n.y = Math.max(30, Math.min(ht - 34, n.y + n.vy * energie));
    }

    dessiner();
    energie *= 0.997;
    anim = requestAnimationFrame(pas);
  };
  cancelAnimationFrame(anim);
  anim = requestAnimationFrame(pas);
}

function dessiner() {
  const dpr = devicePixelRatio || 1;
  const l = toile.clientWidth || 600, ht = toile.clientHeight || 520;
  toile.width = l * dpr; toile.height = ht * dpr;
  const c = toile.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, l, ht);

  const st = getComputedStyle(document.documentElement);
  const bord = st.getPropertyValue("--bord-fort").trim();
  const accent = st.getPropertyValue("--accent").trim();
  const fond = st.getPropertyValue("--surface").trim();
  const encre = st.getPropertyValue("--encre").trim();
  const encre3 = st.getPropertyValue("--encre-3").trim();
  const police = st.getPropertyValue("--texte").split(",")[0].replace(/"/g, "");

  const dansChemin = (a, b) => {
    for (let i = 0; i < chemin.length - 1; i++) {
      if ((chemin[i] === a && chemin[i + 1] === b) || (chemin[i] === b && chemin[i + 1] === a)) return true;
    }
    return false;
  };

  for (const a of arcs) {
    const s = noeuds.find(n => n.id === a.de), t = noeuds.find(n => n.id === a.vers);
    if (!s || !t) continue;
    const surChemin = dansChemin(a.de, a.vers);
    c.strokeStyle = surChemin ? accent : bord;
    c.lineWidth = surChemin ? 3 : a.auto ? 0.8 : 1.4;
    if (a.auto && !surChemin) c.setLineDash([3, 4]); else c.setLineDash([]);
    c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(t.x, t.y); c.stroke();
    if (a.nature && !a.auto) {
      c.fillStyle = encre3; c.font = "9.5px " + police; c.textAlign = "center";
      c.fillText(a.nature, (s.x + t.x) / 2, (s.y + t.y) / 2 - 4);
    }
  }
  c.setLineDash([]);

  for (const n of noeuds) {
    const r = 7 + (n.influence ?? 3) * 1.6;
    const surChemin = chemin.includes(n.id);
    c.beginPath(); c.arc(n.x, n.y, r, 0, 7);
    c.fillStyle = coul(n.position);
    c.fill();
    c.strokeStyle = surChemin ? accent : fond;
    c.lineWidth = surChemin ? 3 : 2;
    c.stroke();
    if (n.id === depuis) { c.beginPath(); c.arc(n.x, n.y, r + 5, 0, 7); c.strokeStyle = accent; c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = encre;
    c.font = (surChemin ? "600 " : "") + "11px " + police;
    c.textAlign = "center";
    const etiq = String(n.nom).slice(0, 24);
    const demi = c.measureText(etiq).width / 2;
    c.fillText(etiq, Math.max(demi + 4, Math.min(l - demi - 4, n.x)), n.y + r + 13);
  }
}

/* ---------- Interactions ---------- */

function interactions(toile, p) {
  let attrape = null, tire = null, bouge = false;

  const pos = e => {
    const r = toile.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const sous = (x, y) => noeuds.find(n => Math.hypot(n.x - x, n.y - y) < 7 + (n.influence ?? 3) * 1.6 + 4);

  toile.addEventListener("pointerdown", e => {
    const { x, y } = pos(e);
    const n = sous(x, y);
    if (!n) return;
    toile.setPointerCapture(e.pointerId);
    bouge = false;
    if (e.shiftKey || e.button === 2) { tire = n; }
    else { attrape = n; n.attrape = true; }
  });

  toile.addEventListener("pointermove", e => {
    const { x, y } = pos(e);
    bouge = true;
    if (attrape) { attrape.x = x; attrape.y = y; dessiner(); }
    else if (tire) { dessiner(); const c = toile.getContext("2d"); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(tire.x, tire.y); c.lineTo(x, y); c.stroke(); }
  });

  toile.addEventListener("pointerup", e => {
    const { x, y } = pos(e);
    if (tire) {
      const cible = sous(x, y);
      if (cible && cible !== tire) creerLien(tire.id, cible.id);
      tire = null;
    } else if (attrape) {
      attrape.attrape = false;
      const clic = !bouge;
      const cible = attrape.id;
      attrape = null;
      if (clic) {
        /* un clic sans déplacement sélectionne : on recalcule le chemin
           et on redessine le panneau latéral */
        depuis = depuis === cible ? null : cible;
        calculerChemin();
        dessiner();
        rafraichir();
        return;
      }
    }
    dessiner();
  });

  toile.addEventListener("contextmenu", e => e.preventDefault());
}

function creerLien(de, vers) {
  const p = Store.projet;
  if (p.liens.some(l => (l.de === de && l.vers === vers) || (l.de === vers && l.vers === de))) { note("Ce lien existe déjà"); return; }
  Store.majProjet(x => { x.liens.push({ id: id("lnk"), de, vers, nature: "connaît" }); }, "lien");
  note("Lien créé");
  rafraichir();
}

function ajoutManuel(p) {
  let de = "nous", vers = p.acteurs[0]?.id;
  const options = [{ id: "nous", nom: "Nous" }, ...p.acteurs.map(a => ({ id: a.id, nom: a.nom || "Sans nom" }))];
  return h("div.rangee", { style: { marginTop: "var(--e3)" } },
    h("select", { style: { flex: 1 }, onchange: e => de = e.target.value }, options.map(o => h("option", { value: o.id }, o.nom))),
    h("span", "→"),
    h("select", { style: { flex: 1 }, onchange: e => vers = e.target.value }, options.slice(1).map(o => h("option", { value: o.id }, o.nom))),
    h("button.btn.mini", { onclick: () => { if (de && vers && de !== vers) creerLien(de, vers); } }, "Relier")
  );
}

/* ---------- Chemin d'accès ---------- */

function calculerChemin() {
  chemin = [];
  if (!depuis || depuis === "nous") return;
  const voisins = new Map();
  const relier = (a, b) => { if (!voisins.has(a)) voisins.set(a, []); voisins.get(a).push(b); };
  for (const a of arcs) { relier(a.de, a.vers); relier(a.vers, a.de); }

  const file = [["nous"]], vus = new Set(["nous"]);
  while (file.length) {
    const route = file.shift();
    const dernier = route[route.length - 1];
    if (dernier === depuis) { chemin = route; return; }
    for (const v of voisins.get(dernier) || []) {
      if (vus.has(v)) continue;
      vus.add(v);
      file.push([...route, v]);
    }
  }
}

function cheminUtile(p) {
  if (!depuis) {
    return h("div.carte",
      h("div.carte-titre", "Par qui passer ?"),
      h("p.aide", "Cliquez sur un point du graphe : Toolkit cherche le chemin le plus court depuis le collectif jusqu'à cette personne, à travers les liens que vous avez notés."));
  }
  const cible = nom(p, depuis);
  if (!chemin.length) {
    return h("div.carte", { style: { borderColor: "var(--alerte)" } },
      h("div.carte-titre", "Aucun chemin vers " + cible),
      h("p", { style: { fontSize: "var(--t-sm)" } },
        "Personne dans le réseau ne mène à cette personne. C'est une information : il faut soit créer ce lien, " +
        "soit trouver un·e allié·e qui l'a déjà."),
      h("button.btn.mini", { onclick: () => { depuis = null; chemin = []; rafraichir(); } }, "Désélectionner"));
  }
  return h("div.carte", { style: { borderColor: "var(--accent)" } },
    h("div.carte-titre", "Chemin vers " + cible),
    h("p", { style: { fontSize: "var(--t-sm)" } }, chemin.map(x => nom(p, x)).join("  →  ")),
    h("p.aide", chemin.length === 2
      ? "Lien direct : rien ne s'interpose."
      : `${chemin.length - 2} intermédiaire(s). C'est par là qu'une demande de rencontre a le plus de chances d'aboutir.`),
    h("button.btn.mini", { onclick: () => { depuis = null; chemin = []; rafraichir(); } }, "Désélectionner"));
}
