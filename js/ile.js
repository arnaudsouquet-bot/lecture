// [v40] L'île des maîtres : position du ninja, cases découvertes, maîtres battus et événements du jour.
// Clé « ile » sur l'iPad (dans l'export). Les vies, le sac et les accessoires sont ceux du magasin (clé « echoppe »).
import { lire, ecrire } from "./store.js";
import { ILE, NIVEAU_MAX_DOMAINE, NIVEAU_MIN, SALLES } from "./config.js";
import { ILES, CASES_BOSS } from "./iles.js";
import { etat, etatEchoppe, equipes } from "./jeux.js";
import { gagnerArgent } from "./progres.js";
import { salle, niveauSalle, salleDuJeu } from "./salles.js";
import { jour, plusJours, melanger } from "./outils.js";

const C = ILE.colonnes, L = ILE.lignes;
export const indice = (x, y) => y * C + x;
export const dansCarte = (x, y) => x >= 0 && y >= 0 && x < C && y < L;

/* ---------- [v48] plusieurs îles ---------- */

export const uneIle = cle => ILES.find(i => i.cle === cle) || ILES[0];
export const lieu = () => uneIle(lire("ile", {}).lieu); // l'île où se trouve le ninja
export const regionDe = (x, y) => { const R = lieu().regions; return R.find(r => x >= r.zone[0] && x <= r.zone[2] && y >= r.zone[1] && y <= r.zone[3]) || R[0]; };
export const region = cle => { for (const i of ILES) { const r = i.regions.find(r => r.cle === cle); if (r) return r; } };
export const maitreIle = id => CASES_BOSS.find(m => m.id === id);
export const maitreEn = (x, y) => { const ici = lieu().cle; return CASES_BOSS.find(m => m.ile === ici && m.x === x && m.y === y); };
export const estBateau = (x, y) => { const [bx, by] = lieu().bateau; return x === bx && y === by; };

/* ---------- [v45] les boss d'une case : 3 à la suite, de plus en plus forts ---------- */

// « rangs » : nombre de boss battus par case ; « battus » (depuis la v40) : cases gagnées au moins une fois
export const rangBattu = (e, id) => (e.rangs || {})[id] ?? (e.battus.includes(id) ? 1 : 0);
export const totalBattus = e => CASES_BOSS.reduce((n, m) => n + Math.min(ILE.rangs, rangBattu(e, m.id)), 0);
export const TOTAL_BOSS = CASES_BOSS.length * ILE.rangs;
export const battusSur = (cle, e) => CASES_BOSS.filter(m => m.ile === cle).reduce((n, m) => n + Math.min(ILE.rangs, rangBattu(e, m.id)), 0);
export const bossSur = cle => CASES_BOSS.filter(m => m.ile === cle).length * ILE.rangs;
export const estAccessible = (ile, e = etatIle()) => totalBattus(e) >= ile.requis;

export function boss(id, rang) {
  const m = maitreIle(id);
  if (!m) return null;
  // [v48] nouvelles îles : le niveau de l'enfant dans le domaine, puis +1 et +2 ; jamais plus haut que les questions
  const base = m.suit ? niveauRegion(region(m.region)) : m.niveau;
  const niveau = m.suit ? Math.min(NIVEAU_MAX_DOMAINE, base + rang - 1) : Math.min(ILE.niveauMax, base + ILE.niveauxParRang * (rang - 1));
  const coup = b => ({ nom: b.special, effet: b.effet }), b = m.suite[rang - 1];
  return { ...m, rang, nom: b.nom, emoji: b.emoji, niveau, coups: Math.min(ILE.coupsMax, base + ILE.coupsEnPlus + ILE.coupsParRang * (rang - 1)),
    // le 2e et le 3e boss connaissent aussi le coup spécial du premier
    specials: rang === 1 ? [coup(b)] : [coup(b), coup(m.suite[0])] };
}
// le boss qui occupe la case ; « conquis » : les 3 sont battus, on peut redéfier le dernier
export function bossActuel(id, e = etatIle()) {
  const n = rangBattu(e, id), b = boss(id, Math.min(ILE.rangs, n + 1));
  return b && { ...b, conquis: n >= ILE.rangs };
}

// niveau du ninja dans le domaine d'une région (sert à colorer les maîtres)
export const niveauRegion = r => (r.salle ? niveauSalle(salle(r.salle)) : 0) || NIVEAU_MIN;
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

// [v48] le domaine le moins travaillé ces deux dernières semaines : sur les nouvelles îles, ses boss donnent le double d'étoiles
export function domaineAAider() {
  const depuis = plusJours(jour(), -ILE.joursAide), n = Object.fromEntries(SALLES.map(s => [s.cle, 0]));
  for (const h of etat().historique || []) { const s = h.jour >= depuis && salleDuJeu(h.id); if (s) n[s.cle]++; }
  return SALLES.map(s => s.cle).sort((a, b) => n[a] - n[b] || niveauSalle(salle(a)) - niveauSalle(salle(b)))[0];
}
export const vautDouble = m => !!m.suit && !m.conquis && region(m.region).salle === domaineAAider();

// événements du jour, posés une fois par jour sur des cases libres (ni port, ni maître)
function evenementsDuJour() {
  const libres = [];
  for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) if (regionDe(x, y).salle && !maitreEn(x, y)) libres.push([x, y]);
  const cases = melanger(libres), liste = [];
  for (const [type, n] of Object.entries(ILE.evenements)) for (let k = 0; k < n && cases.length; k++) { const [x, y] = cases.pop(); liste.push({ x, y, type, fait: false }); }
  return liste;
}

const DEFAUT = () => ({ pos: [...ILE.depart], vus: decouvrir([], ...ILE.depart), battus: [], rangs: {}, series: {}, depart: {}, jour: "", evenements: [] });
// [v48] la première île garde ses champs d'origine (pos, vus, jour, evenements) ; les autres ont les leurs dans « iles ».
// etatIle() montre toujours ceux de l'île où se trouve le ninja ; « enregistrer » les range à leur place.
const LOCAUX = ["pos", "vus", "jour", "evenements"];
export function etatIle() {
  const brut = lire("ile", {}), ici = lieu();
  const local = ici === ILES[0] ? {} : { pos: [...ici.depart], vus: decouvrir([], ...ici.depart), jour: "", evenements: [], ...(brut.iles || {})[ici.cle] };
  const e = { ...DEFAUT(), ...brut, ...local };
  if (e.jour !== jour()) { e.jour = jour(); e.evenements = evenementsDuJour(); }
  return e;
}
// [v43] à l'ouverture de l'île : les événements du jour sont tirés une seule fois et gardés
export const preparerJour = () => {
  const brut = lire("ile", {}), garde = lieu() === ILES[0] ? brut : (brut.iles || {})[lieu().cle] || {};
  return garde.jour !== jour() ? enregistrer({}) : null;
};
export function enregistrer(champs) {
  const brut = lire("ile", {}), ici = lieu(), e = { ...etatIle(), ...champs };
  if (ici === ILES[0]) return ecrire("ile", e);
  const local = {}, commun = { ...e };
  for (const c of LOCAUX) { local[c] = e[c]; commun[c] = brut[c] ?? DEFAUT()[c]; }
  return ecrire("ile", { ...commun, iles: { ...brut.iles, [ici.cle]: local } });
}
// le bateau : change d'île ; à la première visite, la force contre ses boss se compte à partir de maintenant
export async function voyager(cle) {
  const ile = uneIle(cle);
  if (!estAccessible(ile) || ile === lieu()) return false;
  const brut = lire("ile", {}), depart = { ...brut.depart };
  if (!dejaVisitee(cle)) for (const m of CASES_BOSS) if (m.ile === cle) depart[m.id] = (brut.series || {})[region(m.region).salle] || 0;
  await ecrire("ile", { ...DEFAUT(), ...brut, depart, lieu: ile.cle });
  await preparerJour();
  return true;
}
export const dejaVisitee = cle => cle === ILES[0].cle || !!(lire("ile", {}).iles || {})[cle];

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
  // [v46] la force a servi : pour le boss suivant (ou la revanche), on compte les séries du Dojo à partir de maintenant
  const depart = { ...e.depart, [id]: (e.series || {})[region(b.region).salle] || 0 };
  if (rangBattu(e, id) >= rang) { await enregistrer({ depart }); return { euros: 0, bandeau, deja: true }; }
  const euros = await gagnerArgent({ jeu: "maitre-ile", niveau: b.niveau, maitre: id, rang }, ILE.eurosMaitre(b.niveau, rang));
  await enregistrer({ battus: e.battus.includes(id) ? e.battus : [...e.battus, id], rangs: { ...e.rangs, [id]: rang }, depart });
  // [v48] cette victoire ouvre peut-être une île
  const total = totalBattus(etatIle()), ouvre = ILES.find(i => i.requis === total) || null;
  return { euros, ouvre, bandeau: rang === 1 ? bandeau : null, suivant: rang < ILE.rangs ? boss(id, rang + 1) : null };
}
