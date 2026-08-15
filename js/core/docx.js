/* ============================================================
   DOCX — écrire du Word sans bibliothèque.

   Un .docx est une archive zip contenant du XML. Comme Toolkit
   sait déjà écrire des archives (core/zip.js), produire un
   document Word tient en un fichier : plus besoin de passer par
   un convertisseur en ligne pour envoyer une note de position à
   un cabinet qui ne lit que Word.

   Couvre : titres, gras, italique, listes, citations, filets,
   tableaux. Pas d'images — le jour où il en faudra, il faudra
   aussi gérer les relations et les médias.
   ============================================================ */

import { zip } from "./zip.js";

const esc = s => String(s ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/* ---------- Fragments de texte ---------- */

/** Découpe une ligne markdown en segments { texte, gras, italique, code }. */
function segments(ligne) {
  const out = [];
  const re = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|~~[^~]+~~)/g;
  let i = 0, m;
  while ((m = re.exec(ligne))) {
    if (m.index > i) out.push({ texte: ligne.slice(i, m.index) });
    const t = m[0];
    if (t.startsWith("***")) out.push({ texte: t.slice(3, -3), gras: true, italique: true });
    else if (t.startsWith("**")) out.push({ texte: t.slice(2, -2), gras: true });
    else if (t.startsWith("~~")) out.push({ texte: t.slice(2, -2), barre: true });
    else if (t.startsWith("`")) out.push({ texte: t.slice(1, -1), code: true });
    else out.push({ texte: t.slice(1, -1), italique: true });
    i = m.index + t.length;
  }
  if (i < ligne.length) out.push({ texte: ligne.slice(i) });
  return out.length ? out : [{ texte: "" }];
}

/** Retire les marques de lien en gardant le libellé et l'adresse. */
const liens = s => String(s ?? "")
  .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
  .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, "$1 ($2)")
  .replace(/<(https?:[^>]+)>/g, "$1");

function runs(ligne) {
  return segments(liens(ligne)).map(s => {
    const props = [
      s.gras ? "<w:b/>" : "",
      s.italique ? "<w:i/>" : "",
      s.barre ? "<w:strike/>" : "",
      s.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>' : ""
    ].join("");
    return `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(s.texte)}</w:t></w:r>`;
  }).join("");
}

/* ---------- Paragraphes ---------- */

const P = (contenu, style, extra = "") =>
  `<w:p>${style || extra ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${extra}</w:pPr>` : ""}${contenu}</w:p>`;

const filet = () => P("", null,
  '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>');

function tableau(lignes) {
  const bord = '<w:tblBorders>' +
    ["top", "left", "bottom", "right", "insideH", "insideV"]
      .map(c => `<w:${c} w:val="single" w:sz="4" w:color="CCCCCC"/>`).join("") +
    '</w:tblBorders>';
  const corps = lignes.map((cellules, i) =>
    "<w:tr>" + cellules.map(c =>
      `<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr>${P(runs(i === 0 ? "**" + c + "**" : c))}</w:tc>`
    ).join("") + "</w:tr>"
  ).join("");
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>${bord}</w:tblPr>${corps}</w:tbl>` + P("");
}

/** Markdown → corps du document Word. */
export function corpsDepuisMarkdown(source) {
  const lignes = String(source ?? "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;

  while (i < lignes.length) {
    const l = lignes[i];

    if (!l.trim()) { i++; continue; }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push(filet()); i++; continue; }

    const ti = /^(#{1,6})\s+(.*)$/.exec(l);
    if (ti) { out.push(P(runs(ti[2]), "Heading" + Math.min(ti[1].length, 4))); i++; continue; }

    if (/^\s*>/.test(l)) {
      const corps = [];
      while (i < lignes.length && /^\s*>/.test(lignes[i])) corps.push(lignes[i++].replace(/^\s*>\s?/, ""));
      out.push(P(runs(corps.join(" ")), "Citation"));
      continue;
    }

    if (l.includes("|") && i + 1 < lignes.length && /^\s*\|?[\s:-]*\|[\s:|-]*$/.test(lignes[i + 1])) {
      const cel = r => r.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim().replace(/<br>/g, " "));
      const t = [cel(l)];
      i += 2;
      while (i < lignes.length && lignes[i].includes("|") && lignes[i].trim()) t.push(cel(lignes[i++]));
      out.push(tableau(t));
      continue;
    }

    const li = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(l);
    if (li) {
      const niveau = Math.min(2, Math.floor(li[1].replace(/\t/g, "  ").length / 2));
      const puce = /\d/.test(li[2]) ? li[2] + " " : "• ";
      const coche = /^\[([ xX])\]\s+(.*)$/.exec(li[3]);
      const texte = coche ? (coche[1].trim() ? "☒ " : "☐ ") + coche[2] : li[3];
      out.push(P(runs((coche ? "" : puce) + texte), "ListParagraph",
        `<w:ind w:left="${360 + niveau * 360}" w:hanging="240"/>`));
      i++; continue;
    }

    const para = [];
    while (i < lignes.length && lignes[i].trim()
      && !/^(\s*(#{1,6}\s|>|[-*+]\s|\d+[.)]\s))/.test(lignes[i])
      && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(lignes[i])
      && !lignes[i].includes("|")) para.push(lignes[i++]);
    if (para.length) out.push(P(runs(para.join(" "))));
    else { out.push(P(runs(lignes[i]))); i++; }
  }

  return out.join("");
}

/* ---------- Assemblage du fichier ---------- */

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults><w:rPrDefault><w:rPr>
    <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="fr-BE"/>
  </w:rPr></w:rPrDefault>
  <w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/><w:color w:val="1C1A17"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="140"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="2D5F7C"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:pPr><w:keepNext/><w:spacing w:before="260" w:after="120"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading4"><w:name w:val="heading 4"/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="100"/><w:outlineLvl w:val="3"/></w:pPr><w:rPr><w:b/><w:i/><w:sz w:val="23"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Citation"><w:name w:val="Quote"/><w:pPr><w:ind w:left="480"/><w:pBdr><w:left w:val="single" w:sz="12" w:space="8" w:color="CCCCCC"/></w:pBdr></w:pPr><w:rPr><w:i/><w:color w:val="4A453D"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:pPr><w:spacing w:after="80"/></w:pPr></w:style>
</w:styles>`;

const TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

const RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`;

const RELS_DOC = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

/**
 * markdownEnDocx(source, { titre, auteur }) → Blob (.docx)
 */
export function markdownEnDocx(source, { titre = "Document", auteur = "Toolkit", quand = new Date() } = {}) {
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${corpsDepuisMarkdown(source)}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1418" w:right="1247" w:bottom="1418" w:left="1247" w:header="709" w:footer="709"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const iso = quand.toISOString().replace(/\.\d+Z$/, "Z");
  const core = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${esc(titre)}</dc:title>
  <dc:creator>${esc(auteur)}</dc:creator>
  <cp:lastModifiedBy>${esc(auteur)}</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">${iso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${iso}</dcterms:modified>
</cp:coreProperties>`;

  return new Blob([zip([
    { nom: "[Content_Types].xml", contenu: TYPES },
    { nom: "_rels/.rels", contenu: RELS },
    { nom: "docProps/core.xml", contenu: core },
    { nom: "word/_rels/document.xml.rels", contenu: RELS_DOC },
    { nom: "word/styles.xml", contenu: STYLES },
    { nom: "word/document.xml", contenu: doc }
  ], quand)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}
