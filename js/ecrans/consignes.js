// Lis et fais : lis la consigne écrite (jamais lue à voix haute), touche les bonnes formes, puis « J'ai fini ».
// Une consigne réussie du premier coup compte 1, au deuxième essai ½ ; ensuite la solution s'affiche.
import { QUESTIONS_PAR_SERIE, ETOILES_PAR_REPONSE } from "../config.js";
import { niveauDe, finDeSerie } from "../jeux.js";
import { consigne } from "../consignes.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { entete, brancherRetour, etoile, finir } from "./jeux-commun.js";
import { $, $$, etapes } from "../outils.js";

const TEINTES = { rouge: "#d9483b", bleu: "#2f6db5", vert: "#2e9e5b", jaune: "#f2c12e" };
const DESSINS = {
  carre: `<rect x="14" y="14" width="72" height="72" rx="6"/>`,
  rond: `<circle cx="50" cy="50" r="38"/>`,
  triangle: `<path d="M50 10 L90 86 L10 86 Z"/>`,
  coeur: `<path d="M50 88 C 18 64, 6 46, 14 28 C 22 12, 42 12, 50 30 C 58 12, 78 12, 86 28 C 94 46, 82 64, 50 88 Z"/>`,
  etoile: `<path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z"/>`
};
const TEXTE_Y = { triangle: 70, coeur: 54, etoile: 60 };

function formeHTML(it, k) {
  const echelle = it.taille === "petit" ? 0.7 : 1, dec = 50 * (1 - echelle);
  // le nombre n'est pas réduit avec la forme : il reste lisible sur les petites formes
  const y = dec + (TEXTE_Y[it.forme] || 52) * echelle, taille = (it.taille === "petit" ? 26 : 32) - (it.forme === "etoile" || it.forme === "coeur" ? 4 : 0);
  const nombre = it.nombre == null ? "" : `<text x="50" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${taille}"
    font-weight="bold" fill="${it.couleur === "jaune" ? "#2b2b33" : "#fff"}">${it.nombre}</text>`;
  return `<button class="forme-lf" data-k="${k}" aria-label="forme ${k + 1}">
    <svg viewBox="0 0 100 100"><g fill="${TEINTES[it.couleur]}" stroke="#2b2b33" stroke-width="${3 / echelle}" transform="translate(${dec} ${dec}) scale(${echelle})">${DESSINS[it.forme]}</g>${nombre}</svg>
    <span class="rang-lf"></span></button>`;
}

export function consignes(ecran) {
  const id = "consignes", niveau = niveauDe(id) || 1, n = QUESTIONS_PAR_SERIE;
  let i = 0, etoiles = 0, points = 0;

  function manche() {
    const c = consigne(niveau);
    let selection = [], essais = 0, fini = false;
    ecran.innerHTML = entete(id, `<div class="points-etapes">${etapes(n, i)}</div>`) + `
      <div class="carte enonce-p lisible" id="enonce">${enonceHTML(c.enonce)}</div>
      <div class="scene-lf ${c.ligne ? "ligne" : ""}" id="scene">${c.scene.map(formeHTML).join("")}</div>
      <div class="message-jeu" id="msg"></div>
      <div class="bas-lf">
        <button class="bouton clair" id="effacer">↩️ Effacer</button>
        <button class="bouton vert" id="fini">✔ J'ai fini</button>
        <button class="bouton" id="suiv" style="display:none">${i < n - 1 ? "Suivant ▶" : "Terminer ⭐"}</button>
      </div>
      <div class="bulle-syl" id="bulle-syl"></div>`;
    brancherRetour(ecran, id);
    brancherSyllabes($("#enonce", ecran), $("#bulle-syl", ecran));
    const msg = $("#msg", ecran);
    const maj = () => $$(".forme-lf", ecran).forEach(b => {
      const r = selection.indexOf(+b.dataset.k);
      b.classList.toggle("choisie", r >= 0);
      $(".rang-lf", b).textContent = r >= 0 && c.ordre ? r + 1 : r >= 0 ? "✓" : "";
    });
    $$(".forme-lf", ecran).forEach(b => b.onclick = () => {
      if (fini) return;
      const k = +b.dataset.k;
      selection = selection.includes(k) ? selection.filter(x => x !== k) : [...selection, k];
      msg.textContent = ""; maj();
    });
    $("#effacer", ecran).onclick = () => { if (!fini) { selection = []; maj(); } };
    $("#fini", ecran).onclick = () => {
      if (fini) return;
      if (!selection.length) { msg.className = "message-jeu non"; msg.textContent = "Touche d'abord des formes, puis « J'ai fini »."; return; }
      essais++;
      if (c.valide(selection)) {
        fini = true; points += essais === 1 ? 1 : 0.5;
        etoiles += ETOILES_PAR_REPONSE; etoile(ecran, etoiles);
        $$(".forme-lf.choisie", ecran).forEach(b => b.classList.add("juste"));
        msg.className = "message-jeu ok"; msg.textContent = `Bravo ! +${ETOILES_PAR_REPONSE} ⭐`;
        dire(PHRASES.bravo);
      } else if (essais < 2) {
        selection = []; maj();
        msg.className = "message-jeu non"; msg.textContent = "Pas tout à fait. Relis bien la consigne 💪";
        dire(PHRASES.presque);
      } else {
        fini = true; selection = []; maj();
        c.solution.forEach((k, r) => { const b = $(`.forme-lf[data-k="${k}"]`, ecran); b.classList.add("solution"); if (c.ordre) $(".rang-lf", b).textContent = r + 1; });
        msg.className = "message-jeu non"; msg.textContent = "Voici ce qu'il fallait toucher (en vert).";
      }
      if (fini) { $("#fini", ecran).style.display = "none"; $("#effacer", ecran).style.display = "none"; $("#suiv", ecran).style.display = ""; }
    };
    $("#suiv", ecran).onclick = async () => {
      if (i >= n) return; // [v35] double tap
      i++;
      if (i < n) return manche();
      finir(id, etoiles, await finDeSerie(id, points / n));
    };
  }
  manche();
}
