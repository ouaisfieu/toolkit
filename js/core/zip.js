/* ============================================================
   ZIP — écriture d'archives, sans bibliothèque.

   Méthode « stored » (aucune compression) : le code tient en
   cent lignes, l'archive s'ouvre partout, et nos fichiers sont
   du texte de quelques dizaines de kilo-octets.
   ============================================================ */

const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(octets) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < octets.length; i++) c = TABLE[(c ^ octets[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function dateDos(d = new Date()) {
  return {
    heure: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() / 2),
    date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  };
}

/**
 * zip([{ nom, contenu }]) → Blob
 * `contenu` : chaîne ou Uint8Array.
 */
export function zip(fichiers, quand = new Date()) {
  const enc = new TextEncoder();
  const { heure, date } = dateDos(quand);
  const morceaux = [];
  const central = [];
  let decalage = 0;

  for (const f of fichiers) {
    const nom = enc.encode(f.nom);
    const donnees = typeof f.contenu === "string" ? enc.encode(f.contenu) : f.contenu;
    const somme = crc32(donnees);

    const entete = new DataView(new ArrayBuffer(30));
    entete.setUint32(0, 0x04034b50, true);
    entete.setUint16(4, 20, true);              // version minimale
    entete.setUint16(6, 0x0800, true);          // noms de fichiers en UTF-8
    entete.setUint16(8, 0, true);               // pas de compression
    entete.setUint16(10, heure, true);
    entete.setUint16(12, date, true);
    entete.setUint32(14, somme, true);
    entete.setUint32(18, donnees.length, true);
    entete.setUint32(22, donnees.length, true);
    entete.setUint16(26, nom.length, true);
    entete.setUint16(28, 0, true);

    morceaux.push(new Uint8Array(entete.buffer), nom, donnees);

    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint16(8, 0x0800, true);
    cd.setUint16(10, 0, true);
    cd.setUint16(12, heure, true);
    cd.setUint16(14, date, true);
    cd.setUint32(16, somme, true);
    cd.setUint32(20, donnees.length, true);
    cd.setUint32(24, donnees.length, true);
    cd.setUint16(28, nom.length, true);
    cd.setUint32(42, decalage, true);
    central.push(new Uint8Array(cd.buffer), nom);

    decalage += 30 + nom.length + donnees.length;
  }

  const tailleCentral = central.reduce((n, m) => n + m.length, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, fichiers.length, true);
  fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, tailleCentral, true);
  fin.setUint32(16, decalage, true);

  return new Blob([...morceaux, ...central, new Uint8Array(fin.buffer)], { type: "application/zip" });
}

/* ---------- lecture (pour réimporter une archive) ---------- */

/** Lit une archive « stored » ou dégonflée par le navigateur. */
export async function dezip(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  const vue = new DataView(buf.buffer);
  const dec = new TextDecoder();
  const sortie = [];
  let i = 0;
  while (i < buf.length - 4) {
    if (vue.getUint32(i, true) !== 0x04034b50) break;
    const methode = vue.getUint16(i + 8, true);
    const taille = vue.getUint32(i + 18, true);
    const nomLong = vue.getUint16(i + 26, true);
    const extraLong = vue.getUint16(i + 28, true);
    const nom = dec.decode(buf.subarray(i + 30, i + 30 + nomLong));
    const debut = i + 30 + nomLong + extraLong;
    const brut = buf.subarray(debut, debut + taille);
    let contenu;
    if (methode === 0) contenu = dec.decode(brut);
    else if (typeof DecompressionStream === "function") {
      const flux = new Blob([brut]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      contenu = await new Response(flux).text();
    } else contenu = null;
    sortie.push({ nom, contenu });
    i = debut + taille;
  }
  return sortie;
}
