// [v55, PLAN-MONDE.md] Un seul monde : les 3 îles se touchent, le ninja marche librement, le brouillard est toujours autour de lui.
// On entre dans un nouveau territoire par une porte à mots, une seule fois [Arnaud 2026-12-29].
// Clé « ile », champ « monde » : { x, y, ouverts, jour, objets, rodeurs }. HYPOTHÈSE : taille, nombres (MONDE, config.js).
import { ILE, MONDE, RODEURS, PIEGES } from "./config.js";
import { ILES, CASES_BOSS } from "./iles.js";
import { lire } from "./store.js";
import { etatIle, enregistrer, rangBattu, region } from "./ile.js";
import { actif } from "./ciel.js";
import { jour, melanger } from "./outils.js";

const S = MONDE.echelle, B = MONDE.bord;
// place de chaque île dans le monde, en cases : la première à gauche, les tempêtes à droite, le ciel au-dessus
const PLACES = { maitres: [0, 10], tempetes: [16, 10], ciel: [8, 0] };
export const LARGEUR = 32 * S + 2 * B, HAUTEUR = 20 * S + 2 * B;
export const TERRITOIRES = ILES.flatMap(i => i.regions.map(r => ({ ...r, ile: i.cle })));
const NUMERO = new Map(TERRITOIRES.map((r, k) => [r.cle, k]));
// carré de cases → numéro du territoire (−1 : la mer)
const GRILLE = new Int16Array(32 * 20).fill(-1);
for (const r of TERRITOIRES) { const [ox, oy] = PLACES[r.ile], [x0, y0, x1, y1] = r.zone; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) GRILLE[(oy + y) * 32 + ox + x] = NUMERO.get(r.cle); }

// le territoire d'un point du monde ; les bords ondulent de moins d'une demi-case : le milieu d'une case reste toujours dans sa région
export function numeroEn(x, y) {
  const u = Math.floor((x - B) / S + Math.sin(y * 0.55) * 0.2 + Math.sin(y * 0.17 + 1) * 0.2), v = Math.floor((y - B) / S + Math.sin(x * 0.5) * 0.2 + Math.sin(x * 0.19) * 0.18);
  return u < 0 || v < 0 || u >= 32 || v >= 20 ? -1 : GRILLE[v * 32 + u];
}
export const territoireEn = (x, y) => TERRITOIRES[numeroEn(x, y)] || null;
const auMonde = (ile, x, y) => [B + (PLACES[ile][0] + x + 0.5) * S, B + (PLACES[ile][1] + y + 0.5) * S];

export const BOSS = CASES_BOSS.map(m => { const [x, y] = auMonde(m.ile, m.x, m.y); return { id: m.id, region: m.region, x, y }; });
// un sensei par région : la case libre la plus proche du milieu
export const SENSEIS = TERRITOIRES.filter(r => r.salle).map(r => {
  const [x0, y0, x1, y1] = r.zone, cases = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++)
    if (!CASES_BOSS.some(m => m.ile === r.ile && m.x === x && m.y === y)) cases.push([x, y, Math.abs(x - (x0 + x1) / 2) + Math.abs(y - (y0 + y1) / 2)]);
  const [cx, cy] = cases.sort((a, b) => a[2] - b[2])[0], [x, y] = auMonde(r.ile, cx, cy);
  return { region: r, x, y };
});
export const VILLAGE = (([x, y]) => ({ x, y }))(auMonde("maitres", ...ILE.depart));

/* ---------- l'état ---------- */

// la première fois : le ninja reste où il était, et tout ce qu'il avait déjà visité est ouvert
function depuisLesIles(e) {
  const ici = ILES.find(i => i.cle === e.lieu) || ILES[0], ouverts = new Set([ILES[0].regions[0].cle]);
  const pos = ici === ILES[0] ? e.pos : ((e.iles || {})[ici.cle] || {}).pos;
  for (const i of ILES) {
    const vus = i === ILES[0] ? e.vus : ((e.iles || {})[i.cle] || {}).vus;
    for (const k of vus || []) { const x = k % ILE.colonnes, y = Math.floor(k / ILE.colonnes), r = i.regions.find(r => x >= r.zone[0] && x <= r.zone[2] && y >= r.zone[1] && y <= r.zone[3]); if (r) ouverts.add(r.cle); }
  }
  for (const m of CASES_BOSS) if (rangBattu(e, m.id)) ouverts.add(m.region);
  const [x, y] = auMonde(ici.cle, ...(pos || ici.depart)), t = territoireEn(x, y);
  if (t) ouverts.add(t.cle);
  return { x, y, ouverts: [...ouverts], jour: "", objets: [], rodeurs: [] };
}
export function etatMonde() {
  const e = etatIle(), m = { ...depuisLesIles(e), ...(e.monde || {}) };
  if (!territoireEn(m.x, m.y)) { m.x = VILLAGE.x; m.y = VILLAGE.y; } // sécurité : jamais dans la mer
  return m;
}
export const garderMonde = champs => enregistrer({ monde: { ...etatMonde(), ...champs } });
export const estOuvert = cle => etatMonde().ouverts.includes(cle);
// la porte s'ouvre pour toujours ; la force contre ses boss se compte à partir de maintenant
export function ouvrirTerritoire(cle) {
  const e = etatIle(), m = etatMonde(), depart = { ...e.depart };
  for (const b of CASES_BOSS) if (b.region === cle && !(b.id in depart)) depart[b.id] = (e.series || {})[region(cle).salle] || 0;
  return enregistrer({ depart, monde: { ...m, ouverts: [...new Set([...m.ouverts, cle])] } });
}

/* ---------- ce qui change chaque jour ---------- */

const loin = (p, l, d) => l.every(q => Math.hypot(p[0] - q.x, p[1] - q.y) > d);
function placeLibre(fixes, d = 2.6) {
  for (;;) {
    const p = [B + Math.random() * 32 * S, B + Math.random() * 20 * S], t = territoireEn(...p);
    if (t && t.salle && loin(p, fixes, d)) return p;
  }
}
// appelé en arrivant sur la carte : coffres, défis, errants, pièges et rôdeurs sont tirés une fois par jour
export function preparerJour() {
  if (lire("ile", {}).monde && etatMonde().jour === jour()) return null;
  const fixes = [...BOSS, ...SENSEIS], objets = [];
  for (const [type, n] of Object.entries(MONDE.objets)) for (let k = 0; k < n; k++) {
    const [x, y] = placeLibre([...fixes, ...objets]);
    objets.push({ id: objets.length, x, y, type, ...(type === "piege" ? { sorte: melanger(Object.keys(PIEGES))[0] } : {}) });
  }
  const rodeurs = Array.from({ length: actif("meute") ? MONDE.rodeursMeute : MONDE.rodeurs }, (_, id) => { const [x, y] = placeLibre(fixes), [nom, emoji] = RODEURS[id % RODEURS.length]; return { id, x, y, nom, emoji }; });
  return garderMonde({ jour: jour(), objets, rodeurs });
}
export const objetPris = id => garderMonde({ objets: etatMonde().objets.filter(o => o.id !== id) });
export const rodeurBattu = id => garderMonde({ rodeurs: etatMonde().rodeurs.filter(r => r.id !== id) });
// le tunnel : un endroit libre au hasard, dans un territoire ouvert
export function tunnel() {
  const m = etatMonde();
  for (;;) { const [x, y] = placeLibre([...BOSS, ...SENSEIS]); if (m.ouverts.includes(territoireEn(x, y).cle) && Math.hypot(x - m.x, y - m.y) > 3 * S || m.ouverts.length < 2) return garderMonde(m.ouverts.length < 2 ? { x: VILLAGE.x, y: VILLAGE.y } : { x, y }); }
}
