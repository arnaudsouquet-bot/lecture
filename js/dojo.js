// Le Dojo : mémoire de chaque calcul des tables (de 2 × 2 à 9 × 9) et ceintures, gardées sur l'iPad (clé « dojo »).
// [Arnaud 2026-11-22] un calcul est maîtrisé après 3 réussites du premier coup, sur des jours différents ;
// les adversaires attaquent surtout avec les calculs ratés.
import { lire, ecrire } from "./store.js";
import { CEINTURES, DOJO, NIVEAUX_DUEL, REGLES_NIVEAU } from "./config.js";
import { jour, hasard } from "./outils.js";

// duels : meilleur niveau réussi par table ({ "7": 2, "toutes": 1 }) ; choix : dernier duel choisi { table, niveau }
const DEFAUT = { faits: {}, ceinture: 0, victoires: 0, duels: {}, choix: null };
export const etatDojo = () => ({ ...DEFAUT, ...lire("dojo", {}) });

// un calcul « a × t » de la table de t ; a va de 2 à 9
export const cleFait = (a, t) => `${a}x${t}`;
export const faitsDeTables = tables => tables.flatMap(t => [2, 3, 4, 5, 6, 7, 8, 9].map(a => cleFait(a, t)));
export const lireFait = k => { const [a, t] = k.split("x").map(Number); return { a, t, k }; };
export const reussites = k => (etatDojo().faits[k] || {}).n || 0;
export const maitrise = k => reussites(k) >= DOJO.reussitesPourMaitriser;

// la ceinture qu'on prépare (après la noire : révision de toutes les tables, contre le dragon)
export function objectif() {
  const c = etatDojo().ceinture;
  return c < CEINTURES.length ? CEINTURES[c] : { ...CEINTURES[CEINTURES.length - 1], tables: CEINTURES.flatMap(x => x.tables), revision: true };
}

/* ---------- le choix du duel : une table (ou « toutes ») et un niveau de 1 à 3 ---------- */

export const TABLES = CEINTURES.flatMap(c => c.tables).sort((a, b) => a - b);
export const TOUTES = "toutes";
export const tablesDuDuel = table => (table === TOUTES ? TABLES : [table]);
export const niveauReussi = table => etatDojo().duels[table] || 0;
export const adversaireDe = table => (CEINTURES.find(c => c.tables.includes(table)) || CEINTURES[CEINTURES.length - 1]).adversaire;

// le niveau après le dernier réussi ; une table déjà bien commencée part du niveau 2
export function niveauConseille(table) {
  const faits = faitsDeTables(tablesDuDuel(table)), commencee = faits.filter(k => reussites(k) >= 1).length > faits.length / 2;
  return Math.min(NIVEAUX_DUEL.length, Math.max(niveauReussi(table) + 1, commencee ? 2 : 1));
}
export function choixDuel() {
  const { choix } = etatDojo();
  if (choix) return choix;
  const o = objectif(), table = o.revision ? TOUTES : o.tables[0];
  return { table, niveau: niveauConseille(table) };
}
export const choisirDuel = (table, niveau = niveauConseille(table)) => ecrire("dojo", { ...etatDojo(), choix: { table, niveau } });

// juste du premier coup : une réussite de plus (une seule par jour) ; raté : une de moins.
// Au niveau 1 (4 réponses au choix), on ne dépasse pas la première réussite : la suite se gagne en tapant la réponse.
export function noter(k, juste, niveau = 2) {
  const e = etatDojo(), f = { n: 0, jours: [], ...e.faits[k] }, j = jour();
  if (juste && niveau === 1 && f.n >= 1) delete f.rate;
  else if (juste && !f.jours.includes(j)) { f.n++; f.jours = [...f.jours, j].slice(-DOJO.reussitesPourMaitriser); delete f.rate; }
  if (!juste) { f.n = Math.max(0, f.n - 1); f.rate = j; }
  return ecrire("dojo", { ...e, faits: { ...e.faits, [k]: f } });
}

// après un duel gagné : niveau de la table réussi (75 % de bonnes réponses), et ceintures gagnées
// (toutes les tables de la ceinture maîtrisées, dans l'ordre des ceintures)
export async function finDuel({ table, niveau }, part) {
  const e = etatDojo(), reussi = part >= REGLES_NIVEAU.monte;
  let c = e.ceinture;
  while (c < CEINTURES.length && faitsDeTables(CEINTURES[c].tables).every(maitrise)) c++;
  const duels = reussi ? { ...e.duels, [table]: Math.max(e.duels[table] || 0, niveau) } : e.duels;
  await ecrire("dojo", { ...e, duels, ceinture: c, victoires: e.victoires + 1 });
  return { ceintures: CEINTURES.slice(e.ceinture, c), reussi };
}
// tous les calculs de ces tables ont déjà été réussis aujourd'hui : on ne peut plus avancer avant demain
export const finiPourAujourdhui = tables => faitsDeTables(tables).every(k => maitrise(k) || ((etatDojo().faits[k] || {}).jours || []).includes(jour()));

// le prochain calcul des tables choisies : surtout ceux qui ne sont pas maîtrisés (les ratés d'abord), jamais deux fois de suite le même
export function prochainFait(tables, deja = [], attente = []) {
  const e = etatDojo(), source = faitsDeTables(tables).filter(k => k !== deja[deja.length - 1] && !attente.includes(k)); // attente : ratés qui vont revenir
  const poids = k => {
    const f = e.faits[k] || {};
    return (deja.includes(k) ? 0.2 : 1) * (DOJO.reussitesPourMaitriser + 1 - Math.min(f.n || 0, DOJO.reussitesPourMaitriser)) * (f.rate ? 2 : 1);
  };
  const total = source.reduce((s, k) => s + poids(k), 0);
  let x = Math.random() * total;
  for (const k of source) { x -= poids(k); if (x <= 0) return lireFait(k); }
  return lireFait(source[hasard(0, source.length - 1)]);
}
