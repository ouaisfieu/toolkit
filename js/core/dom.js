/* ============================================================
   DOM — le strict nécessaire pour construire des vues.
   h() crée des éléments, $ et $$ les retrouvent.
   ============================================================ */

export const $ = (sel, racine = document) => racine.querySelector(sel);
export const $$ = (sel, racine = document) => Array.from(racine.querySelectorAll(sel));

/**
 * h("div.carte", { onclick }, ...enfants)
 * Le sélecteur accepte tag, #id et .classes.
 */
export function h(selecteur, props, ...enfants) {
  const m = /^([a-zA-Z0-9-]*)(#[\w-]+)?((?:\.[\w-]+)*)$/.exec(selecteur);
  if (!m) throw new Error("Sélecteur invalide : " + selecteur);
  const el = document.createElement(m[1] || "div");
  if (m[2]) el.id = m[2].slice(1);
  if (m[3]) el.className = m[3].slice(1).split(".").join(" ");

  /* Le deuxième argument n'est un jeu de propriétés que si c'est un objet
     ordinaire : un nombre, une chaîne ou un noeud est un enfant. */
  const estProps = props && typeof props === "object" && !props.nodeType && !Array.isArray(props);
  if (!estProps) {
    if (props !== undefined) enfants.unshift(props);
    props = null;
  }

  for (const [k, v] of Object.entries(props || {})) {
    /* Les attributs ARIA prennent la chaîne "false", jamais l'absence :
       aria-pressed="false" et pas d'attribut du tout n'ont pas le même sens. */
    if (typeof v === "boolean" && (k.startsWith("aria-") || k === "draggable")) {
      el.setAttribute(k, String(v));
      continue;
    }
    if (v == null || v === false) continue;
    if (k === "class") el.className += (el.className ? " " : "") + v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k === "html") el.innerHTML = v;
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (k in el && k !== "list" && typeof v !== "boolean") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }

  ajoute(el, enfants);
  return el;
}

function ajoute(el, enfants) {
  for (const e of enfants.flat(4)) {
    if (e == null || e === false || e === true) continue;
    el.append(e.nodeType ? e : document.createTextNode(String(e)));
  }
}

export function vide(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

export function remplace(el, ...enfants) { vide(el); ajoute(el, enfants); return el; }

export function frag(...enfants) {
  const f = document.createDocumentFragment();
  ajoute(f, enfants);
  return f;
}

/** Échappe le texte destiné à innerHTML. */
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Icônes SVG en trait, dessinées à la même grille. */
const TRACES = {
  accueil: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  guide: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  atelier: '<path d="M4 7h16M4 12h10M4 17h13"/>',
  acteurs: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="7" r="2.2"/><path d="M3 19c0-2.8 2.2-5 5-5s5 2.2 5 5"/><path d="M15 19c0-2 .8-3.6 2-4.4"/>',
  reseau: '<circle cx="6" cy="7" r="2.4"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="17" r="2.6"/><path d="M8 8.6 10.4 15M16.6 8l-3.4 6.8M8.4 6.4l7.4-.2"/>',
  objectifs: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>',
  taches: '<rect x="4" y="4" width="5.5" height="16" rx="1.4"/><rect x="14.5" y="4" width="5.5" height="10" rx="1.4"/>',
  journal: '<path d="M6 4h12a1 1 0 0 1 1 1v15l-3.5-2-3.5 2-3.5-2L5 20V5a1 1 0 0 1 1-1z"/><path d="M9 9h6M9 13h4"/>',
  sources: '<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4h9.9L19 6.6v11.9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5z"/><path d="M8.5 11h7M8.5 14.5h5"/>',
  editeur: '<path d="M4 20h16"/><path d="m5 16 9.5-9.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19H5z"/>',
  cartes: '<rect x="3" y="6" width="13" height="13" rx="2"/><path d="M7.5 4h11A2.5 2.5 0 0 1 21 6.5v10"/>',
  dossier: '<path d="M4 6.5A1.5 1.5 0 0 1 5.5 5H10l1.8 2H19a1 1 0 0 1 1 1v9.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/>',
  competences: '<path d="M12 3.5 20 8v8l-8 4.5L4 16V8z"/><path d="M12 12v8.5M12 12 4 8M12 12l8-4"/>',
  frise: '<path d="M4 12h16"/><circle cx="7.5" cy="12" r="1.9"/><circle cx="13" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/><path d="M7.5 10.1V6.5M13 13.9v3.6M18.5 10.1V6.5"/>',
  publipostage: '<rect x="3" y="6" width="13.5" height="9.5" rx="1.6"/><path d="m3.6 6.8 6.2 4.4 6.1-4.4"/><path d="M19.5 10v8a1.5 1.5 0 0 1-1.5 1.5H7.5"/>',
  revue: '<rect x="5" y="4" width="14" height="17" rx="1.4"/><path d="m8.6 11.2 2 2 4-4.4"/><path d="M8.6 16.6h6.8"/>',
  fusion: '<circle cx="7.5" cy="7.5" r="3.2"/><circle cx="7.5" cy="16.5" r="3.2"/><path d="M10.7 7.5H14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-3.3"/><path d="m18 9.6 2.4 2.4-2.4 2.4"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M21 12h-2.5M5.5 12H3M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8M18.4 18.4l-1.8-1.8M7.4 7.4 5.6 5.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  corbeille: '<path d="M5 7h14M10 7V5h4v2M6.5 7l.8 12a1 1 0 0 0 1 .9h7.4a1 1 0 0 0 1-.9l.8-12"/>',
  telecharge: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19h14"/>',
  imprime: '<path d="M7 9V4h10v5M7 18H5.5A1.5 1.5 0 0 1 4 16.5v-5A1.5 1.5 0 0 1 5.5 10h13a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17"/><rect x="7" y="14.5" width="10" height="6" rx="1"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  croix: '<path d="M6 6 18 18M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  lien: '<path d="M10 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.2 1.2"/><path d="M14 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.2-1.2"/>',
  copie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'
};

export function ic(nom, taille = 16) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.6");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.setAttribute("width", taille);
  s.setAttribute("height", taille);
  s.setAttribute("aria-hidden", "true");
  s.classList.add("ic");
  s.innerHTML = TRACES[nom] || "";
  return s;
}

/** Zone de texte qui grandit avec son contenu. */
export function autoGrandir(ta) {
  const ajuste = () => {
    ta.style.height = "auto";
    ta.style.height = Math.max(ta.scrollHeight + 2, 44) + "px";
  };
  ta.addEventListener("input", ajuste);
  requestAnimationFrame(ajuste);
  return ta;
}

export const debounce = (fn, ms = 260) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};
