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

export const noterTracePetite = l => majLettre(l, { tracesPetites: (lettre(l).tracesPetites || 0) + 1 }); // [v54] tracée en minuscule
export const noterHistoire = n => garder({ histoires: [...new Set([...(etat().histoires || []), n])] }); // [v54] histoires lues
export const noterPetite = (l, juste) => majLettre(l, { petite: (lettre(l).petite || 0) + (juste ? 1 : 0) }); // [v53] reconnue en minuscule

// part de la couleur déjà gagnée (0 à 1) : 3 points par lettre reconnue, 1 pour l'avoir tracée (sauf ou, on, an, ch)
export function partLettre(l) {
  const reconnue = Math.min(lettre(l).points, POINTS_LETTRE_CONNUE);
  return LETTRES[l].traits ? (reconnue + Math.min(lettre(l).traces, 1)) / (POINTS_LETTRE_CONNUE + 1) : reconnue / POINTS_LETTRE_CONNUE;
}
export const partCouleur = c => c.lettres.length ? c.lettres.reduce((t, l) => t + partLettre(l), 0) / c.lettres.length : 0;

export const TOUTES = COULEURS.flatMap(c => c.lettres).filter(l => LETTRES[l]);
// [v53] lettres déjà rencontrées, dans l'ordre ; toujours les 6 rouges, comme avant
export const rencontrees = () => { const n = TOUTES.reduce((m, l, i) => (lettre(l).vue || lettre(l).traces ? i + 1 : m), 0); return TOUTES.slice(0, Math.max(COULEURS[0].lettres.length, n)); };
// la couleur en cours : la première qui n'est pas finie
export const couleurEnCours = () => { const i = COULEURS.findIndex(c => partCouleur(c) < 1); return i < 0 ? COULEURS.length - 1 : i; };

// lettres d'une partie : celles déjà vues, plus UNE nouvelle (les 3 premières au départ) ;
// les lettres ratées ou peu sûres reviennent plus souvent, jamais deux fois de suite
export function lettresDePartie(n, champ) {
  const toutes = TOUTES.filter(l => champ !== "traces" || LETTRES[l].traits);
  const vues = toutes.filter(l => lettre(l)[champ]).length;
  // [v53] pas de nouvelle lettre tant que 3 autres ne sont pas encore sûres
  const fragiles = champ === "vue" ? toutes.filter(l => lettre(l).vue && situation(l) !== "connue").length : 0;
  const groupe = toutes.slice(0, Math.max(LETTRES_AU_DEPART, vues + (fragiles > 2 ? 0 : 1)));
  const poids = l => lettre(l).aRevoir ? 4 : lettre(l)[champ] === 0 ? 3 : situation(l) === "connue" ? 1 : 2;
  const suite = melanger(groupe).sort((a, b) => poids(b) - poids(a)).slice(0, n);
  while (suite.length < n) {
    const possibles = groupe.filter(l => l !== suite.at(-1)), sac = possibles.flatMap(l => Array(poids(l)).fill(l));
    suite.push(sac[Math.floor(Math.random() * sac.length)]);
  }
  return suite;
}

// [v53] vrai si la partie qui vient de finir a terminé une couleur de l'arc-en-ciel
export let nouvelleCouleur = false;
// une partie finie = une étoile ; rend vrai si elle offre une surprise
export async function finirPartie(jeu, reussies, total) {
  const e = etat(), etoiles = e.etoiles + 1, finies = COULEURS.filter(c => partCouleur(c) >= 1).length;
  nouvelleCouleur = finies > (e.couleurs ?? finies);
  await garder({ couleurs: finies, etoiles, parties: [...e.parties, { jour: jour(), jeu, r: reussies, n: total }].slice(-200) });
  return etoiles % ETOILES_PAR_SURPRISE === 0 && etoiles / ETOILES_PAR_SURPRISE <= SURPRISES.length;
}
export const SURPRISES = ["criniere", "couronne", "fleurs", "ailes", "nuage", "etoiles", "collier", "papillons"];
export const surprises = () => SURPRISES.slice(0, Math.floor(etat().etoiles / ETOILES_PAR_SURPRISE));
