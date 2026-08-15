/* ============================================================
   REVUE — l'audit de cohérence d'une campagne.

   Le tableau de bord dit ce qui n'est pas encore rempli. La revue
   dit autre chose : ce qui est rempli mais ne tient pas debout.
   Un objectif sans indicateur, un message sans demande d'action,
   une cible sans chemin d'accès, trois axes de front quand le
   manuel en recommande un.

   Chaque constat porte une raison tirée de la méthode, pas une
   règle inventée. Rien n'est bloquant : c'est une relecture, pas
   un contrôle qualité.
   ============================================================ */

import { CRITERES } from "../data/referentiels.js";
import { aujourdhui } from "./avancement.js";

const GRAVITES = { serieux: 0, important: 1, confort: 2 };
export const NOMS_GRAVITE = {
  serieux: "À traiter",
  important: "À regarder",
  confort: "Pour aller plus loin"
};

const vide = v => !String(v ?? "").trim();
const compte = v => String(v ?? "").split("\n").filter(l => l.trim()).length;

/**
 * Passe la campagne au crible. Rend une liste de constats :
 * { cle, gravite, titre, detail, pourquoi, vers, action }
 */
export function revue(p) {
  const c = [];
  const ajoute = x => c.push(x);

  const m = p.ateliers?.message || {};
  const arbre = p.ateliers?.arbre || {};
  const toc = p.ateliers?.toc || {};
  const axes = p.ateliers?.axes || {};
  const fenetres = p.ateliers?.fenetres?.lignes || [];
  const ciblage = p.ateliers?.ciblage?.fiches || [];
  const rencontre = p.ateliers?.rencontre || {};
  const auj = aujourdhui();

  /* ---------- Le message ---------- */

  if (!vide(m.accroche) || !vide(m.probleme)) {
    if (vide(m.demande)) ajoute({
      cle: "message-sans-demande", gravite: "serieux",
      titre: "Le message ne demande rien",
      detail: "L'accroche et le problème sont écrits, mais aucune action n'est demandée.",
      pourquoi: "Sans demande d'action, on fait de la sensibilisation, pas du plaidoyer.",
      vers: "#/atelier/message"
    });
    if (vide(m.cible) || /grand public|tout le monde|les gens|citoyens?$/i.test(m.cible.trim())) ajoute({
      cle: "message-sans-cible", gravite: "important",
      titre: "Le message ne vise personne de précis",
      detail: m.cible ? `« ${m.cible} » — c'est trop large pour être une cible.` : "Aucun destinataire n'est indiqué.",
      pourquoi: "« Le grand public » ne veut rien dire : précisez toujours de qui vous parlez.",
      vers: "#/atelier/message"
    });
    if (vide(m.importance)) ajoute({
      cle: "message-sans-maintenant", gravite: "important",
      titre: "Le message ne dit pas pourquoi maintenant",
      detail: "Le bloc « pourquoi c'est important » est vide.",
      pourquoi: "En rencontre, c'est ce bloc-là qui fait mouche, plus que l'accroche.",
      vers: "#/atelier/message"
    });
  }

  if (/\d/.test([m.accroche, m.probleme].join(" ")) && !p.sources.length) ajoute({
    cle: "chiffre-sans-source", gravite: "serieux",
    titre: "Un chiffre circule sans source",
    detail: "Le message contient des chiffres, et aucune source n'est enregistrée.",
    pourquoi: "Un chiffre sans provenance ne tient pas trente secondes face à un cabinet.",
    vers: "#/sources"
  });

  /* ---------- Les objectifs ---------- */

  for (const o of p.objectifs) {
    const nom = o.decision || "Objectif sans intitulé";
    if (!(o.indicateurs || []).length) ajoute({
      cle: "objectif-sans-indicateur:" + o.id, gravite: "important",
      titre: "Objectif sans indicateur",
      detail: `« ${court(nom)} » n'a aucune étape mesurable.`,
      pourquoi: "Sans indicateur, on ne saura pas si c'est gagné — et on ne tiendra pas dans la durée.",
      vers: "#/objectifs"
    });
    if (vide(o.echeance) && vide(o.temps)) ajoute({
      cle: "objectif-sans-echeance:" + o.id, gravite: "important",
      titre: "Objectif sans échéance",
      detail: `« ${court(nom)} » n'est pas daté.`,
      pourquoi: "Le T de SMART : sans échéance, l'objectif perd son caractère concret.",
      vers: "#/objectifs"
    });
    if (o.echeance && o.echeance < auj && (o.indicateurs || []).some(i => !i.fait)) ajoute({
      cle: "objectif-depasse:" + o.id, gravite: "serieux",
      titre: "Échéance dépassée",
      detail: `« ${court(nom)} » était daté du ${o.echeance} et n'est pas atteint.`,
      pourquoi: "Les calendriers dépendent de l'agenda politique : mieux vaut redater que laisser filer.",
      vers: "#/objectifs"
    });
  }

  if (p.objectifs.length && !p.taches.length) ajoute({
    cle: "objectifs-sans-taches", gravite: "important",
    titre: "Des objectifs, aucune tâche",
    detail: "Rien n'a été découpé en actions concrètes.",
    pourquoi: "Les objectifs disent où l'on va ; le plan d'action est ce qui fait avancer cette semaine.",
    vers: "#/objectifs", action: "Découper en tâches"
  });

  const retard = p.taches.filter(t => t.colonne !== "fait" && t.echeance && t.echeance < auj);
  if (retard.length) ajoute({
    cle: "taches-retard", gravite: "serieux",
    titre: `${retard.length} tâche(s) en retard`,
    detail: retard.slice(0, 4).map(t => t.titre).join(", ") + (retard.length > 4 ? "…" : ""),
    pourquoi: "Une tâche périmée dans la colonne « à faire » démobilise plus qu'elle n'aide.",
    vers: "#/taches"
  });

  const sansQui = p.taches.filter(t => t.colonne !== "fait" && vide(t.qui));
  if (sansQui.length >= 3) ajoute({
    cle: "taches-sans-qui", gravite: "confort",
    titre: `${sansQui.length} tâches sans personne désignée`,
    detail: "Ce que tout le monde doit faire n'est fait par personne.",
    pourquoi: "Le profil « planificateur·trice » de l'outil 2 existe précisément pour tenir cette colonne.",
    vers: "#/taches"
  });

  /* ---------- La cartographie ---------- */

  const indecis = p.acteurs.filter(a => a.position === "indecis");
  const adversaires = p.acteurs.filter(a => a.position === "adversaire");
  const allies = p.acteurs.filter(a => a.position === "allie");

  if (p.acteurs.length && !p.liens.length) ajoute({
    cle: "reseau-vide", gravite: "important",
    titre: "Aucune relation entre les acteur·rice·s",
    detail: `${p.acteurs.length} personnes recensées, aucun lien noté.`,
    pourquoi: "Sans liens, impossible de savoir par qui passer pour atteindre une cible.",
    vers: "#/reseau"
  });

  const cibleFortes = p.acteurs.filter(a => (a.influence ?? 0) >= 4 && a.position !== "allie");
  const sansFiche = cibleFortes.filter(a => !ciblage.some(f => (f.nom || "").toLowerCase().includes((a.nom || "§").toLowerCase())));
  if (sansFiche.length) ajoute({
    cle: "cible-sans-fiche", gravite: "important",
    titre: `${sansFiche.length} cible(s) influente(s) sans fiche`,
    detail: sansFiche.slice(0, 4).map(a => a.nom).join(", ") + (sansFiche.length > 4 ? "…" : ""),
    pourquoi: "Connaître les objectifs d'une cible et ses codes de communication, c'est la capacité d'influence (outil 19).",
    vers: "#/atelier/ciblage"
  });

  if (indecis.length && p.acteurs.length >= 3 && vide(p.ateliers?.cibles?.principales)) ajoute({
    cle: "indecis-non-travailles", gravite: "important",
    titre: `${indecis.length} indécis·e(s) sans stratégie`,
    detail: indecis.slice(0, 4).map(a => a.nom).join(", ") + (indecis.length > 4 ? "…" : ""),
    pourquoi: "Les indécis·es sont les cibles les plus intéressantes : c'est sur elles qu'on a prise.",
    vers: "#/atelier/cibles"
  });

  if (adversaires.length && vide(p.ateliers?.cibles?.gagne)) ajoute({
    cle: "adversaires-sans-argumentaire", gravite: "confort",
    titre: "Des adversaires, pas d'argumentaire",
    detail: `${adversaires.length} acteur·rice·s opposé·e·s, et rien sur ce qu'iels gagnent ou perdent.`,
    pourquoi: "Anticiper ce que la cible gagne ou perd à se rallier, c'est la matière de l'argumentaire.",
    vers: "#/atelier/cibles"
  });

  if (allies.length >= 3 && vide(p.ateliers?.reseau?.contacts)) ajoute({
    cle: "alliance-sans-contact", gravite: "confort",
    titre: "L'alliance n'a pas de point de contact",
    detail: `${allies.length} allié·e·s, sans référent·e identifié·e par organisation.`,
    pourquoi: "C'est là que la plupart des coalitions s'essoufflent : faute de temps et d'interlocuteur clair.",
    vers: "#/atelier/reseau"
  });

  /* ---------- L'analyse ---------- */

  if (!vide(arbre.probleme) && vide(arbre.causes)) ajoute({
    cle: "arbre-sans-causes", gravite: "serieux",
    titre: "Un problème sans causes",
    detail: "Le tronc est écrit, les racines sont vides.",
    pourquoi: "Le succès du plaidoyer dépend de la manière dont le problème est posé : on s'attaque aux causes, pas aux symptômes.",
    vers: "#/atelier/arbre"
  });

  if (compte(arbre.causes) >= 2 && !(axes.axes || []).length) ajoute({
    cle: "causes-sans-axes", gravite: "important",
    titre: "Des causes identifiées, aucun axe formulé",
    detail: `${compte(arbre.causes)} causes dans l'arbre, zéro axe stratégique en face.`,
    pourquoi: "Chaque cause devient un axe possible : c'est le matériau de la priorisation (outil 17).",
    vers: "#/atelier/axes"
  });

  const axesNotes = (axes.axes || []).filter(a => Object.values(a.notes || {}).some(v => v > 0));
  if (axesNotes.length > 3) ajoute({
    cle: "trop-axes", gravite: "important",
    titre: `${axesNotes.length} axes menés de front`,
    detail: "Le manuel en recommande deux ou trois au maximum, un seul si les ressources sont limitées.",
    pourquoi: "Un axe stratégique égale un plaidoyer : une organisation ne peut en mener plusieurs de front.",
    vers: "#/atelier/axes"
  });

  if ((axes.axes || []).length && !axesNotes.length) ajoute({
    cle: "axes-non-notes", gravite: "confort",
    titre: "Des axes listés, aucun noté",
    detail: `Les ${axes.axes.length} axes n'ont été évalués sur aucun des ${CRITERES.length} critères.`,
    pourquoi: "Sans notation, le choix se fait à l'habitude ou au plus fort en réunion.",
    vers: "#/atelier/axes"
  });

  if (!vide(toc.vision) && vide(toc.ordre2) && vide(toc.ordre3)) ajoute({
    cle: "toc-premier-ordre", gravite: "confort",
    titre: "Le changement visé reste au premier ordre",
    detail: "La vision est posée, mais rien sur les modèles de pensée ni les structures.",
    pourquoi: "Un plaidoyer qui ne touche que les événements et les façons de faire produit des victoires réversibles.",
    vers: "#/atelier/toc"
  });

  /* ---------- Le calendrier ---------- */

  if (!fenetres.length && (p.objectifs.length || !vide(m.demande))) ajoute({
    cle: "sans-fenetre", gravite: "important",
    titre: "Aucune échéance politique repérée",
    detail: "Ni vote, ni élection, ni budget, ni rapport attendu.",
    pourquoi: "Un message excellent envoyé trois semaines après le vote ne vaut rien.",
    vers: "#/atelier/fenetres"
  });

  const ratees = fenetres.filter(f => f.date && f.date < auj && f.pret !== "prêt·e");
  if (ratees.length) ajoute({
    cle: "fenetre-ratee", gravite: "important",
    titre: `${ratees.length} fenêtre(s) passée(s) sans être prête(s)`,
    detail: ratees.slice(0, 3).map(f => `${f.quoi} (${f.date})`).join(", "),
    pourquoi: "Les fenêtres se referment. Autant en tirer la leçon pour la suivante.",
    vers: "#/atelier/fenetres"
  });

  /* ---------- Les rencontres ---------- */

  const rencontres = p.journal.filter(j => j.type === "rencontre");
  const sansCompteRendu = rencontres.filter(j => vide(j.texte));
  if (sansCompteRendu.length) ajoute({
    cle: "rencontre-sans-cr", gravite: "serieux",
    titre: `${sansCompteRendu.length} rencontre(s) sans compte rendu`,
    detail: sansCompteRendu.slice(0, 3).map(j => j.titre || "sans titre").join(", "),
    pourquoi: "À rédiger dans les 48 heures : après, on invente. Et sans trace, l'évaluation se fait de mémoire.",
    vers: "#/journal"
  });

  const prets = Object.values(rencontre.avant || {}).filter(Boolean).length;
  if (rencontres.length && prets < 4) ajoute({
    cle: "rencontre-mal-preparee", gravite: "confort",
    titre: "La check-list de rencontre est peu remplie",
    detail: `${prets} point(s) validé(s) sur la préparation.`,
    pourquoi: "La préparation en groupe augmente nettement les chances d'être entendu·e.",
    vers: "#/atelier/rencontre"
  });

  /* ---------- Le suivi ---------- */

  if (p.acteurs.length >= 3 && p.acteurs.every(a => !a.engagement || a.engagement === "aucun") && rencontres.length) ajoute({
    cle: "engagement-non-suivi", gravite: "confort",
    titre: "L'engagement des cibles n'est pas suivi",
    detail: "Des rencontres ont eu lieu, aucune cible n'a bougé de « pas touchée ».",
    pourquoi: "Trois niveaux à distinguer : conscientisation, volonté, action (outil 15).",
    vers: "#/atelier/suivi"
  });

  if (!(p.histoire || []).length && p.acteurs.length >= 3 && p.journal.length >= 3) ajoute({
    cle: "sans-historique", gravite: "confort",
    titre: "Aucune évolution enregistrée",
    detail: "Les positions n'ont jamais été modifiées depuis leur saisie.",
    pourquoi: "L'évolution des acteur·rice·s est ce qui démontre la contribution du plaidoyer au résultat.",
    vers: "#/frise"
  });

  return c.sort((a, b) => GRAVITES[a.gravite] - GRAVITES[b.gravite]);
}

const court = s => String(s).length > 60 ? String(s).slice(0, 60) + "…" : String(s);
