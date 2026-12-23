// Test de placement [Arnaud 2026-12-22, PLAN-V2.md v36] : 8 questions écrites, sans chrono, une seule réponse par question,
// pour trouver le niveau de départ de chaque domaine. Il ne fait jamais descendre un niveau déjà atteint.
import { PLACEMENT, NIVEAU_MIN } from "../config.js";
import { appliquerPlacement, terminer } from "../jeux.js";
import { questionBanque, BANQUES } from "../banques/index.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { aller } from "../session.js";
import { $, $$, esc, etapes, melangerChoix, confettis } from "../outils.js";

const tirerQuestion = (source, niveau) => melangerChoix(source in BANQUES ? questionBanque(source, niveau) : questionDe(source, niveau));

export default function placement(ecran) {
  // ordre : une question de chaque domaine, puis la deuxième de chaque domaine
  const tours = [0, 1].flatMap(k => PLACEMENT.domaines.map(d => ({ d, source: d.questions[k], k })));
  const niveaux = Object.fromEntries(PLACEMENT.domaines.map(d => [d.cle, PLACEMENT.depart]));
  const resultats = {};
  let i = 0;

  function intro() {
    ecran.innerHTML = `
      <div class="entete"><h1>🎯 Le test de placement</h1>
        <div class="droite"><button class="bouton clair petit" id="retour">◀ Le Dojo</button></div></div>
      <div class="carte lisible" style="max-width:760px;margin:30px auto;font-size:26px;text-align:center">
        <p><b>${tours.length} questions</b> pour trouver ton niveau de départ.</p>
        <p>Pas de chrono. Prends ton temps et lis bien.</p>
        <p>Si tu ne sais pas, ce n'est pas grave : le jeu s'adapte.</p>
        <button class="bouton vert" id="go" style="margin-top:20px">C'est parti ▶</button>
      </div>`;
    $("#retour", ecran).onclick = () => aller("accueil");
    $("#go", ecran).onclick = question;
    dire(PHRASES.placementIntro);
  }

  function question() {
    const { d, source, k } = tours[i], niveau = niveaux[d.cle], q = tirerQuestion(source, niveau);
    ecran.innerHTML = `
      <div class="entete"><h1>🎯 Question ${i + 1} sur ${tours.length}</h1>
        <div class="droite"><span class="puce">${esc(d.nom)}</span><div class="points-etapes">${etapes(tours.length, i)}</div></div></div>
      <div class="carte enonce-p lisible" id="enonce">${enonceHTML(q.enonce)}</div>
      ${q.figure ? `<div class="figure-q">${q.figure}</div>` : ""}
      <div class="choix-p" style="grid-template-columns:repeat(${colonnes(q.choix)}, 1fr)">${q.choix.map((c, n) => `<button data-k="${n}">${esc(c)}</button>`).join("")}</div>
      <div class="retour-p" id="retour-q"></div>
      <div class="bas-lf"><button class="bouton" id="suiv" style="display:none">${i < tours.length - 1 ? "Suivant ▶" : "Mon résultat ⭐"}</button></div>
      <div class="bulle-syl" id="bulle-syl"></div>`;
    brancherSyllabes($("#enonce", ecran), $("#bulle-syl", ecran));
    let repondu = false;
    $$(".choix-p button", ecran).forEach(b => b.onclick = () => {
      if (repondu) return;
      repondu = true;
      const juste = +b.dataset.k === q.reponse;
      $$(".choix-p button", ecran).forEach(x => { x.disabled = true; });
      b.classList.add(juste ? "juste" : "faux");
      if (!juste) $(`.choix-p [data-k="${q.reponse}"]`, ecran).classList.add("juste");
      $("#retour-q", ecran).innerHTML = `<div class="message-jeu ${juste ? "ok" : "non"}">${juste ? "Bravo !" : "La bonne réponse est en vert."}</div>`;
      // 1re question réussie : la 2e est plus dure ; ratée : plus facile. Le résultat est le niveau de la 2e, moins 1 si elle est ratée.
      if (k === 0) niveaux[d.cle] = Math.max(NIVEAU_MIN, niveau + (juste ? 1 : -1));
      else resultats[d.cle] = Math.max(NIVEAU_MIN, juste ? niveau : niveau - 1);
      $("#suiv", ecran).style.display = "";
    });
    $("#suiv", ecran).onclick = () => { if (!repondu || i >= tours.length) return; i++; if (i < tours.length) question(); else fin(); };
  }

  async function fin() {
    await appliquerPlacement(resultats);
    await terminer(PLACEMENT.etoiles, "accueil");
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Test fini ! 🎯</h1>
        <div class="gros">⭐ +${PLACEMENT.etoiles} étoiles</div>
        <div class="carte lisible" style="font-size:24px;min-width:420px">
          ${PLACEMENT.domaines.map(d => `<div class="ligne"><span>${esc(d.nom)}</span><b>niveau ${resultats[d.cle]}</b></div>`).join("")}
        </div>
        <p class="lisible" style="font-size:22px;max-width:720px;text-align:center">Tes jeux commencent à ces niveaux. Ils montent ou descendent ensuite selon tes réussites.</p>
        <button class="bouton vert" id="dojo">🥷 Le Dojo</button>
      </div>`;
    confettis(ecran, 80);
    dire(PHRASES.placementFin);
    $("#dojo", ecran).onclick = () => aller("accueil");
  }

  intro();
}
