/* ============================================================
   CALENDRIER — les échéances de la campagne au format .ics.

   Un vote en commission, une remise de pétition, une rencontre :
   ces dates ne servent que si elles sont dans l'agenda de tout
   le collectif, pas seulement dans l'application.

   RFC 5545, en journée entière, sans fuseau : nos échéances sont
   des jours, pas des heures.
   ============================================================ */

import { aujourdhui } from "./avancement.js";

const plie = ligne => {
  /* Le format impose des lignes de 75 octets maximum. */
  const octets = new TextEncoder().encode(ligne);
  if (octets.length <= 75) return ligne;
  const morceaux = [];
  let courant = "";
  for (const c of ligne) {
    if (new TextEncoder().encode(courant + c).length > (morceaux.length ? 74 : 75)) {
      morceaux.push(courant);
      courant = c;
    } else courant += c;
  }
  morceaux.push(courant);
  return morceaux.join("\r\n ");
};

const echappe = s => String(s ?? "")
  .replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

const jourIcs = d => String(d).replace(/-/g, "");
const horodatage = t => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
const lendemain = d => {
  const x = new Date(d + "T12:00:00");
  x.setDate(x.getDate() + 1);
  return x.toISOString().slice(0, 10).replace(/-/g, "");
};

/** Rassemble ce qui est daté dans la campagne. */
export function evenements(p) {
  const e = [];

  for (const t of p.taches || []) {
    if (!t.echeance) continue;
    e.push({
      uid: t.id, date: t.echeance,
      titre: (t.colonne === "fait" ? "✓ " : "") + (t.titre || "Tâche"),
      detail: [t.qui ? "Qui : " + t.qui : "", t.notes].filter(Boolean).join("\n"),
      categorie: "Plan d'action", fait: t.colonne === "fait"
    });
  }

  for (const o of p.objectifs || []) {
    if (!o.echeance) continue;
    e.push({
      uid: o.id, date: o.echeance,
      titre: "Objectif : " + (o.decision || "sans intitulé"),
      detail: [o.action && "En faisant " + o.action, o.moyen && "Grâce à " + o.moyen].filter(Boolean).join("\n"),
      categorie: "Objectif"
    });
  }

  for (const l of p.ateliers?.fenetres?.lignes || []) {
    if (!l.date || !l.quoi) continue;
    e.push({
      uid: "fen-" + l.date + "-" + l.quoi.slice(0, 12), date: l.date,
      titre: "Fenêtre : " + l.quoi,
      detail: [l.pourquoi, l.pret && "État : " + l.pret].filter(Boolean).join("\n"),
      categorie: "Fenêtre d'opportunité"
    });
  }

  return e.sort((a, b) => a.date.localeCompare(b.date));
}

/** Produit le fichier .ics d'une campagne. */
export function ics(p, { rappel = true } = {}) {
  const maintenant = horodatage(Date.now());
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Toolkit//Plaidoyer citoyen//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    plie("X-WR-CALNAME:" + echappe(p.nom))
  ];

  for (const e of evenements(p)) {
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}@toolkit.local`,
      `DTSTAMP:${maintenant}`,
      `DTSTART;VALUE=DATE:${jourIcs(e.date)}`,
      `DTEND;VALUE=DATE:${lendemain(e.date)}`,
      plie("SUMMARY:" + echappe(e.titre)),
      e.detail ? plie("DESCRIPTION:" + echappe(e.detail)) : null,
      plie("CATEGORIES:" + echappe(e.categorie)),
      `STATUS:${e.fait ? "COMPLETED" : "CONFIRMED"}`,
      "TRANSP:TRANSPARENT"
    );
    if (rappel && !e.fait && e.date >= aujourdhui()) {
      lignes.push(
        "BEGIN:VALARM", "ACTION:DISPLAY",
        plie("DESCRIPTION:" + echappe(e.titre)),
        "TRIGGER:-P2D", "END:VALARM"
      );
    }
    lignes.push("END:VEVENT");
  }

  lignes.push("END:VCALENDAR");
  return lignes.filter(Boolean).join("\r\n") + "\r\n";
}

/* ---------- Tableurs ---------- */

const cel = v => {
  const s = String(v ?? "");
  return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/** CSV avec point-virgule : ce qu'attend un tableur configuré en français. */
export function csv(entetes, lignes) {
  return "\uFEFF" + [entetes, ...lignes].map(l => l.map(cel).join(";")).join("\r\n") + "\r\n";
}

export function acteursEnCsv(p) {
  const pos = { allie: "allié·e", indecis: "indécis·e", adversaire: "adversaire" };
  return csv(
    ["Nom", "Organisation", "Type", "Niveau", "Position", "Influence", "Intérêt", "Engagement", "Courriel", "Téléphone", "Lieu", "Types de pouvoir", "Notes"],
    (p.acteurs || []).map(a => [
      a.nom, a.orga, a.type, a.niveau, pos[a.position] || "", a.influence ?? "", a.interet ?? "",
      a.engagement || "", a.contact?.courriel || "", a.contact?.telephone || "", a.contact?.lieu || "",
      (a.pouvoirs || []).join(" · "), (a.notes || "").replace(/\n/g, " ")
    ])
  );
}

export function sourcesEnCsv(p) {
  return csv(
    ["Titre", "Auteur", "Année", "Type", "Adresse", "Ce qu'on en retient", "Étiquettes"],
    (p.sources || []).map(s => [s.titre, s.auteur, s.annee, s.type, s.url, (s.citation || "").replace(/\n/g, " "), (s.tags || []).join(" · ")])
  );
}

export function tachesEnCsv(p) {
  const col = { "a-faire": "à faire", "en-cours": "en cours", fait: "fait" };
  return csv(
    ["Tâche", "Colonne", "Échéance", "Qui", "Objectif", "Notes"],
    (p.taches || []).map(t => [
      t.titre, col[t.colonne] || t.colonne, t.echeance, t.qui,
      (p.objectifs || []).find(o => o.id === t.objectif)?.decision || "",
      (t.notes || "").replace(/\n/g, " ")
    ])
  );
}
