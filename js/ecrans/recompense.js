// 7 · Récompense : points gagnés, conversion en argent de poche, cagnotte de la semaine.
import { PLAFOND_EUROS, BONUS_FIN_LECTURE_COURTE, PAGES_FORMAT_COURT } from "../config.js";
import { article, dejaLu } from "../articles.js";
import { serieReussie } from "../entrainement.js";
import { annoncesSerie } from "./mission.js";
import { cagnotte, cagnotteSemaine, noterLecture, luAujourdhui } from "../progres.js";
import { session, finirSession, aller, nommer } from "../session.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, esc, euros, compter, confettis, jour, pluriel } from "../outils.js";

export default function recompense(ecran) {
  const s0 = session(), a = article(s0.article);
  // lecture courte finie : bonus de points (compté dans les points de la lecture)
  const bonus = a && a.pages.length <= PAGES_FORMAT_COURT ? BONUS_FIN_LECTURE_COURTE : 0, s = { ...s0, points: s0.points + bonus };
  const avant = cagnotte();
  // [v46] HYPOTHÈSE : un article lu compte comme une série réussie de lecture (un nouvel article, ou le premier du jour)
  const compte = !dejaLu(s.article) || !luAujourdhui();
  const minutes = Math.max(1, Math.round((Date.now() - s.debut) / 60000));
  const entree = { date: jour(), article: s.article, titre: s.titre, points: s.points, bonnes: s.bonnes, total: s.total, minutes, paye: s.paye };

  ecran.innerHTML = `
    <div class="recompense">
      <h1>${esc(nommer("Bravo"))} ! 🎉</h1>
      <div class="etoiles">⭐ <span id="pts">0</span> ${s.points > 1 ? "points" : "point"}</div>
      ${bonus ? `<div class="puce">📖 dont +${bonus} pour avoir lu jusqu'au bout</div>` : ""}
      <div class="euros" id="euros"></div>
      <div class="carte cagnotte" style="width:620px;max-width:100%">
        <div style="display:flex;align-items:center;gap:20px;width:100%">
          <div class="cochon anim-rebond" style="font-size:80px" id="cochon">🐷</div>
          <div style="flex:1">
            <div class="montant" style="font-size:44px" id="cagnotte">${euros(avant)}</div>
            <div class="jauge"><div id="jauge" style="width:${Math.min(100, cagnotteSemaine() / PLAFOND_EUROS * 100)}%"></div></div>
            <div class="jauge-legende"><span>cette semaine</span><span>${PLAFOND_EUROS} €</span></div>
          </div>
        </div>
      </div>
      <div class="resume">
        <span class="puce">📚 ${pluriel(a ? a.mots.length : 3, "nouveau mot", "nouveaux mots")}</span>
        <span class="puce">✅ ${s.bonnes} sur ${s.total}</span>
        <span class="puce">⏱️ ${pluriel(minutes, "minute")} de lecture</span>
      </div>
      <div id="serie"></div>
      <button class="bouton vert" id="fin" style="margin-top:10px">À demain ! 👋</button>
    </div>`;

  // la lecture est notée une seule fois, puis la session est close
  noterLecture(entree).then(finirSession).then(async () => {
    if (compte) $("#serie", ecran).innerHTML = annoncesSerie(await serieReussie("lecture"));
    const nouvelle = cagnotte(), gagne = Math.round((nouvelle - avant) * 100) / 100;
    const txt = $("#euros", ecran);
    if (!s.paye) txt.textContent = "Lecture pour le plaisir : l'argent de poche, c'est une fois par jour.";
    else if (gagne <= 0 && cagnotteSemaine() >= PLAFOND_EUROS) txt.textContent = "Ta cagnotte est déjà pleine cette semaine !";
    else compter(txt, 0, gagne, 1200, v => "= " + euros(v) + " pour ta cagnotte");
    setTimeout(() => {
      compter($("#cagnotte", ecran), avant, nouvelle, 1200, euros);
      $("#jauge", ecran).style.width = Math.min(100, cagnotteSemaine() / PLAFOND_EUROS * 100) + "%";
      if (gagne > 0) {
        const c = $("#cochon", ecran).getBoundingClientRect();
        for (let k = 0; k < 5; k++) {
          const p = document.createElement("div");
          p.className = "piece"; p.textContent = "🪙";
          p.style.left = c.left + 10 + "px"; p.style.top = c.top - 40 + "px"; p.style.animationDelay = k * 0.18 + "s";
          ecran.append(p); setTimeout(() => p.remove(), 2200);
        }
      }
    }, 1300);
    // phrase fixe, enregistrée avec la voix naturelle : les points et les euros sont affichés en grand
    dire(s.paye && gagne > 0 ? PHRASES.recompense : PHRASES.recompensePlaisir);
  });

  compter($("#pts", ecran), 0, s.points, 1200, v => Math.round(v));
  confettis(ecran);
  $("#fin", ecran).onclick = () => aller("accueil");
}
