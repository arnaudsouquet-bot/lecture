// Les banques de questions écrites des nouvelles salles. Chaque banque est aussi un jeu (même identifiant)
// et peut servir aux maîtres du parcours. Vérifiées par : node outils/verifier_banques.mjs
import { produire } from "./commun.js";
import pieges from "./pieges.js";
import vocabulaire from "./vocabulaire.js";
import orthographe from "./orthographe.js";
import fractions from "./fractions.js";
import monnaie from "./monnaie.js";
import codage from "./codage.js";
import { savoir, sciences } from "./savoir.js";
import { comprendre, demander } from "./ia.js";

export const BANQUES = { pieges, vocabulaire, orthographe, fractions, monnaie, codage, savoir, sciences, "ia-comprendre": comprendre, "ia-demander": demander };
export const questionBanque = (cle, niveau) => produire(BANQUES[cle], niveau);
