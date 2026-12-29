// [v40] La carte des maîtres : boss battus, force, magies. [v55, PLAN-MONDE.md] Les 3 îles forment un seul monde : la place du ninja,
// les territoires ouverts, les objets du jour et les rôdeurs sont dans js/monde.js (même clé « ile », champ « monde »).
// Clé « ile » sur l'iPad (dans l'export). Les vies, le sac et les accessoires sont ceux du magasin (clé « echoppe »).
// Les anciens champs (pos, vus, iles, lieu…) ne sont jamais effacés.
import { lire, ecrire } from "./store.js";
import { ILE, NIVEAU_MAX_DOMAINE, NIVEAU_MIN, SALLES, MAGIES } from "./config.js";
import { ILES, CASES_BOSS } from "./iles.js";
import { etat, etatEchoppe } from "./jeux.js";
import { gagnerArgent } from "./progres.js";
import { salle, niveauSalle, salleDuJeu } from "./salles.js";
import { jour, plusJours } from "./outils.js";

/* ---------- l'état ---------- */

const DEFAUT = { battus: [], rangs: {}, series: {}, depart: {}, lecons: {}, magies: [] };
export const etatIle = () => ({ ...DEFAUT, ...lire("ile", {}) });
export const enregistrer = champs => ecrire("ile", { ...etatIle(), ...champs });

export const region = cle => { for (const i of ILES) { const r = i.regions.find(r => r.cle === cle); if (r) return r; } };
export const maitreIle = id => CASES_BOSS.find(m => m.id === id);
export const ileOuverte = () => etatEchoppe().vies > 0;

/* ---------- [v45] les boss d'une case : 3 à la suite, de plus en plus forts ---------- */

// « rangs » : nombre de boss battus par case ; « battus » (depuis la v40) : cases gagnées au moins une fois
export const rangBattu = (e, id) => (e.rangs || {})[id] ?? (e.battus.includes(id) ? 1 : 0);
export const totalBattus = e => CASES_BOSS.reduce((n, m) => n + Math.min(ILE.rangs, rangBattu(e, m.id)), 0);
export const TOTAL_BOSS = CASES_BOSS.length * ILE.rangs;

export function boss(id, rang) {
  const m = maitreIle(id);
  if (!m) return null;
  // [v48] terres des tempêtes et du ciel : le niveau de l'enfant dans le domaine, puis +1 et +2 ; jamais plus haut que les questions
  const base = m.suit ? niveauRegion(region(m.region)) : m.niveau;
  const niveau = m.suit ? Math.min(NIVEAU_MAX_DOMAINE, base + rang - 1) : Math.min(ILE.niveauMax, base + ILE.niveauxParRang * (rang - 1));
  const coup = b => ({ nom: b.special, effet: b.effet }), b = m.suite[rang - 1];
  return { ...m, rang, nom: b.nom, emoji: b.emoji, niveau, coups: ILE.coups[rang - 1], // [v55] combats plus courts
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

// [v48] le domaine le moins travaillé ces deux dernières semaines : dans les nouvelles terres, ses boss donnent le double d'étoiles
export function domaineAAider() {
  const depuis = plusJours(jour(), -ILE.joursAide), n = Object.fromEntries(SALLES.map(s => [s.cle, 0]));
  for (const h of etat().historique || []) { const s = h.jour >= depuis && salleDuJeu(h.id); if (s) n[s.cle]++; }
  return SALLES.map(s => s.cle).sort((a, b) => n[a] - n[b] || niveauSalle(salle(a)) - niveauSalle(salle(b)))[0];
}
export const vautDouble = m => !!m.suit && !m.conquis && region(m.region).salle === domaineAAider();

// [v50] chaque case de boss craint une magie : à découvrir en combat, puis notée sur sa fiche (« faibles »)
export const pointFaible = id => MAGIES[[...id].reduce((n, c) => n * 7 + c.charCodeAt(0), 0) % MAGIES.length].cle;
export const faibleConnu = id => (etatIle().faibles || {})[id] || null;

// le boss est battu : étoiles (données par l'écran), argent dans le plafond de la semaine, bandeau de la région au 1er boss.
// Le suivant prend sa place. Un boss déjà battu (case conquise) ne rapporte ni argent ni bandeau.
export async function maitreIleBattu(id, rang = 1) {
  const e = etatIle(), b = boss(id, rang), bandeau = region(b.region).bandeau;
  // [v46] la force a servi : pour le boss suivant (ou la revanche), on compte les séries du Dojo à partir de maintenant
  const depart = { ...e.depart, [id]: (e.series || {})[region(b.region).salle] || 0 };
  if (rangBattu(e, id) >= rang) { await enregistrer({ depart }); return { euros: 0, bandeau, deja: true }; }
  const euros = await gagnerArgent({ jeu: "maitre-ile", niveau: b.niveau, maitre: id, rang }, ILE.eurosMaitre(b.niveau, rang));
  const e2 = etatIle(); // relu après l'attente
  await enregistrer({ battus: e2.battus.includes(id) ? e2.battus : [...e2.battus, id], rangs: { ...e2.rangs, [id]: rang }, depart });
  return { euros, bandeau: rang === 1 ? bandeau : null, suivant: rang < ILE.rangs ? boss(id, rang + 1) : null };
}
