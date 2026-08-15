/* ============================================================
   IMPORT — reprendre l'existant.

   Toolkit lit quatre choses :
     · ses propres exports (.json, .zip)
     · les exports de l'Atelier plaidoyer (v1, v2 et « ultime »)
     · les exports KERN du dépôt 112 (dossiers, entités, contacts,
       notes, journal, missions)
     · un dossier .md rédigé ailleurs, importé comme document

   Rien n'écrase : par défaut, l'import ajoute des campagnes.
   ============================================================ */

import { projetVide, id } from "./store.js";
import { dezip } from "./zip.js";

const propre = s => String(s ?? "").trim();
const listeEnTexte = v => Array.isArray(v)
  ? v.map(x => typeof x === "string" ? x : (x?.texte ?? x?.nom ?? x?.titre ?? JSON.stringify(x))).filter(Boolean).join("\n")
  : propre(v);

/** Point d'entrée : reçoit un File, rend { projets, etat, rapport }. */
export async function importerFichier(fichier) {
  const nom = fichier.name.toLowerCase();

  if (nom.endsWith(".zip")) {
    const entrees = await dezip(fichier);
    const json = entrees.find(e => e.nom.endsWith("toolkit.json") && e.contenu);
    if (json) return analyser(JSON.parse(json.contenu), fichier.name);
    const mds = entrees.filter(e => e.nom.endsWith(".md") && e.contenu);
    if (mds.length) return { docs: mds.map(m => ({ nom: m.nom.split("/").pop(), contenu: m.contenu })), rapport: [`${mds.length} document(s) markdown`] };
    throw new Error("Archive non reconnue");
  }

  const texte = await fichier.text();

  if (nom.endsWith(".md") || nom.endsWith(".txt")) {
    return { docs: [{ nom: fichier.name.replace(/\.(md|txt)$/i, ""), contenu: texte }], rapport: ["1 document markdown"] };
  }

  let brut;
  try { brut = JSON.parse(texte); }
  catch (e) { throw new Error("Ce fichier n'est pas du JSON lisible"); }

  return analyser(brut, fichier.name);
}

/** Reconnaît le format et convertit. */
export function analyser(brut, nomFichier = "") {
  const rapport = [];

  /* --- Toolkit --- */
  if (brut?.format === "toolkit" && brut.etat) {
    rapport.push(`Export Toolkit — ${brut.etat.projets?.length || 0} campagne(s)`);
    return { etat: brut.etat, rapport };
  }
  if (brut?.format === "toolkit-campagne" && brut.projet) {
    rapport.push("Campagne Toolkit");
    return { projets: [brut.projet], rapport };
  }

  /* --- KERN (dépôt 112) --- */
  if (brut?._meta?.source === "KERN" || brut?.kern_dossiers || brut?.kern_network_contacts || brut?.kern_agent_profile) {
    return depuisKern(brut, rapport);
  }

  /* --- Atelier plaidoyer, toutes versions --- */
  if (Array.isArray(brut?.dossiers)) return depuisPlaidoyerV1(brut, rapport);
  if (Array.isArray(brut?.projets)) return depuisPlaidoyerUltime(brut, rapport);
  if (brut?.d && brut?.nom) return depuisPlaidoyerV1({ dossiers: [brut] }, rapport);

  /* --- Un objet inconnu : on le range plutôt que de le perdre --- */
  const p = projetVide(nomFichier.replace(/\.\w+$/, "") || "Import");
  p.docs.push({ id: id("doc"), nom: "données importées", contenu: "```json\n" + JSON.stringify(brut, null, 2).slice(0, 40000) + "\n```", modifie: Date.now() });
  rapport.push("Format non reconnu : le contenu brut a été déposé dans un document.");
  return { projets: [p], rapport };
}

/* ============================================================
   KERN → Toolkit
   Les dossiers deviennent des campagnes ; entités et contacts
   deviennent des acteur·rice·s ; notes et journal deviennent
   le carnet ; missions deviennent des tâches.
   ============================================================ */

function depuisKern(k, rapport) {
  const dossiers = k.kern_dossiers || [];
  const entites = k.kern_entities || [];
  const contacts = k.kern_network_contacts || k.kern_contacts || [];
  const notes = k.kern_knowledge || k.kern_notes || [];
  const journal = k.kern_journal || [];
  const missions = k.kern_missions || [];

  const projets = [];

  /* Une campagne par dossier KERN. */
  for (const d of dossiers) {
    const p = projetVide(propre(d.title) || "Dossier importé");
    p.sujet = propre(d.description);
    p.cree = d.createdAt ? Date.parse(d.createdAt) || Date.now() : Date.now();

    for (const eid of d.linkedEntities || []) {
      const e = entites.find(x => x.id === eid);
      if (e) p.acteurs.push(acteurDepuisEntite(e));
    }
    for (const cid of d.linkedContacts || []) {
      const c = contacts.find(x => x.id === cid);
      if (c) p.acteurs.push(acteurDepuisContact(c));
    }
    for (const t of d.timeline || []) {
      p.journal.push({
        id: id("jrn"), date: Date.parse(t.date || t.createdAt) || Date.now(),
        titre: propre(t.title || t.type || "Événement"), texte: propre(t.description || t.content), type: "note"
      });
    }
    for (const e of d.evidence || []) {
      p.sources.push({
        id: id("src"), titre: propre(e.title || e.name || "Pièce"), url: propre(e.url),
        citation: propre(e.description || e.content), type: "piece", ajoute: Date.now()
      });
    }
    if (d.tags?.length) p.ateliers.suivi = { indicateurs: "Étiquettes reprises de KERN : " + d.tags.join(", ") };
    projets.push(p);
  }

  /* Ce qui n'était rattaché à aucun dossier atterrit dans une campagne d'accueil. */
  const orphelins = projetVide("Reprise KERN");
  const dejaVus = new Set(projets.flatMap(p => p.acteurs.map(a => a.origine)));
  for (const e of entites) if (!dejaVus.has("entite:" + e.id)) orphelins.acteurs.push(acteurDepuisEntite(e));
  for (const c of contacts) if (!dejaVus.has("contact:" + c.id)) orphelins.acteurs.push(acteurDepuisContact(c));
  for (const n of notes) {
    orphelins.journal.push({
      id: id("jrn"), date: Date.parse(n.createdAt) || Date.now(),
      titre: propre(n.title || "Note"), texte: propre(n.content || n.body), type: "note"
    });
  }
  for (const j of journal) {
    orphelins.journal.push({
      id: id("jrn"), date: Date.parse(j.date || j.createdAt) || Date.now(),
      titre: propre(j.title || "Entrée"), texte: propre(j.content || j.text), type: "note"
    });
  }
  for (const m of missions) {
    orphelins.taches.push({
      id: id("tch"), titre: propre(m.title || m.name || "Mission"),
      colonne: m.status === "completed" || m.done ? "fait" : m.status === "active" ? "en-cours" : "a-faire",
      echeance: m.deadline?.slice(0, 10) || "", qui: propre(m.assignee), notes: propre(m.description)
    });
  }

  if (orphelins.acteurs.length || orphelins.journal.length || orphelins.taches.length) projets.push(orphelins);

  rapport.push(`KERN : ${dossiers.length} dossier(s), ${entites.length} entité(s), ${contacts.length} contact(s), ${notes.length + journal.length} note(s), ${missions.length} mission(s)`);
  rapport.push("La progression (XP, niveaux, habilitations) n'a pas été reprise : Toolkit n'en a pas.");
  return { projets, rapport };
}

function acteurDepuisEntite(e) {
  return {
    id: id("act"), origine: "entite:" + e.id,
    nom: propre(e.name) || "Entité", orga: "", type: typeKern(e.type),
    pouvoirs: [], niveau: "", position: "indecis", influence: 3, interet: 2,
    notes: [propre(e.description), (e.tags || []).join(", ")].filter(Boolean).join("\n"),
    contact: {}, engagement: "aucun", x: null, y: null
  };
}

function acteurDepuisContact(c) {
  return {
    id: id("act"), origine: "contact:" + c.id,
    nom: [propre(c.firstName), propre(c.lastName)].filter(Boolean).join(" ") || "Contact",
    orga: propre(c.organization), type: typeKern(c.category),
    pouvoirs: [], niveau: "", position: "indecis",
    influence: Math.max(1, Math.min(5, c.strength || 3)), interet: 3,
    notes: [propre(c.role), propre(c.notes)].filter(Boolean).join("\n"),
    contact: { courriel: propre(c.email), telephone: propre(c.phone), lieu: propre(c.location) },
    engagement: "aucun", x: null, y: null
  };
}

const typeKern = t => ({
  politician: "élu·e", politique: "élu·e", journalist: "média", media: "média",
  ngo: "association", association: "association", company: "entreprise", entreprise: "entreprise",
  institution: "institution", expert: "expert·e", citizen: "citoyen·ne"
}[t] || "autre");

/* ============================================================
   Atelier plaidoyer v1/v2 (structure o1…o22) → Toolkit
   ============================================================ */

function depuisPlaidoyerV1(brut, rapport) {
  const projets = (brut.dossiers || []).map(dos => {
    const d = dos.d || {};
    const p = projetVide(propre(dos.nom) || "Campagne importée");
    p.sujet = propre(dos.cause);
    p.cree = dos.cree || Date.now();

    p.ateliers.domino = { pourquoi: propre(d.o1?.pourquoi), valeurs: propre(d.o1?.valeurs), changement: listeEnTexte(d.o1?.changements), actions: listeEnTexte(d.o1?.actions) };
    p.ateliers.profil = { reponses: d.o2?.reponses || [], equipe: listeEnTexte(d.o2?.equipe) };
    p.ateliers.fleur = {
      cible: "", notes: propre(d.o3?.notes),
      libelles: (d.o3?.petales || []).map(x => x.cat),
      petales: { nous: (d.o3?.petales || []).map(x => x.moi), eux: (d.o3?.petales || []).map(x => x.cible) },
      constat: propre(d.o3?.notes)
    };
    p.ateliers.toc = {
      valeurs: propre(d.o5?.valeurs), hypotheses: propre(d.o5?.hypotheses), vision: propre(d.o5?.vision),
      missions: propre(d.o5?.missions), court: listeEnTexte(d.o5?.court), moyen: listeEnTexte(d.o5?.moyen), long: listeEnTexte(d.o5?.long)
    };
    p.ateliers.swot = { forces: listeEnTexte(d.o6?.forces), faiblesses: listeEnTexte(d.o6?.faiblesses), opportunites: listeEnTexte(d.o6?.opportunites), menaces: listeEnTexte(d.o6?.menaces) };
    p.ateliers.pestel = { P: listeEnTexte(d.o7?.P), E: listeEnTexte(d.o7?.E), S: listeEnTexte(d.o7?.S), T: listeEnTexte(d.o7?.T), V: listeEnTexte(d.o7?.V), L: listeEnTexte(d.o7?.L) };
    p.ateliers.arbre = {
      probleme: propre(d.o8?.probleme), causes: listeEnTexte(d.o8?.causes), consequences: listeEnTexte(d.o8?.consequences),
      objectif: propre(d.o8?.objectif), moyens: listeEnTexte(d.o8?.moyens), resultats: listeEnTexte(d.o8?.finalites)
    };
    p.ateliers.cinq = { probleme: propre(d.o9?.probleme), pourquoi: d.o9?.pourquoi || [] };
    p.ateliers.rapport = { avec: listeEnTexte(d.o10?.avec), sans: listeEnTexte(d.o10?.sans), contre: listeEnTexte(d.o10?.contre), dominant: propre(d.o10?.note) };
    p.ateliers.cibles = { principales: listeEnTexte(d.o12?.cibles), allies: listeEnTexte(d.o12?.allies) };
    p.ateliers.rencontre = {
      avant: coches(d.o14?.avant), pendant: coches(d.o14?.pendant), apres: coches(d.o14?.apres),
      notes: listeEnTexte(d.o14?.comptes)
    };
    p.ateliers.suivi = { indicateurs: listeEnTexte(d.o15?.indicateurs), evaluation: listeEnTexte(d.o15?.evaluation) };
    p.ateliers.fenetres = { lignes: (d.o16?.echeances || []).map(e => ({ date: e.date || "", quoi: propre(e.quoi || e.nom), pourquoi: propre(e.note), pret: "à préparer" })) };
    p.ateliers.axes = { axes: (d.o17?.axes || []).map(a => ({ id: id("axe"), nom: propre(a.nom), notes: a.notes || {} })), poids: d.o17?.poids || {} };
    p.ateliers.strategie = { choisies: (d.o18?.retenues || []).map(propre), enchainement: propre(d.o18?.theorie), repli: propre(d.o18?.repli) };
    p.ateliers.ciblage = { fiches: (d.o19?.fiches || []).map(f => ({ id: id("cib"), nom: propre(f.nom), action: propre(f.action), acces: propre(f.acces), detonateur: propre(f.detonateur), langage: propre(f.langage), comptes: propre(f.comptes), notes: propre(f.notes) })) };
    p.ateliers.medias = { medias: listeEnTexte(d.o21?.medias), prioritaire1: d.o21?.messages2?.[0] || "", prioritaire2: d.o21?.messages2?.[1] || "", nouveau: propre(d.o21?.pitch) };
    p.ateliers.mobilisation = {
      actions: listeEnTexte(d.o22?.actions), titre: propre(d.o22?.petition?.titre),
      texte: [d.o22?.petition?.probleme, d.o22?.petition?.solution].filter(Boolean).join("\n\n")
    };

    for (const a of d.o4?.acteurs || []) {
      p.acteurs.push({
        id: id("act"), nom: propre(a.nom) || "Acteur·rice", orga: propre(a.orga), type: propre(a.type) || "autre",
        pouvoirs: a.pouvoirs || [], niveau: propre(a.niveau), position: a.position || "indecis",
        influence: nombre(a.influence, 3), interet: nombre(a.interet, 3),
        notes: propre(a.notes), contact: {}, engagement: a.engagement || "aucun", x: null, y: null
      });
    }
    for (const o of d.o11?.objectifs || []) {
      p.objectifs.push({
        id: id("obj"), temps: propre(o.temps), decision: propre(o.decision), action: propre(o.action),
        moyen: propre(o.moyen), indicateurs: (o.indicateurs || []).map(t => ({ texte: propre(t.texte || t), fait: !!t.fait }))
      });
    }
    for (const m of d.o13?.messages || []) {
      if (!p.ateliers.message) p.ateliers.message = {
        accroche: propre(m.accroche), probleme: propre(m.probleme),
        importance: propre(m.important || m.importance), cible: propre(m.cible), demande: propre(m.action)
      };
    }
    for (const j of d.o15?.journal || []) {
      p.journal.push({ id: id("jrn"), date: j.date || Date.now(), titre: propre(j.titre) || "Entrée", texte: propre(j.texte || j.note), type: "note" });
    }
    return p;
  });

  rapport.push(`Atelier plaidoyer : ${projets.length} dossier(s) repris`);
  return { projets, rapport };
}

/* ============================================================
   Atelier plaidoyer « ultime » (v3) → Toolkit
   ============================================================ */

function depuisPlaidoyerUltime(brut, rapport) {
  const projets = (brut.projets || []).map(pr => {
    const p = projetVide(propre(pr.nom) || "Campagne importée");
    p.sujet = propre(pr.desc);
    p.cree = pr.cree || Date.now();

    p.ateliers.domino = { pourquoi: propre(pr.domino?.vision), valeurs: propre(pr.domino?.ressources), changement: propre(pr.domino?.obstacles) };
    p.ateliers.profil = { equipe: [pr.profil?.competences, pr.profil?.motivations, pr.profil?.limites, pr.profil?.temps].filter(Boolean).join("\n") };
    p.ateliers.fleur = { constat: [pr.fleur?.identites, pr.fleur?.privileges, pr.fleur?.oppressions].filter(Boolean).join("\n") };
    p.ateliers.toc = {
      vision: propre(pr.tdc?.visee), valeurs: propre(pr.tdc?.actuelle), hypotheses: propre(pr.tdc?.hypotheses),
      missions: propre(pr.tdc?.chemin), ordre1: propre(pr.tdc?.ii), ordre2: propre(pr.tdc?.ie), ordre3: propre(pr.tdc?.ce)
    };
    p.ateliers.swot = { ...pr.swot };
    p.ateliers.pestel = {
      P: propre(pr.pestel?.politique), E: propre(pr.pestel?.economique), S: propre(pr.pestel?.socioculturel),
      T: propre(pr.pestel?.technologique), V: propre(pr.pestel?.environnemental), L: propre(pr.pestel?.legal)
    };
    p.ateliers.arbre = {
      causes: propre(pr.arbre?.causes), probleme: propre(pr.arbre?.probleme), consequences: propre(pr.arbre?.consequences),
      moyens: propre(pr.arbre?.moyens), objectif: propre(pr.arbre?.objectif), resultats: propre(pr.arbre?.resultats)
    };
    p.ateliers.cinq = { probleme: propre(pr.arbre?.probleme), pourquoi: pr.pourquoi || [] };
    p.ateliers.rapport = { ...pr.pouvoir };
    p.ateliers.cibles = { principales: propre(pr.cibles?.principales), secondaires: propre(pr.cibles?.secondaires), allies: propre(pr.cibles?.allies) };
    p.ateliers.message = {
      accroche: propre(pr.message?.accroche), probleme: propre(pr.message?.probleme),
      importance: propre(pr.message?.important), cible: propre(pr.message?.cible), demande: propre(pr.message?.action)
    };
    if (Array.isArray(pr.checklist)) {
      p.ateliers.rencontre = { avant: {}, pendant: {}, apres: {}, notes: "Cases cochées reprises de la version précédente : " + pr.checklist.filter(Boolean).length };
    }

    for (const a of pr.acteurs || []) {
      p.acteurs.push({
        id: id("act"), nom: propre(a.nom) || "Acteur·rice", orga: "", type: propre(a.type) || "autre",
        pouvoirs: [], niveau: "", position: a.pos > 0 ? "allie" : a.pos < 0 ? "adversaire" : "indecis",
        influence: Math.max(1, Math.min(5, (a.inf ?? 1) * 2 + 1)), interet: 3,
        notes: propre(a.notes), contact: {}, engagement: "aucun", x: null, y: null
      });
    }
    for (const s of pr.smarts || []) {
      p.objectifs.push({ id: id("obj"), temps: propre(s.temps), decision: propre(s.decision), action: propre(s.action), moyen: propre(s.moyen), indicateurs: [] });
      p.taches.push({ id: id("tch"), titre: propre(s.decision) || "Objectif", colonne: s.statut === "done" ? "fait" : s.statut === "doing" ? "en-cours" : "a-faire", echeance: "", qui: "", notes: "" });
    }
    for (const j of pr.journal || []) {
      p.journal.push({ id: id("jrn"), date: j.date || Date.now(), titre: propre(j.titre) || "Entrée", texte: propre(j.texte), type: "note" });
    }
    return p;
  });

  const cartes = (brut.cartesPerso || []).map(c => ({ id: id("crt"), q: propre(c.q), r: propre(c.r), paquet: "perso" }));
  rapport.push(`Atelier plaidoyer (version « ultime ») : ${projets.length} projet(s)${cartes.length ? `, ${cartes.length} carte(s) personnelle(s)` : ""}`);
  return { projets, cartes, rapport };
}

/* ---------- utilitaires ---------- */

const coches = v => Array.isArray(v) ? Object.fromEntries(v.filter(Boolean).map(x => [String(x), true])) : (v || {});
const nombre = (v, def) => (typeof v === "number" && isFinite(v)) ? v : def;
