// Outils communs aux banques de questions écrites des nouvelles salles (v28 et suivantes).
// Une question = { enonce, choix: [2 à 4 textes], reponse: index, explication, cle?: mot du hibou, figure?: HTML }.
import { melanger } from "../outils.js";

export const tirer = l => l[Math.floor(Math.random() * l.length)];
export const MAJ = s => s[0].toUpperCase() + s.slice(1);

// la bonne réponse et des fausses (sans doublon) ; « nb » choix en tout ; null si impossible
export function question(enonce, bonne, fausses, explication, extra = {}) {
  const { nb = 4, ...reste } = extra;
  const autres = [...new Set(fausses.map(String))].filter(f => f !== String(bonne) && f !== "");
  const choix = melanger([String(bonne), ...melanger(autres).slice(0, nb - 1)]);
  if (choix.length < nb) return null;
  return { enonce, choix, reponse: choix.indexOf(String(bonne)), explication, cle: null, ...reste };
}

// réessaie tant que la banque ne rend pas une question
export function produire(fabrique, niveau) {
  const n = Math.max(1, Math.min(10, niveau));
  for (let i = 0; i < 60; i++) { const q = fabrique(n); if (q) return q; }
  throw new Error("question impossible à produire");
}

// sorte de question du niveau : table[niveau - 1] est une liste de sortes
export const sorteDu = (table, niveau) => tirer(table[Math.max(1, Math.min(table.length, niveau)) - 1]);
