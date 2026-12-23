// [v40] L'île des maîtres : position du ninja, cases découvertes, maîtres battus et événements du jour.
// Clé « ile » sur l'iPad (dans l'export). Les vies, le sac et les accessoires sont ceux du magasin (clé « echoppe »).
import { lire, ecrire } from "./store.js";
import { ILE, REGIONS, MAITRES_ILE, NIVEAU_MAX_DOMAINE } from "./config.js";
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

const DEFAUT = () => ({ pos: [...ILE.depart], vus: decouvrir([], ...ILE.depart), battus: [], jour: "", evenements: [] });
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

// le maître est battu : étoiles (données par l'écran), argent dans le plafond de la semaine, bandeau de la région
export async function maitreIleBattu(id) {
  const e = etatIle(), m = maitreIle(id);
  if (e.battus.includes(id)) return { euros: 0, bandeau: region(m.region).bandeau, deja: true };
  const euros = await gagnerArgent({ jeu: "maitre-ile", niveau: m.niveau, maitre: id }, ILE.eurosMaitre(m.niveau));
  await enregistrer({ battus: [...e.battus, id] });
  return { euros, bandeau: region(m.region).bandeau };
}
