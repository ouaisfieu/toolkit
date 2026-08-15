/* ============================================================
   MARKDOWN — rendu maison, sans dépendance ni CDN.

   Choix : le HTML brut de l'utilisateur n'est PAS interprété.
   Tout est échappé avant d'être remis en forme. Une application
   qui tourne hors ligne sur les notes d'un collectif n'a aucune
   raison d'exécuter du HTML arbitraire.

   Couvre : titres, gras, italique, barré, code, liens, images,
   listes (imbriquées, à cocher), citations, blocs de code,
   tableaux, filets, notes de bas de page simples.
   ============================================================ */

/* Marqueur privé (zone à usage privé d'Unicode) : sert à mettre le code
   littéral de côté pendant qu'on traite le reste de la ligne. */
const SENTINELLE = "\uE000";

const echappe = s => String(s).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const sur = url => {
  const u = String(url).trim();
  return /^(https?:|mailto:|tel:|#|\.|\/)/i.test(u) ? u : "#";
};

/* ---------- niveau ligne ---------- */

function enligne(t) {
  let s = echappe(t);

  // code littéral d'abord : son contenu est mis de côté
  const gardes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    gardes.push("<code>" + c + "</code>");
    return SENTINELLE + (gardes.length - 1) + SENTINELLE;
  });

  // images puis liens
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, alt, url, t2) => `<img src="${sur(url)}" alt="${alt}"${t2 ? ` title="${t2}"` : ""} loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, txt, url, t2) => {
      const u = sur(url);
      const ext = /^https?:/i.test(u);
      return `<a href="${u}"${t2 ? ` title="${t2}"` : ""}${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>${txt}</a>`;
    });
  // adresses nues
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,
    (_, av, u) => `${av}<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, "<strong><em>$1</em></strong>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^\w*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  s = s.replace(/(^|[^\w_])_([^_\n]+)_/g, "$1<em>$2</em>");
  s = s.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  s = s.replace(/==([^=]+)==/g, "<mark>$1</mark>");

  s = s.replace(new RegExp(SENTINELLE + "(\\d+)" + SENTINELLE, "g"), (_, i) => gardes[+i]);
  return s;
}

/* ---------- niveau bloc ---------- */

export function md(source) {
  const lignes = String(source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;

  const listeParImbrication = [];

  const fermerListes = (jusqua = 0) => {
    while (listeParImbrication.length > jusqua) out.push(listeParImbrication.pop().type === "ol" ? "</ol>" : "</ul>");
  };

  while (i < lignes.length) {
    const l = lignes[i];

    // bloc de code
    const cl = /^\s*(```|~~~)(.*)$/.exec(l);
    if (cl) {
      fermerListes();
      const marque = cl[1];
      const langue = cl[2].trim();
      const corps = [];
      i++;
      while (i < lignes.length && !lignes[i].trimStart().startsWith(marque)) corps.push(lignes[i++]);
      i++;
      out.push(`<pre><code${langue ? ` class="lang-${echappe(langue)}"` : ""}>${echappe(corps.join("\n"))}</code></pre>`);
      continue;
    }

    // ligne vide
    if (!l.trim()) { fermerListes(); i++; continue; }

    // titre
    const ti = /^(#{1,6})\s+(.*)$/.exec(l);
    if (ti) {
      fermerListes();
      const n = ti[1].length;
      const txt = ti[2].replace(/\s+#+\s*$/, "");
      const ancre = txt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
      out.push(`<h${n} id="${ancre}">${enligne(txt)}</h${n}>`);
      i++; continue;
    }

    // filet
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { fermerListes(); out.push("<hr>"); i++; continue; }

    // citation
    if (/^\s*>/.test(l)) {
      fermerListes();
      const corps = [];
      while (i < lignes.length && /^\s*>/.test(lignes[i])) corps.push(lignes[i++].replace(/^\s*>\s?/, ""));
      out.push("<blockquote>" + md(corps.join("\n")) + "</blockquote>");
      continue;
    }

    // tableau
    if (/\|/.test(l) && i + 1 < lignes.length && /^\s*\|?[\s:-]*\|[\s:|-]*$/.test(lignes[i + 1])) {
      fermerListes();
      const cellules = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());
      const entete = cellules(l);
      const align = cellules(lignes[i + 1]).map(c =>
        c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : "");
      i += 2;
      const corps = [];
      while (i < lignes.length && lignes[i].includes("|") && lignes[i].trim()) corps.push(cellules(lignes[i++]));
      const st = j => align[j] ? ` style="text-align:${align[j]}"` : "";
      out.push("<table><thead><tr>" + entete.map((c, j) => `<th${st(j)}>${enligne(c)}</th>`).join("") +
        "</tr></thead><tbody>" +
        corps.map(r => "<tr>" + r.map((c, j) => `<td${st(j)}>${enligne(c)}</td>`).join("") + "</tr>").join("") +
        "</tbody></table>");
      continue;
    }

    // listes
    const li = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(l);
    if (li) {
      const profondeur = Math.floor(li[1].replace(/\t/g, "  ").length / 2);
      const type = /\d/.test(li[2]) ? "ol" : "ul";
      while (listeParImbrication.length > profondeur + 1) fermerListes(listeParImbrication.length - 1);
      if (listeParImbrication.length === profondeur + 1 && listeParImbrication[profondeur].type !== type) {
        fermerListes(profondeur);
      }
      if (listeParImbrication.length < profondeur + 1) {
        listeParImbrication.push({ type });
        out.push(type === "ol" ? "<ol>" : "<ul>");
      }
      let txt = li[3];
      const coche = /^\[([ xX])\]\s+(.*)$/.exec(txt);
      if (coche) {
        out.push(`<li class="coche"><input type="checkbox" disabled${coche[1].toLowerCase() === "x" ? " checked" : ""}> ${enligne(coche[2])}</li>`);
      } else {
        out.push(`<li>${enligne(txt)}</li>`);
      }
      i++; continue;
    }

    // paragraphe
    fermerListes();
    const para = [];
    while (i < lignes.length && lignes[i].trim() && !/^(\s*(#{1,6}\s|>|```|~~~|[-*+]\s|\d+[.)]\s))/.test(lignes[i])
           && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(lignes[i])) {
      para.push(lignes[i++]);
    }
    out.push("<p>" + enligne(para.join("\n")).replace(/ {2,}\n/g, "<br>\n") + "</p>");
  }

  fermerListes();
  return out.join("\n");
}

/** Rend le markdown dans un élément existant. */
export function rendreMd(el, source) {
  el.innerHTML = md(source);
  el.classList.add("md");
  return el;
}

/** Texte brut (pour la recherche et les résumés). */
export function texteSeul(source) {
  return String(source ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
