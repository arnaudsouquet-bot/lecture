// « Qui joue ? » et l'accueil du pays de la licorne. Rien à lire : images et voix.
import { aller, prenom } from "../session.js";
import { dire } from "../voix.js";
import { $, $$, esc } from "../outils.js";
import { COULEURS, PHRASES_LIC, ETOILES_PAR_SURPRISE } from "./donnees.js";
import { etat, prenomLicorne, partCouleur, partLettre, surprises, SURPRISES } from "./etat.js";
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
  { route: "lic-syllabes", emoji: "☁️", nom: "Les syllabes" },
  { route: "lic-son", emoji: "👂", nom: "Le premier son" },
  { route: "lic-lettres", emoji: "🔎", nom: "La chasse aux lettres" },
  { route: "lic-trace", emoji: "✏️", nom: "Le tracé magique" }
];

export function pays(ecran) {
  const e = etat(), rouge = COULEURS[0], gagnees = surprises();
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
    <div class="l-ciel">${arcEnCiel(COULEURS.map(partCouleur), rouge.lettres.map(l => ({ nom: l, part: partLettre(l) })))}
      <div class="l-heros">${licorne(gagnees)}</div></div>
    <div class="l-jeux">${JEUX.map((j, i) => `<button class="l-jeu" style="--t:${COULEURS[[0, 1, 3, 4][i]].teinte}" data-vers="${j.route}" aria-label="${j.nom}">${j.emoji}</button>`).join("")}</div>`;
  $("#l-qui", ecran).onclick = () => aller("qui");
  $("#l-hp", ecran).onclick = ev => dire(PHRASES_LIC.bonjour, { bouton: ev.currentTarget });
  $$("[data-vers]", ecran).forEach(b => b.onclick = () => aller(b.dataset.vers));
  dire(PHRASES_LIC.bonjour, { bouton: $("#l-hp", ecran) });
}
