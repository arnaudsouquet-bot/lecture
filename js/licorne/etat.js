// Progrès du pays de la licorne, dans leur propre clé (« licorne ») : l'univers dojo ne les lit ni ne les écrit.
// Rien ne redescend jamais : ni les étoiles, ni les points d'une lettre.
import { lire, ecrire } from "../store.js";
import { jour, melanger } from "../outils.js";
import { COULEURS, LETTRES, ETOILES_PAR_SURPRISE, POINTS_LETTRE_CONNUE, LETTRES_AU_DEPART } from "./donnees.js";

const VIDE = { etoiles: 0, lettres: {}, parties: [] };
export const etat = () => ({ ...VIDE, ...lire("licorne", {}) });
const garder = champs => ecrire("licorne", { ...etat(), ...champs });
export const remettreAZero = () => ecrire("licorne", { ...structuredClone(VIDE), prenom: prenomLicorne() });
// prénom saisi dans l'espace parent : gardé seulement sur l'iPad, affiché mais jamais envoyé au service de voix
export const prenomLicorne = () => (etat().prenom || "").trim();
export const changerPrenom = p => garder({ prenom: p.trim() });

const LETTRE_VIDE = { points: 0, traces: 0, vue: 0, aRevoir: false };
export const lettre = l => ({ ...LETTRE_VIDE, ...etat().lettres[l] });
const majLettre = (l, champs) => garder({ lettres: { ...etat().lettres, [l]: { ...lettre(l), ...champs } } });

// réponse à « touche la lettre » : juste = du premier coup
export function noterLettre(l, juste) {
  const x = lettre(l);
  return majLettre(l, { vue: x.vue + 1, points: x.points + (juste ? 1 : 0), aRevoir: !juste });
}
export const noterTrace = l => majLettre(l, { traces: lettre(l).traces + 1 });

export function situation(l) {
  const x = lettre(l);
  return x.points >= POINTS_LETTRE_CONNUE && !x.aRevoir ? "connue" : x.vue || x.traces ? "en cours" : "à découvrir";
}

// part de la couleur déjà gagnée (0 à 1) : 3 points par lettre reconnue, 1 pour l'avoir tracée
export const partLettre = l => (Math.min(lettre(l).points, POINTS_LETTRE_CONNUE) + Math.min(lettre(l).traces, 1)) / (POINTS_LETTRE_CONNUE + 1);
export const partCouleur = c => c.lettres.length ? c.lettres.reduce((t, l) => t + partLettre(l), 0) / c.lettres.length : 0;

// lettres d'une partie : celles déjà vues, plus UNE nouvelle (les 3 premières au départ) ;
// les lettres ratées ou peu sûres reviennent plus souvent, jamais deux fois de suite
export function lettresDePartie(n, champ) {
  const toutes = COULEURS.flatMap(c => c.lettres).filter(l => LETTRES[l]);
  const vues = toutes.filter(l => lettre(l)[champ]).length;
  const groupe = toutes.slice(0, Math.max(LETTRES_AU_DEPART, vues + 1));
  const poids = l => lettre(l).aRevoir ? 4 : lettre(l)[champ] === 0 ? 3 : situation(l) === "connue" ? 1 : 2;
  const suite = melanger(groupe).sort((a, b) => poids(b) - poids(a)).slice(0, n);
  while (suite.length < n) {
    const possibles = groupe.filter(l => l !== suite.at(-1)), sac = possibles.flatMap(l => Array(poids(l)).fill(l));
    suite.push(sac[Math.floor(Math.random() * sac.length)]);
  }
  return suite;
}

// une partie finie = une étoile ; rend vrai si elle offre une surprise
export async function finirPartie(jeu, reussies, total) {
  const e = etat(), etoiles = e.etoiles + 1;
  await garder({ etoiles, parties: [...e.parties, { jour: jour(), jeu, r: reussies, n: total }].slice(-200) });
  return etoiles % ETOILES_PAR_SURPRISE === 0 && etoiles / ETOILES_PAR_SURPRISE <= SURPRISES.length;
}
export const SURPRISES = ["criniere", "couronne", "fleurs", "ailes", "nuage"];
export const surprises = () => SURPRISES.slice(0, Math.floor(etat().etoiles / ETOILES_PAR_SURPRISE));
