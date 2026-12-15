// Démarrage de l'app et navigation entre les écrans (#accueil, #lecture…).
import { charger } from "./store.js";
import { chargerArticlesLivres, tousLesArticles, estValide } from "./articles.js";
import { chargerEnregistrements, mettreHorsLigne } from "./enregistrements.js";
import { offrirBonusMiseAJour } from "./progres.js";
import { passerApprendreA10, initialiserNiveauxPayes } from "./jeux.js";
import { brancherPanneauAa, session, aller } from "./session.js";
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
import { parcours, combat } from "./ecrans/parcours.js";
import { consignes } from "./ecrans/consignes.js";
import { quizEcrit } from "./ecrans/quiz-ecrit.js";
import { BANQUES } from "./banques/index.js";

const ECRANS = {
  accueil, envies, articles: articlesDuTheme, questionnaire, lecture, mots, nombres, questions, recompense, parent,
  memoire, reviser: reviserMots, paires, definitions, retiens, ecoute, change, simon,
  maths, calcul, problemes, "lire-nombres": lireNombres, ranger, formes, logique,
  apprendre, infinitifs, partages, alphabet, tables, mesures, dojo, duel, bravo, entrainement, salle, echoppe, parcours, combat, consignes,
  // v28+ : un jeu par banque de questions écrites (même identifiant)
  ...Object.fromEntries(Object.keys(BANQUES).map(cle => [cle, quizEcrit(cle)]))
};
// écrans qui demandent une lecture en cours
const AVEC_SESSION = ["lecture", "mots", "nombres", "questions", "recompense"];

let nettoyer = null;

function afficher() {
  let route = location.hash.slice(1) || "accueil";
  if (!ECRANS[route] || (AVEC_SESSION.includes(route) && !session())) route = "accueil";
  taire();
  $("#bulle").classList.remove("visible");
  $("#voile-aa").classList.remove("visible");
  if (nettoyer) { nettoyer(); nettoyer = null; }
  const ecran = document.createElement("section");
  ecran.className = "ecran ecran-" + route;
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
