/* ============================================================
   ROUTEUR — une route = un fragment d'URL = un module.

   Contrat d'un module :
     export default {
       titre(params) -> string,
       encre?: "voir" | "juger" | "agir",
       actions?(params) -> [HTMLElement],
       rendre(params) -> HTMLElement | Promise<HTMLElement>,
       demonter?()             // appelé avant de quitter la vue
     }
   ============================================================ */

import { $, vide, remplace, h } from "./dom.js";
import { ROUTES, routeDe } from "../routes.js";
import { bus } from "./bus.js";
import { note } from "./ui.js";

let courant = null;      // { def, mod, params }
let jeton = 0;

export function chemin() {
  const brut = location.hash.replace(/^#\/?/, "");
  const [p, ...reste] = brut.split("/").filter(Boolean);
  return { route: p || "accueil", params: reste.map(decodeURIComponent) };
}

export function aller(vers, remplacerHist = false) {
  const cible = "#/" + String(vers).replace(/^#?\/?/, "");
  if (location.hash === cible) return rendre();
  if (remplacerHist) history.replaceState(null, "", cible);
  else location.hash = cible;
}

export async function rendre() {
  const { route, params } = chemin();
  const def = routeDe(route) || routeDe("accueil");
  const mien = ++jeton;

  const vueEl = $("#vue");
  const filEl = $("#fil");
  const actionsEl = $("#actions-vue");

  try {
    if (courant?.mod?.demonter) courant.mod.demonter();
  } catch (e) { console.error("[routeur] démontage", e); }

  vueEl.classList.remove("large");
  vueEl.setAttribute("aria-busy", "true");

  let mod;
  try {
    mod = (await def.mod()).default;
  } catch (e) {
    console.error("[routeur] chargement du module", def.chemin, e);
    note("Ce module n'a pas pu être chargé", "erreur");
    vueEl.removeAttribute("aria-busy");
    return;
  }
  if (mien !== jeton) return;                      // navigation plus récente

  const encre = mod.encre || def.encre || "";
  document.getElementById("app").dataset.encre = encre;

  let contenu;
  try {
    contenu = await mod.rendre(params);
  } catch (e) {
    console.error("[routeur] rendu", def.chemin, e);
    contenu = h("div.vide", h("h3", "Cette vue n'a pas pu s'afficher"),
      h("p", "Le détail est dans la console du navigateur. Vos données ne sont pas touchées."),
      h("pre", { style: { textAlign: "left", fontSize: "11px", overflow: "auto" } }, String(e && e.stack || e)));
  }
  if (mien !== jeton) return;

  const enveloppe = mod.large ? contenu : h("div.contenu", contenu);
  if (mod.large) vueEl.classList.add("large");
  remplace(vueEl, enveloppe);
  vueEl.removeAttribute("aria-busy");
  vueEl.scrollTop = 0;

  const titre = typeof mod.titre === "function" ? mod.titre(params) : (mod.titre || def.titre);
  remplace(filEl, h("b", titre));
  document.title = titre + " — Toolkit";

  vide(actionsEl);
  if (mod.actions) {
    try { actionsEl.append(...[].concat(mod.actions(params)).filter(Boolean)); }
    catch (e) { console.error("[routeur] actions", e); }
  }

  courant = { def, mod, params };
  bus.emet("route:change", { route: def.chemin, params, titre });
}

export function routeCourante() { return courant; }

export function demarrer() {
  addEventListener("hashchange", rendre);
  if (!location.hash) history.replaceState(null, "", "#/accueil");
  return rendre();
}

/** Rafraîchit la vue courante (après une modification externe). */
export function rafraichir() { return rendre(); }

export { ROUTES };
