/* ============================================================
   FICHIER LIÉ — sauvegarde automatique sur le disque.

   Le navigateur garde les données, mais un navigateur, ça se
   vide. Sur Chrome, Edge et Opera, on peut lier un fichier .json
   de son ordinateur : Toolkit y réécrit l'état à chaque
   modification. Sur les autres navigateurs, il reste l'export
   manuel — et un rappel si l'export date.

   API File System Access, avec la permission redemandée à chaque
   session : c'est le navigateur qui décide, pas nous.
   ============================================================ */

import { bus } from "./bus.js";
import { exportJSON } from "./exporter.js";
import { note } from "./ui.js";

const BASE = "toolkit";
const MAGASIN = "etat";
const CLE_POIGNEE = "poignee-fichier";

let poignee = null;
let actif = false;
let enCours = false;
let enAttente = false;

export const disponible = () => typeof window.showSaveFilePicker === "function";

/* ---------- petit accès IndexedDB (les poignées y sont clonables) ---------- */

function db() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(MAGASIN)) r.result.createObjectStore(MAGASIN); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
}
async function lireIdb(cle) {
  const d = await db();
  return new Promise((ok, ko) => {
    const r = d.transaction(MAGASIN, "readonly").objectStore(MAGASIN).get(cle);
    r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  });
}
async function ecrireIdb(cle, v) {
  const d = await db();
  return new Promise((ok, ko) => {
    const t = d.transaction(MAGASIN, "readwrite");
    v === undefined ? t.objectStore(MAGASIN).delete(cle) : t.objectStore(MAGASIN).put(v, cle);
    t.oncomplete = () => ok(); t.onerror = () => ko(t.error);
  });
}

/* ---------- liaison ---------- */

export async function etatLiaison() {
  if (!disponible()) return { possible: false };
  if (!poignee) poignee = await lireIdb(CLE_POIGNEE).catch(() => null);
  if (!poignee) return { possible: true, lie: false };
  const p = await poignee.queryPermission?.({ mode: "readwrite" });
  return { possible: true, lie: true, nom: poignee.name, autorise: p === "granted" };
}

export async function lier() {
  if (!disponible()) { note("Ce navigateur ne permet pas encore d'écrire directement dans un fichier", "erreur"); return false; }
  try {
    poignee = await window.showSaveFilePicker({
      suggestedName: "toolkit.json",
      types: [{ description: "Données Toolkit", accept: { "application/json": [".json"] } }]
    });
    await ecrireIdb(CLE_POIGNEE, poignee);
    actif = true;
    note("Fichier lié : « " + poignee.name + " »");
    bus.emet("fichier:lie", poignee.name);
    return true;
  } catch (e) {
    if (e.name !== "AbortError") { console.error(e); note("Liaison impossible", "erreur"); }
    return false;
  }
}

export async function delier() {
  poignee = null; actif = false;
  await ecrireIdb(CLE_POIGNEE, undefined);
  bus.emet("fichier:lie", null);
}

/** Redemande l'autorisation (obligatoirement depuis un geste de l'utilisateur). */
export async function reprendre() {
  if (!poignee) poignee = await lireIdb(CLE_POIGNEE).catch(() => null);
  if (!poignee) return false;
  let p = await poignee.queryPermission?.({ mode: "readwrite" });
  if (p !== "granted") p = await poignee.requestPermission?.({ mode: "readwrite" });
  actif = p === "granted";
  if (actif) bus.emet("fichier:lie", poignee.name);
  return actif;
}

/* ---------- écriture ---------- */

async function ecrire(etat) {
  if (!actif || !poignee) return;
  if (enCours) { enAttente = true; return; }
  enCours = true;
  try {
    const flux = await poignee.createWritable();
    await flux.write(exportJSON(etat));
    await flux.close();
    bus.emet("fichier:ecrit", poignee.name);
  } catch (e) {
    console.error("[fichier] écriture impossible", e);
    actif = false;
    note("Le fichier lié n'est plus accessible — sauvegarde locale seulement", "erreur");
    bus.emet("fichier:lie", null);
  } finally {
    enCours = false;
    if (enAttente) { enAttente = false; ecrire(etat); }
  }
}

export function installerFichier() {
  bus.sur("etat:persiste", etat => { if (actif) ecrire(etat); });
}

export const estActif = () => actif;

/** Ouvre un fichier .json/.md/.zip et rend l'objet File. */
export async function choisirFichier(accept = ".json,.zip,.md,.txt") {
  if (typeof window.showOpenFilePicker === "function") {
    try {
      const [p] = await window.showOpenFilePicker({
        types: [{ description: "Données et documents", accept: { "application/json": [".json"], "application/zip": [".zip"], "text/markdown": [".md", ".txt"] } }]
      });
      return await p.getFile();
    } catch (e) {
      if (e.name === "AbortError") return null;
    }
  }
  return new Promise(resolve => {
    const i = document.createElement("input");
    i.type = "file"; i.accept = accept;
    i.onchange = () => resolve(i.files[0] || null);
    i.click();
  });
}
