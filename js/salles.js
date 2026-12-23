// Salles d'entraînement : à quelle salle appartient un jeu, niveau d'une salle, et retour vers la salle d'où l'on vient.
// La salle ouverte est gardée pour la session (sessionStorage) : ce n'est pas une donnée de l'enfant.
import { SALLES, NIVEAU_MIN, NIVEAU_MAX_DOMAINE } from "./config.js";
import { jeu, niveauDe } from "./jeux.js";

export const salle = cle => SALLES.find(s => s.cle === cle);
export const salleDuJeu = id => SALLES.find(s => s.jeux.includes(id));
export const estOuverte = s => s.jeux.length > 0 || !!(s.liens && s.liens.length) || !!s.duel;

export function salleCourante() {
  try { return salle(sessionStorage.getItem("salle")) || null; } catch { return null; }
}
export function choisirSalle(cle) {
  try { sessionStorage.setItem("salle", cle); } catch { /* navigation privée : retour par défaut */ }
}

// [v37] niveau d'un domaine : moyenne des niveaux de ses jeux
// [v43] un jeu à moins de 10 niveaux (mémoire) est ramené sur l'échelle 3 à 10 : tous les domaines commencent au niveau 3
export function niveauSalle(s) {
  const avecNiveaux = s.jeux.map(jeu).filter(j => j && j.niveaux);
  if (!avecNiveaux.length) return 0;
  const sur10 = j => (j.niveaux >= 10 ? niveauDe(j.id) : NIVEAU_MIN + (niveauDe(j.id) - 1) / Math.max(1, j.niveaux - 1) * (NIVEAU_MAX_DOMAINE - NIVEAU_MIN));
  const moyenne = avecNiveaux.reduce((n, j) => n + sur10(j), 0) / avecNiveaux.length;
  return Math.min(NIVEAU_MAX_DOMAINE, Math.max(NIVEAU_MIN, Math.round(moyenne)));
}

// où revient un jeu : sa salle (celle ouverte, sinon la sienne), sinon son ancienne section
export function retourJeu(id) {
  const ici = salleCourante();
  const s = ici && ici.jeux.includes(id) ? ici : salleDuJeu(id);
  if (s) { choisirSalle(s.cle); return "salle"; }
  return jeu(id).section;
}
export const nomRetour = () => { const s = salleCourante(); return s ? `◀ ${s.nom}` : "◀ Retour"; };
