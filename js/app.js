// Démarrage de l'app et navigation entre les écrans (#accueil, #lecture…).
import { charger } from "./store.js";
import { chargerArticlesLivres, tousLesArticles, estValide } from "./articles.js";
import { chargerEnregistrements, mettreHorsLigne } from "./enregistrements.js";
import { offrirBonusMiseAJour } from "./progres.js";
import { passerApprendreA10, initialiserNiveauxPayes } from "./jeux.js";
import { brancherPanneauAa, session, aller, estEnRoute, arrive } from "./session.js";
import { noterErreur } from "./store.js";
import { DELAI_DOUBLE_TAP } from "./config.js";
import { taire } from "./voix.js";
import { $ } from "./outils.js";
import accueil from "./ecrans/accueil.js";
import envies, { articlesDuTheme } from "./ecrans/envies.js";
import questionnaire from "./ecrans/questionnaire.js";
import lecture from "./ecrans/lecture.js";
import mots from "./ecrans/mots.js";
import { nombres, questions } from "./ecrans/quiz.js";
import recompense from "./ecrans/recompense.js";
import parent from "./ecrans/parent.js";
import { memoire, reviserMots, paires, definitions, retiens, ecoute, change, simon } from "./ecrans/memoire.js";
import { maths, calcul, problemes, lireNombres, ranger, formes, logique } from "./ecrans/maths.js";
import { apprendre, infinitifs, partages, alphabet, tables, mesures } from "./ecrans/apprendre.js";
import { dojo, duel } from "./ecrans/dojo.js";
import bravo from "./ecrans/bravo.js";
import { entrainement, salle } from "./ecrans/salles.js";
import echoppe from "./ecrans/echoppe.js";
import { ile } from "./ecrans/ile.js";
import { combat } from "./ecrans/combat.js";
import { village } from "./ecrans/village.js";
import { consignes } from "./ecrans/consignes.js";
import { quizEcrit } from "./ecrans/quiz-ecrit.js";
import mission from "./ecrans/mission.js";
import placement from "./ecrans/placement.js";
import { BANQUES } from "./banques/index.js";
import { qui, pays } from "./licorne/ecrans.js";
import { syllabes, premierSon, chasse, trace, rimes, petites } from "./licorne/jeux.js";
import { chiffres, prenom as prenomLic, mariage, jeLis, jEcris, histoires } from "./licorne/jeux2.js";
import { feuille } from "./licorne/feuille.js";

const ECRANS = {
  accueil, envies, articles: articlesDuTheme, questionnaire, lecture, mots, nombres, questions, recompense, parent,
  memoire, reviser: reviserMots, paires, definitions, retiens, ecoute, change, simon,
  maths, calcul, problemes, "lire-nombres": lireNombres, ranger, formes, logique,
  apprendre, infinitifs, partages, alphabet, tables, mesures, dojo, duel, bravo, entrainement, salle, echoppe, magasin: echoppe, ile, parcours: ile, combat, consignes, placement,
  mission, // [v46]
  village, // [v55] les boss devenus des amis
  // [v44] « Qui joue ? » et le pays de la licorne (5 ans)
  qui, licorne: pays, "lic-syllabes": syllabes, "lic-son": premierSon, "lic-lettres": chasse, "lic-trace": trace, "lic-rimes": rimes, "lic-petites": petites,
  "lic-chiffres": chiffres, "lic-prenom": prenomLic, "lic-mariage": mariage, "lic-lis": jeLis, "lic-ecris": jEcris, "lic-histoires": histoires, feuille, // [v54]
  // v28+ : un jeu par banque de questions écrites (même identifiant)
  ...Object.fromEntries(Object.keys(BANQUES).map(cle => [cle, quizEcrit(cle)]))
};
// écrans qui demandent une lecture en cours
const AVEC_SESSION = ["lecture", "mots", "nombres", "questions", "recompense"];

let nettoyer = null, precedente = "";

// [v35] les minuteries posées par un écran sont annulées quand on le quitte :
// plus de jeu, de voix ou de fin de partie qui continue après être parti
const minuteries = new Set(), poser = window.setTimeout.bind(window), annuler = window.clearTimeout.bind(window);
window.setTimeout = (f, ms, ...a) => {
  const id = poser((...x) => { minuteries.delete(id); if (typeof f === "function") f(...x); }, ms, ...a);
  minuteries.add(id);
  return id;
};
window.clearTimeout = id => { minuteries.delete(id); annuler(id); };

// [v43] sauf les touches de Simon (.pad) : la même couleur peut se suivre
// [v35] un double tap ne compte qu'une fois : fins de série, victoires, achats, pouvoirs, réponses
const GARDES = ".bouton, .choix button, .choix-p button, #choix button, [data-k]:not(.pad), [data-c], [data-rep], [data-acheter], [data-pouvoir], [data-equiper], [data-special], [data-case]";
let dernierAppui = null, quandAppui = 0;
document.addEventListener("click", e => {
  if (estEnRoute()) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  const el = e.target.closest && e.target.closest(GARDES);
  if (!el) return;
  const t = performance.now();
  if (el === dernierAppui && t - quandAppui < DELAI_DOUBLE_TAP) { e.stopImmediatePropagation(); e.preventDefault(); return; }
  dernierAppui = el; quandAppui = t;
}, true);

// [v35] journal des erreurs (gardé sur l'iPad, montré dans l'espace parent)
window.addEventListener("error", e => noterErreur("Erreur", e.error || e.message));
window.addEventListener("unhandledrejection", e => noterErreur("Erreur", e.reason));

function afficher() {
  let route = location.hash.slice(1) || "accueil";
  if (!ECRANS[route] || (AVEC_SESSION.includes(route) && !session())) route = "accueil";
  taire();
  minuteries.forEach(annuler); minuteries.clear();
  arrive();
  $("#bulle").classList.remove("visible");
  $("#voile-aa").classList.remove("visible");
  if (nettoyer) { nettoyer(); nettoyer = null; }
  const ecran = document.createElement("section");
  ecran.className = "ecran ecran-" + route;
  ecran.dataset.avant = precedente; precedente = route; // [v44] pour les boutons « Retour »
  $("#app").replaceChildren(ecran);
  scrollTo(0, 0);
  nettoyer = ECRANS[route](ecran) || null;
}

async function demarrer() {
  try {
    await charger();
  } catch (e) {
    $("#app").innerHTML = `<div class="vide">Impossible d'ouvrir les données de l'iPad.<br>${e}</div>`;
    return;
  }
  await offrirBonusMiseAJour();
  await passerApprendreA10();
  await initialiserNiveauxPayes();
  await chargerArticlesLivres();
  await chargerEnregistrements(tousLesArticles().map(a => a.id));
  brancherPanneauAa();
  if (!location.hash) history.replaceState(null, "", "#qui"); // [v44] l'app s'ouvre sur « Qui joue ? »
  window.addEventListener("hashchange", afficher);
  // bouton 🏠 des écrans de lecture : l'article en cours est gardé (« Continue ta lecture »)
  document.addEventListener("click", e => { if (e.target.closest("[data-accueil]")) aller("accueil"); });
  afficher();
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("sw.js");
      await navigator.serviceWorker.ready;
      // enregistrements des articles validés gardés sur l'iPad, en arrière-plan
      mettreHorsLigne(tousLesArticles().filter(a => estValide(a.id)).map(a => a.id));
    } catch (e) { console.warn("Hors ligne indisponible", e); }
  }
}

demarrer();
