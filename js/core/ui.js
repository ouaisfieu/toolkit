/* ============================================================
   UI — notifications, modales, presse-papier, téléchargement.
   ============================================================ */

import { h, $, vide, ic } from "./dom.js";

/* ---------- Notifications ---------- */

export function note(message, type = "") {
  const t = h("div.toast" + (type ? "." + type : ""), message);
  $("#toasts").append(t);
  setTimeout(() => {
    t.style.transition = "opacity 200ms, transform 200ms";
    t.style.opacity = "0";
    t.style.transform = "translateY(6px)";
    setTimeout(() => t.remove(), 220);
  }, type === "erreur" ? 5200 : 2600);
  return t;
}

/* ---------- Modales ---------- */

/**
 * modale({ titre, corps, actions }) → Promise(valeur | null)
 * `actions` : [{ texte, valeur, classe, primaire }]
 * `corps` : un noeud, ou une fonction (fermer) => noeud
 */
export function modale({ titre, corps, actions = [], large = false, surFermeture }) {
  const dlg = $("#modale-dlg");
  const boite = $("#modale-corps");
  boite.className = "modale" + (large ? " grande" : "");
  vide(boite);

  return new Promise(resolve => {
    let resolu = false;
    const fermer = (v = null) => {
      if (resolu) return;
      resolu = true;
      dlg.close();
      surFermeture?.(v);
      resolve(v);
    };

    if (titre) boite.append(h("h2", titre));
    const contenu = typeof corps === "function" ? corps(fermer) : corps;
    if (contenu) boite.append(contenu);

    if (actions.length) {
      boite.append(h("div.modale-pied",
        actions.map(a => h("button.btn" + (a.primaire ? ".primaire" : "") + (a.classe ? "." + a.classe : ""),
          { onclick: () => fermer(a.valeur ?? a.texte) }, a.texte))
      ));
    }

    dlg.addEventListener("close", () => fermer(null), { once: true });
    dlg.showModal();
    const premier = boite.querySelector("input, textarea, select, button.primaire, button");
    premier?.focus();
  });
}

export async function confirmer(question, { detail, danger = true, ok = "Confirmer" } = {}) {
  const r = await modale({
    titre: question,
    corps: detail ? h("p", { style: { color: "var(--encre-2)", fontSize: "var(--t-sm)" } }, detail) : null,
    actions: [
      { texte: "Annuler", valeur: false },
      { texte: ok, valeur: true, primaire: !danger, classe: danger ? "danger" : "" }
    ]
  });
  return r === true;
}

export async function demander(question, { valeur = "", placeholder = "", multi = false, ok = "Valider" } = {}) {
  let champ;
  const r = await modale({
    titre: question,
    corps: () => {
      champ = multi
        ? h("textarea", { value: valeur, placeholder, rows: 5 })
        : h("input", { type: "text", value: valeur, placeholder });
      if (!multi) champ.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); champ.closest(".modale").querySelector(".btn.primaire").click(); }
      });
      return champ;
    },
    actions: [{ texte: "Annuler", valeur: null }, { texte: ok, valeur: "__ok", primaire: true }]
  });
  return r === "__ok" ? champ.value.trim() : null;
}

/* ---------- Sorties ---------- */

export function telecharger(contenu, nom, type = "text/plain;charset=utf-8") {
  const blob = contenu instanceof Blob ? contenu : new Blob([contenu], { type });
  const url = URL.createObjectURL(blob);
  const a = h("a", { href: url, download: nom });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function copier(texte, message = "Copié") {
  try {
    await navigator.clipboard.writeText(texte);
    note(message);
    return true;
  } catch (e) {
    const ta = h("textarea", { value: texte, style: { position: "fixed", opacity: "0" } });
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); note(message); } catch (_) { note("Copie impossible", "erreur"); }
    ta.remove();
    return false;
  }
}

/** Partage natif si disponible, sinon copie. */
export async function partager({ titre, texte, fichiers }) {
  if (fichiers?.length && navigator.canShare?.({ files: fichiers })) {
    try { await navigator.share({ title: titre, files: fichiers }); return true; } catch (e) { if (e.name === "AbortError") return false; }
  }
  if (navigator.share) {
    try { await navigator.share({ title: titre, text: texte }); return true; } catch (e) { if (e.name === "AbortError") return false; }
  }
  return copier(texte, "Copié dans le presse-papier");
}

/* ---------- Petits composants réutilisés ---------- */

export function boutonIcone(nom, titre, onclick, classes = "fantome") {
  const b = h("button.btn." + classes.split(" ").join("."), { title: titre, "aria-label": titre, onclick });
  b.append(ic(nom, 15));
  return b;
}

export function vue(titre, sous) {
  return h("div.fiche-entete", sous && h("div.surtitre", sous), h("h1", titre));
}

export function rien(titre, texte, action) {
  return h("div.vide", h("h3", titre), h("p", texte), action && h("div", { style: { marginTop: "1rem" } }, action));
}
