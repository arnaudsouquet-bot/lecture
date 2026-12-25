// Le parcours du combattant : étape en cours, ninjas d'entraînement battus, bandeaux, vies et pouvoirs utilisés.
// Clé « parcours » sur l'iPad (dans l'export). Les vies et le sac de pouvoirs sont ceux de l'échoppe (clé « echoppe »).
import { lire, ecrire } from "./store.js";
import { MAITRES, PARCOURS } from "./config.js";
import { etatEchoppe } from "./jeux.js";
import { gagnerArgent } from "./progres.js";
import { specialitePrete } from "./parcours-questions.js";

const DEFAUT = { etape: 1, ninjas: 0, bandeaux: [] };
export const etatParcours = () => ({ ...DEFAUT, ...lire("parcours", {}) });
const enregistrer = champs => ecrire("parcours", { ...etatParcours(), ...champs });

export const maitre = etape => MAITRES[etape - 1];
export const fini = () => etatParcours().etape > MAITRES.length;
// une étape se joue si sa spécialité a ses questions (les autres arrivent avec leurs salles)
export const etapePrete = etape => !!maitre(etape) && specialitePrete(maitre(etape).specialite);
export const niveauEtape = etape => Math.min(10, PARCOURS.niveauDepart + etape - 1);

export async function ninjaBattu() {
  const p = etatParcours();
  await enregistrer({ ninjas: Math.min(PARCOURS.ninjasParEtape, p.ninjas + 1) });
}

// le maître est battu : bandeau, étape suivante, argent (dans le plafond de la semaine)
export async function maitreBattu() {
  const p = etatParcours(), m = maitre(p.etape);
  if (!m) return { euros: 0, bandeau: maitre(MAITRES.length).bandeau }; // [v35] déjà tous battus
  const euros = await gagnerArgent({ jeu: "maitre", niveau: p.etape }, PARCOURS.eurosMaitre(p.etape));
  await enregistrer({ etape: p.etape + 1, ninjas: 0, bandeaux: [...p.bandeaux, p.etape] });
  return { euros, bandeau: m.bandeau };
}

/* ---------- vies et pouvoirs (stock de l'échoppe) ---------- */

export const vies = () => etatEchoppe().vies;
export async function perdreVie() {
  const e = etatEchoppe();
  e.vies = Math.max(0, e.vies - 1);
  await ecrire("echoppe", e);
  return e.vies;
}
export async function utiliserPouvoir(cle) {
  const e = etatEchoppe();
  if (!(e.sac[cle] > 0)) return false;
  e.sac = { ...e.sac, [cle]: e.sac[cle] - 1 };
  if ((e.trouves || {})[cle] > 0) e.trouves = { ...e.trouves, [cle]: e.trouves[cle] - 1 }; // [v50] un objet trouvé part en premier
  await ecrire("echoppe", e);
  return true;
}
