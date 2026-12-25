// [v51, PLAN-CARTE.md étape C3] Le ciel du jour : chaque matin, un bonus ou un malus, le même toute la journée et sur toutes les îles.
// Un malus se casse avec une leçon réussie ; il finit de toute façon le lendemain.
// [Arnaud 2026-12-25] Il ne touche jamais la cagnotte, les niveaux, les étoiles ni les objets achetés.
// Clé « ile », champ « ciel » : { jour, vu, casse, pris }.
import { CIELS, SALLES } from "./config.js";
import { lire, ecrire } from "./store.js";
import { jour } from "./outils.js";

const hasardDuJour = (j, sel) => { let h = 7; for (const c of j + sel) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };

export function cielDuJour() {
  const j = jour(), garde = lire("ile", {}).ciel || {}, etat = garde.jour === j ? garde : { jour: j };
  // 6 jours sur 10 en moyenne : un bonus
  const liste = CIELS.filter(c => c.bonus === hasardDuJour(j, "signe") % 10 < 6), c = liste[hasardDuJour(j, "ciel") % liste.length];
  const salle = SALLES[hasardDuJour(j, "salle") % SALLES.length];
  return { ...c, salle, texte: c.texte.replace("{domaine}", salle.nom), ...etat };
}
const garder = champs => { const { jour: j, vu, casse, pris } = cielDuJour(); return ecrire("ile", { ...lire("ile", {}), ciel: { jour: j, vu, casse, pris, ...champs } }); };
export const cielVu = () => garder({ vu: true });
export const cielPris = () => garder({ vu: true, pris: true });
export const actif = cle => { const c = cielDuJour(); return c.cle === cle && !c.casse; };
// une leçon réussie casse le malus du jour ; rend le ciel cassé, ou null
export async function casserMalus() {
  const c = cielDuJour();
  if (c.bonus || c.casse) return null;
  await garder({ vu: true, casse: true });
  return c;
}
