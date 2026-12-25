// Les salles à questions écrites (v28+) : énoncé à lire seul (pas de 🔊 ; un mot touché montre ses syllabes),
// 2 à 4 réponses. Premier essai = 1, deuxième = ½ ; après 2 erreurs, la bonne réponse et l'explication s'affichent.
import { QUESTIONS_PAR_SERIE, ETOILES_PAR_REPONSE } from "../config.js";
import { niveauDe, finDeSerie, noterRatee } from "../jeux.js";
import { nomNotion } from "../lecons.js";
import { questionBanque } from "../banques/index.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { entete, brancherRetour, etoile, finir } from "./jeux-commun.js";
import { $, $$, esc, etapes, questionNeuve } from "../outils.js";

// [v38] des réponses longues (« Explique en 3 phrases… ») sur une ou deux colonnes
export const colonnes = choix => { const l = Math.max(...choix.map(c => String(c).length)); return l > 30 ? 1 : l > 14 ? 2 : choix.length; };

export const quizEcrit = id => ecran => {
  const niveau = niveauDe(id) || 1, n = QUESTIONS_PAR_SERIE;
  let i = 0, etoiles = 0, points = 0;
  const vues = new Set();
  function suivante() {
    const q = questionNeuve(() => questionBanque(id, niveau), vues);
    let essais = 0, fini = false;
    ecran.innerHTML = entete(id, `<div class="points-etapes">${etapes(n, i)}</div>`) + `
      <div class="carte enonce-p lisible" id="enonce">${enonceHTML(q.enonce)}</div>
      ${q.figure ? `<div class="figure-q">${q.figure}</div>` : ""}
      <div class="choix-p" style="grid-template-columns:repeat(${colonnes(q.choix)}, 1fr)">${q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("")}</div>
      <div class="retour-p" id="retour-q"></div>
      <div class="bas-lf"><button class="bouton" id="suiv" style="display:none">${i < n - 1 ? "Suivant ▶" : "Terminer ⭐"}</button></div>
      <div class="bulle-syl" id="bulle-syl"></div>`;
    brancherRetour(ecran, id);
    brancherSyllabes($("#enonce", ecran), $("#bulle-syl", ecran));
    const zone = $("#retour-q", ecran);
    $$(".choix-p button", ecran).forEach(b => b.onclick = () => {
      if (fini || b.classList.contains("faux")) return;
      essais++;
      if (+b.dataset.k === q.reponse) {
        fini = true; b.classList.add("juste"); points += essais === 1 ? 1 : 0.5;
        etoiles += ETOILES_PAR_REPONSE; etoile(ecran, etoiles);
        zone.innerHTML = `<div class="message-jeu ok">Bravo ! +${ETOILES_PAR_REPONSE} ⭐</div>`;
        dire(PHRASES.bravo);
      } else if (essais < 2) {
        b.classList.add("faux");
        zone.innerHTML = `<div class="message-jeu non">Pas tout à fait. Relis bien 💪</div>`;
        dire(PHRASES.presque);
      } else {
        fini = true; b.classList.add("faux");
        noterRatee(id, q.enonce, nomNotion(id === "pieges" ? "mots" : id, q));
        $(`.choix-p [data-k="${q.reponse}"]`, ecran).classList.add("juste");
        zone.innerHTML = `<div class="message-jeu non">La bonne réponse est en vert.</div><div class="explication-p lisible">${esc(q.explication)}</div>`;
      }
      if (fini) { $$(".choix-p button", ecran).forEach(x => { x.disabled = true; }); $("#suiv", ecran).style.display = ""; }
    });
    $("#suiv", ecran).onclick = async () => {
      if (i >= n) return; // [v35] double tap
      i++;
      if (i < n) return suivante();
      finir(id, etoiles, await finDeSerie(id, points / n));
    };
  }
  suivante();
};
