// [v40] L'île des maîtres : position du ninja, cases découvertes, maîtres battus et événements du jour.
// Clé « ile » sur l'iPad (dans l'export). Les vies, le sac et les accessoires sont ceux du magasin (clé « echoppe »).
import { lire, ecrire } from "./store.js";
import { ILE, REGIONS, MAITRES_ILE, BOSS_SUIVANTS, NIVEAU_MAX_DOMAINE } from "./config.js";
import { etatEchoppe, equipes } from "./jeux.js";
import { gagnerArgent } from "./progres.js";
import { salle, niveauSalle } from "./salles.js";
import { jour, melanger } from "./outils.js";

const C = ILE.colonnes, L = ILE.lignes;
export const indice = (x, y) => y * C + x;
export const dansCarte = (x, y) => x >= 0 && y >= 0 && x < C && y < L;

export const regionDe = (x, y) => REGIONS.find(r => x >= r.zone[0] && x <= r.zone[2] && y >= r.zone[1] && y <= r.zone[3]) || REGIONS[0];
export const region = cle => REGIONS.find(r => r.cle === cle);
export const maitreIle = id => MAITRES_ILE.find(m => m.id === id);
export const maitreEn = (x, y) => MAITRES_ILE.find(m => m.x === x && m.y === y);

/* ---------- [v45] les boss d'une case : 3 à la suite, de plus en plus forts ---------- */

// « rangs » : nombre de boss battus par case ; « battus » (depuis la v40) : cases gagnées au moins une fois
export const rangBattu = (e, id) => (e.rangs || {})[id] ?? (e.battus.includes(id) ? 1 : 0);
export const totalBattus = e => MAITRES_ILE.reduce((n, m) => n + Math.min(ILE.rangs, rangBattu(e, m.id)), 0);
export const TOTAL_BOSS = MAITRES_ILE.length * ILE.rangs;

export function boss(id, rang) {
  const m = maitreIle(id);
  if (!m) return null;
  const sien = { nom: m.special, effet: m.effet };
  const commun = { ...m, rang, coups: Math.min(ILE.coupsMax, m.niveau + ILE.coupsEnPlus + ILE.coupsParRang * (rang - 1)), specials: [sien] };
  if (rang === 1) return commun;
  // le 2e et le 3e boss connaissent aussi le coup spécial du premier
  const [nom, emoji, special, effet] = BOSS_SUIVANTS[id][rang - 2];
  return { ...commun, nom, emoji, niveau: Math.min(ILE.niveauMax, m.niveau + ILE.niveauxParRang * (rang - 1)), specials: [{ nom: special, effet }, sien] };
}
// le boss qui occupe la case ; « conquis » : les 3 sont battus, on peut redéfier le dernier
export function bossActuel(id, e = etatIle()) {
  const n = rangBattu(e, id), b = boss(id, Math.min(ILE.rangs, n + 1));
  return b && { ...b, conquis: n >= ILE.rangs };
}

// niveau du ninja dans le domaine d'une région (sert à colorer les maîtres)
export const niveauRegion = r => (r.salle ? niveauSalle(salle(r.salle)) : 0) || 3;
export function difficulte(m) {
  const n = niveauRegion(region(m.region));
  // un domaine s'arrête à NIVEAU_MAX_DOMAINE : arrivé en haut, tous ses maîtres sont à portée
  return Math.min(m.niveau, NIVEAU_MAX_DOMAINE) <= n ? "portee" : m.niveau <= n + 2 ? "fort" : "tresfort";
}

export const vue = () => (equipes().includes("longue-vue") ? 2 : ILE.vue);
export const pas = () => (equipes().includes("bottes") ? 2 : 1);

function decouvrir(vus, x, y) {
  const r = vue(), s = new Set(vus);
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dansCarte(x + dx, y + dy)) s.add(indice(x + dx, y + dy));
  return [...s];
}

// événements du jour, posés une fois par jour sur des cases libres (ni village, ni maître)
function evenementsDuJour() {
  const libres = [];
  for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) if (regionDe(x, y).cle !== "village" && !maitreEn(x, y)) libres.push([x, y]);
  const cases = melanger(libres), liste = [];
  for (const [type, n] of Object.entries(ILE.evenements)) for (let k = 0; k < n && cases.length; k++) { const [x, y] = cases.pop(); liste.push({ x, y, type, fait: false }); }
  return liste;
}

const DEFAUT = () => ({ pos: [...ILE.depart], vus: decouvrir([], ...ILE.depart), battus: [], rangs: {}, jour: "", evenements: [] });
export function etatIle() {
  const e = { ...DEFAUT(), ...lire("ile", {}) };
  if (e.jour !== jour()) { e.jour = jour(); e.evenements = evenementsDuJour(); }
  return e;
}
// [v43] à l'ouverture de l'île : les événements du jour sont tirés une seule fois et gardés
export const preparerJour = () => { if ((lire("ile", {}).jour) !== jour()) ecrire("ile", etatIle()); };
const enregistrer = champs => ecrire("ile", { ...etatIle(), ...champs });

export const estVu = (e, x, y) => e.vus.includes(indice(x, y));
export const evenementEn = (e, x, y) => e.evenements.find(v => v.x === x && v.y === y && !v.fait);

// le ninja arrive sur une case : elle et ses voisines sont découvertes
export function avancer(x, y) {
  const e = etatIle();
  return enregistrer({ pos: [x, y], vus: decouvrir(e.vus, x, y) });
}
export function evenementFait(x, y) {
  const e = etatIle();
  return enregistrer({ evenements: e.evenements.map(v => (v.x === x && v.y === y ? { ...v, fait: true } : v)) });
}

// chemin case par case vers (x, y) : en diagonale d'abord, puis tout droit
export function chemin([x0, y0], [x1, y1]) {
  const etapes = [];
  let x = x0, y = y0;
  while (x !== x1 || y !== y1) { x += Math.sign(x1 - x); y += Math.sign(y1 - y); etapes.push([x, y]); }
  return etapes;
}

export const ileOuverte = () => etatEchoppe().vies > 0;

// le boss est battu : étoiles (données par l'écran), argent dans le plafond de la semaine, bandeau de la région au 1er boss.
// Le suivant prend sa place. Un boss déjà battu (case conquise) ne rapporte ni argent ni bandeau.
export async function maitreIleBattu(id, rang = 1) {
  const e = etatIle(), b = boss(id, rang), bandeau = region(b.region).bandeau;
  if (rangBattu(e, id) >= rang) return { euros: 0, bandeau, deja: true };
  const euros = await gagnerArgent({ jeu: "maitre-ile", niveau: b.niveau, maitre: id, rang }, ILE.eurosMaitre(b.niveau, rang));
  await enregistrer({ battus: e.battus.includes(id) ? e.battus : [...e.battus, id], rangs: { ...e.rangs, [id]: rang } });
  return { euros, bandeau: rang === 1 ? bandeau : null, suivant: rang < ILE.rangs ? boss(id, rang + 1) : null };
}
