// « Qui joue ? » et l'accueil du pays de la licorne. Rien à lire : images et voix.
import { aller, prenom } from "../session.js";
import { direSuite } from "../voix.js";
import { $, $$, esc } from "../outils.js";
import { COULEURS, PHRASES_LIC, ETOILES_PAR_SURPRISE } from "./donnees.js";
import { etat, prenomLicorne, partCouleur, partLettre, couleurEnCours, surprises, SURPRISES } from "./etat.js";
import { licorne, arcEnCiel } from "./dessin.js";

export function qui(ecran) {
  ecran.classList.add("lic");
  ecran.innerHTML = `
    <div class="l-qui">
      <div><button class="l-perso l-ninja" data-vers="accueil" aria-label="Le dojo"><span class="l-emoji">🥷</span></button><div class="l-nom">${esc(prenom())}</div></div>
      <div><button class="l-perso" data-vers="licorne" aria-label="Le pays de la licorne">${licorne(surprises())}</button><div class="l-nom">${esc(prenomLicorne())}</div></div>
    </div>
    <button class="l-rond l-parent" data-vers="parent" aria-label="Espace parent">⚙️</button>`;
  $$("[data-vers]", ecran).forEach(b => b.onclick = () => aller(b.dataset.vers));
}

const JEUX = [
  { route: "lic-syllabes", emoji: "☁️", nom: "Les syllabes", dit: PHRASES_LIC.jeuSyllabes },
  { route: "lic-son", emoji: "👂", nom: "Le premier son", dit: PHRASES_LIC.jeuSon },
  { route: "lic-lettres", emoji: "🔎", nom: "La chasse aux lettres", dit: PHRASES_LIC.jeuLettres },
  { route: "lic-trace", emoji: "✏️", nom: "Le tracé magique", dit: PHRASES_LIC.jeuTrace },
  { route: "lic-rimes", emoji: "🎵", nom: "Les rimes", dit: PHRASES_LIC.jeuRimes },
  { route: "lic-petites", emoji: "Aa", nom: "Les petites lettres", dit: PHRASES_LIC.jeuPetites }
];
// [v54] deuxième page : lire et écrire
const JEUX_2 = [
  { route: "lic-mariage", emoji: "💞", nom: "Les lettres se marient", dit: PHRASES_LIC.jeuMariage },
  { route: "lic-lis", emoji: "👓", nom: "Je lis", dit: PHRASES_LIC.jeuLis },
  { route: "lic-ecris", emoji: "✍️", nom: "J'écris", dit: PHRASES_LIC.jeuEcris },
  { route: "lic-histoires", emoji: "📚", nom: "Les petites histoires", dit: PHRASES_LIC.jeuHistoires },
  { route: "lic-chiffres", emoji: "123", nom: "Les chiffres", dit: PHRASES_LIC.jeuChiffres },
  { route: "lic-prenom", emoji: "🪪", nom: "Mon prénom", dit: PHRASES_LIC.jeuPrenom }
];
let page = 0; // page de jeux ouverte, gardée tant que l'app est ouverte

export function pays(ecran, muet = false) {
  const jeux = page ? JEUX_2 : JEUX;
  const e = etat(), rang = couleurEnCours(), couleur = COULEURS[rang], gagnees = surprises();
  const reste = gagnees.length < SURPRISES.length;
  ecran.classList.add("lic");
  ecran.innerHTML = `
    <div class="l-haut">
      <button class="l-rond" id="l-qui" aria-label="Changer de joueur">👥</button>
      <div class="l-etoiles" aria-label="${e.etoiles} étoiles">${reste
        ? Array.from({ length: ETOILES_PAR_SURPRISE }, (_, i) => `<span class="${i < e.etoiles % ETOILES_PAR_SURPRISE ? "on" : ""}">⭐</span>`).join("") + `<span class="on">🎁</span>`
        : `<span class="on">⭐</span><b>${e.etoiles}</b>`}</div>
      <button class="l-rond hp" id="l-hp" aria-label="Écouter">🔊</button>
    </div>
    <div class="l-ciel">${arcEnCiel(COULEURS.map(partCouleur), couleur.lettres.map(l => ({ nom: l, part: partLettre(l) })), rang)}
      <div class="l-heros">${licorne(gagnees)}</div></div>
    <div class="l-bas-pays"><div class="l-jeux">${jeux.map((j, i) => `<button class="l-jeu" style="--t:${COULEURS[[0, 1, 3, 4, 6, 2][i]].teinte}" data-vers="${j.route}" aria-label="${j.nom}">${j.emoji}</button>`).join("")}</div><button class="l-rond l-fleche-page" id="l-page" aria-label="${page ? "Les premiers jeux" : "D'autres jeux"}">${page ? "⬅️" : "➡️"}</button></div>`;
  $("#l-qui", ecran).onclick = () => aller("qui");
  const boutons = $$("[data-vers]", ecran), hp = $("#l-hp", ecran);
  boutons.forEach(b => b.onclick = () => aller(b.dataset.vers));
  // [v47] chaque jeu est nommé pendant que son bouton s'allume ; au retour d'un jeu, seulement la question
  const presenter = debut => direSuite([{ texte: debut }, ...jeux.map((j, i) => ({ texte: j.dit, mots: [{ el: boutons[i], debut: 0 }] })), ...(page ? [] : [{ texte: PHRASES_LIC.autresJeux, mots: [{ el: $("#l-page", ecran), debut: 0 }] }])], { bouton: hp });
  hp.onclick = () => presenter(PHRASES_LIC.aQuoi);
  $("#l-page", ecran).onclick = () => { page = 1 - page; pays(ecran, true); };
  if (muet) presenter(PHRASES_LIC.aQuoi);
  else if (ecran.dataset.avant.startsWith("lic-")) direSuite([{ texte: PHRASES_LIC.aQuoi }], { bouton: hp });
  else presenter(PHRASES_LIC.bonjour);
}
