// Accueil = le Dojo [Arnaud 2026-12-15] : cagnotte, étoiles, deux portes (salle d'entraînement, parcours du combattant)
// et les raccourcis du jour. Les anciennes entrées Mémoire, Mathématique, Apprendre sont rangées dans les salles.
import { PLAFOND_EUROS } from "../config.js";
import { cagnotte as maCagnotte, cagnotteSemaine, serie, luAujourdhui, motsAReviser } from "../progres.js";
import { etat, badgesGagnes, soldeEtoiles, etatEchoppe } from "../jeux.js";
import { SALLES } from "../config.js";
import { tuileDomaine, brancherDomaines } from "./salles.js";
import { ouvrirMagasin } from "./echoppe.js";
import { choisirSalle } from "../salles.js";
import { etatIle, totalBattus, TOTAL_BOSS } from "../ile.js";
import { ECHOPPE } from "../config.js";
import { souhait } from "../equipement.js";
import { etatMission } from "../entrainement.js";
import { points } from "./mission.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { session, aller, nommer } from "../session.js";
import { $, esc, euros, compter, dateLongue, pluriel } from "../outils.js";

const ETAPES_LECTURE = ["lecture", "mots", "nombres", "questions", "recompense"];

export default function accueil(ecran) {
  const cagnotte = maCagnotte(), semaine = cagnotteSemaine(), s = session(), jours = serie();
  const enCours = s && ETAPES_LECTURE.includes(s.etape);
  const etatLecture = enCours ? "Continue ta lecture" : luAujourdhui() ? "✅ Lu aujourd'hui" : "Ton article t'attend";
  const aRevoir = motsAReviser([], Infinity).length;
  const battus = totalBattus(etatIle()), vies = etatEchoppe().vies;
  const mission = etatMission(), voulu = souhait(); // [v52] l'objet qu'il veut acheter
  const badges = badgesGagnes().slice(-3).map(b => b.emoji).join(" ");

  ecran.innerHTML = `
    <div class="entete">
      <h1><span class="anim-balance" style="display:inline-block">🥷</span> Le Dojo</h1>
      <div class="droite">
        <button class="puce" id="qui-joue" aria-label="Changer de joueur">👥</button>
        <span class="puce">${esc(nommer("Bonjour"))} !</span>
        ${jours ? `<span class="puce">🔥 ${pluriel(jours, "jour")} de suite</span>` : ""}
        <span class="puce">❤️ ${vies} / ${ECHOPPE.viesMax}</span>
        <span class="puce">${dateLongue()}</span>
      </div>
    </div>
    <div class="bandeau">
      <div class="carte bandeau-cagnotte">
        <span style="font-size:48px">🐷</span>
        <div><div class="leg">Ma cagnotte</div><div class="montant-mini" id="montant">0,00 €</div></div>
        <div class="jauge" title="Gagné cette semaine"><div id="jauge"></div></div>
        <span class="leg">${PLAFOND_EUROS} € / semaine</span>
      </div>
      <div class="carte bandeau-etoiles">
        <span style="font-size:44px">⭐</span>
        <div><div class="leg">Mes étoiles à dépenser</div><div class="nb-etoiles">${soldeEtoiles()}</div></div>
        <div class="badges-mini" title="Mes badges">${badges}</div>
      </div>
    </div>
    <div class="dojo-v2">
      <div class="salles domaines">${SALLES.map(s => tuileDomaine(s, mission.domaines.includes(s.cle))).join("")}</div>
      <div class="dojo-cote">
        <button class="porte-mini parcours" id="parcours">
          <span class="emo">🗺️</span><span class="nom">La grande carte</span>
          <span class="gain">${TOTAL_BOSS} boss à battre. Battus, ils deviennent tes amis !</span>
          <span class="etat ${vies ? "" : "ferme"}">${vies ? `❤️ ${vies} / ${ECHOPPE.viesMax} · ${battus} battu${battus > 1 ? "s" : ""}` : "Plus de vies : carte fermée"}</span>
        </button>
        <button class="porte-mini" id="r-echoppe">
          <span class="emo">🏮</span><span class="nom">Le magasin</span><span class="gain">${voulu ? `${voulu.emoji} ${esc(voulu.nom)} : ${voulu.manque ? `encore ⭐ ${voulu.manque}` : "tu peux l'acheter !"}` : "Vies, pouvoirs, accessoires"}</span>
        </button>
        <div class="porte-mini ferme-ia" id="assistant-ia"><span class="emo">🔒</span><span class="nom">Mon assistant IA</span><span class="gain">Bientôt, avec l'accord des parents</span></div>
      </div>
    </div>
    <div class="raccourcis">
      <span class="leg">Du jour :</span>
      <button class="raccourci mission ${mission.coffres ? "prete" : ""}" id="r-mission">🎁 ${mission.coffres ? "Ouvre ton coffre !" : `Mission ${points(mission.domaines.length)}`}</button>
      ${etat().placement ? "" : `<button class="raccourci sombre" id="r-placement">🎯 Le test de placement</button>`}
      <button class="raccourci" id="r-lecture">📚 ${etatLecture}</button>
      ${aRevoir ? `<button class="raccourci" id="r-mots">🔁 ${pluriel(aRevoir, "mot")} à revoir</button>` : ""}
      ${battus ? `<button class="raccourci" id="r-amis">🐾 Mes amis</button>` : ""}
      <button class="raccourci" id="r-duel">⚔️ Duel des tables</button>
    </div>
    <button class="engrenage" id="engrenage" aria-label="Espace parent (3 appuis rapides)">⚙️</button>`;

  brancherDomaines(ecran);
  $("#parcours", ecran).onclick = () => aller("ile");
  $("#r-lecture", ecran).onclick = () => { choisirSalle("lecture"); aller("envies"); };
  if (aRevoir) $("#r-mots", ecran).onclick = () => { choisirSalle("memoire"); aller("reviser"); };
  $("#r-duel", ecran).onclick = () => aller("dojo");
  if (battus) $("#r-amis", ecran).onclick = () => aller("village");
  $("#r-mission", ecran).onclick = () => aller("mission");
  $("#qui-joue", ecran).onclick = () => aller("qui");
  $("#r-echoppe", ecran).onclick = () => ouvrirMagasin("accessoires"); // « ◀ Retour » revient ici
  $("#assistant-ia", ecran).onclick = () => aller("parent"); // le cadenas mène à l'espace parent (protégé)
  if ($("#r-placement", ecran)) $("#r-placement", ecran).onclick = () => aller("placement");
  compter($("#montant", ecran), 0, cagnotte, 1400, euros);
  requestAnimationFrame(() => requestAnimationFrame(() => { $("#jauge", ecran).style.width = Math.min(100, semaine / PLAFOND_EUROS * 100) + "%"; }));

  // espace parent : 3 appuis rapides sur ⚙️, ou un appui long d'une seconde
  // (sur iPad, l'appui long peut être interrompu par le système : les 3 appuis marchent toujours)
  const g = $("#engrenage", ecran);
  let minuteur = null, appuis = [];
  const ouvrir = () => { clearTimeout(minuteur); g.classList.remove("appui"); aller("parent"); };
  g.addEventListener("pointerdown", e => {
    e.preventDefault();
    g.classList.add("appui");
    clearTimeout(minuteur);
    minuteur = setTimeout(ouvrir, 1000);
    const t = Date.now();
    appuis = [...appuis.filter(x => t - x < 1500), t];
    if (appuis.length >= 3) ouvrir();
  });
  ["pointerup", "pointercancel"].forEach(t => g.addEventListener(t, () => { clearTimeout(minuteur); g.classList.remove("appui"); }));
  g.addEventListener("contextmenu", e => e.preventDefault());
}
