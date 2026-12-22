// Salles d'entraînement : à quelle salle appartient un jeu, niveau d'une salle, et retour vers la salle d'où l'on vient.
// La salle ouverte est gardée pour la session (sessionStorage) : ce n'est pas une donnée de l'enfant.
import { SALLES } from "./config.js";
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

// [v37] niveau d'un domaine : moyenne des niveaux de ses jeux ; un jeu à moins de 10 niveaux (mémoire) est ramené sur 10
export function niveauSalle(s) {
  const avecNiveaux = s.jeux.map(jeu).filter(j => j && j.niveaux);
  if (!avecNiveaux.length) return 0;
  const moyenne = avecNiveaux.reduce((n, j) => n + (j.niveaux >= 10 ? niveauDe(j.id) : niveauDe(j.id) / j.niveaux * 10), 0) / avecNiveaux.length;
  return Math.max(1, Math.round(moyenne));
}

// où revient un jeu : sa salle (celle ouverte, sinon la sienne), sinon son ancienne section
export function retourJeu(id) {
  const ici = salleCourante();
  const s = ici && ici.jeux.includes(id) ? ici : salleDuJeu(id);
  if (s) { choisirSalle(s.cle); return "salle"; }
  return jeu(id).section;
}
export const nomRetour = () => { const s = salleCourante(); return s ? `◀ ${s.nom}` : "◀ Retour"; };
