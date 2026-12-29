// [v46] La mission du jour (3 séries réussies dans 3 domaines différents), son coffre, et les annonces de fin de série.
import { MISSION, SALLES, MATERIAUX } from "../config.js";
import { etatMission, pouvoirsDuCoffre, ouvrirCoffre, bossVise } from "../entrainement.js";
import { bossActuel, region } from "../ile.js";
import { salle } from "../salles.js";
import { etatEchoppe } from "../jeux.js";
import { tuileDomaine, brancherDomaines } from "./salles.js";
import { voirBoss } from "./ile.js";
import { aller } from "../session.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, confettis } from "../outils.js";

export const points = n => `<span class="points-mission">${Array.from({ length: MISSION.domaines }, (_, i) => `<i class="${i < n ? "ok" : ""}"></i>`).join("")}</span>`;

// ce que la série réussie vient d'apporter (écrans « bravo » et victoire d'un duel) : trois cartes au plus
export function annoncesSerie(s) {
  if (!s) return "";
  const nom = salle(s.salle).nom, un = s.ouverts[0], deux = s.avances[0], cartes = [];
  if (un) cartes.push(["🔓", `Le sceau est brisé : ${esc(s.ouverts.map(b => b.nom).join(", "))} !`, "Tu peux le combattre."]);
  else if (deux) cartes.push(["🔒", `${esc(deux.boss.nom)} : sceau ${deux.faites} sur ${deux.requis}`, `Encore ${deux.requis - deux.faites} leçon ou série pour le combattre.`]);
  else if (s.force) cartes.push(["💪", "+1 force !", `Les boss de « ${esc(nom)} » ont un coup de moins.`]);
  const mat = MATERIAUX[s.salle];
  if (mat) cartes.push([mat.emoji, `+${s.nMateriau} ${mat.nom}`, "Pour la forge du magasin."]);
  if (s.coffre) cartes.push(["🎁", "Mission réussie !", "Un coffre t'attend."]);
  else if (s.nouveau) cartes.push(["🎁", `Mission du jour ${points(s.faits)}`, `Encore ${MISSION.domaines - s.faits} dans un autre domaine.`]);
  return cartes.map(([emo, titre, texte]) => `<div class="carte annonce"><span class="emo anim-rebond">${emo}</span><div><b>${titre}</b><br><span class="petit-gris">${texte}</span></div></div>`).join("");
}
// boutons qui vont avec : ouvrir le coffre, retourner au boss
function bossDe(s) {
  if (!s) return null;
  const vise = bossVise() && bossActuel(bossVise()), ici = vise && region(vise.region).salle === s.salle;
  if (s.ouverts.length) return (ici && s.ouverts.find(b => b.id === vise.id)) || s.ouverts[0]; // celui dont le sceau vient de s'ouvrir
  return ici ? vise : null;
}
export function boutonsSerie(s) {
  const b = bossDe(s);
  return `${s && s.coffre ? `<button class="bouton jaune" id="coffre-mission">🎁 Ouvrir le coffre</button>` : ""}${b ? `<button class="bouton rouge" id="vers-boss">${b.emoji} Voir le boss</button>` : ""}`;
}
export function brancherSerie(ecran, s) {
  const b = bossDe(s);
  if ($("#coffre-mission", ecran)) $("#coffre-mission", ecran).onclick = () => aller("mission");
  if ($("#vers-boss", ecran)) $("#vers-boss", ecran).onclick = () => { voirBoss(b.id); aller("ile"); };
}

export default function mission(ecran) {
  const m = etatMission();
  const entete = `<div class="entete"><h1>🎁 La mission du jour</h1><div class="droite"><button class="bouton clair petit" id="retour">◀ Le Dojo</button></div></div>`;
  if (m.coffres) coffre(); else domaines();
  $("#retour", ecran).onclick = () => aller("accueil");

  function domaines() {
    const n = m.domaines.length, finie = n >= MISSION.domaines;
    ecran.innerHTML = `${entete}
      <div class="carte mission-tete">${points(n)}<div class="lisible">${finie ? "Mission réussie ! La prochaine arrive demain." : `Réussis une leçon ou une série dans ${MISSION.domaines} domaines différents. Tu gagnes un coffre.`}</div></div>
      <div class="salles domaines">${SALLES.map(s => tuileDomaine(s, m.domaines.includes(s.cle))).join("")}</div>`;
    brancherDomaines(ecran);
  }

  function coffre() {
    const choix = pouvoirsDuCoffre(), sac = etatEchoppe().sac;
    ecran.innerHTML = `${entete}
      <div class="carte mission-tete"><span class="emo-evt anim-rebond">🎁</span><div class="lisible">${choix.length ? "Ton coffre est ouvert. Choisis un pouvoir." : "Ton sac est plein. Le coffre donne des étoiles."}</div></div>
      ${choix.length ? `<div class="pouvoirs">${choix.map(p => `<div class="pouvoir">
        <button class="hp petit-hp" data-dire="${p.effet}" aria-label="Écouter">🔊</button>
        <span class="emo">${p.emoji}</span><span class="nom">${esc(p.nom)}</span><span class="effet">${esc(PHRASES[p.effet])}</span>
        <span class="stock">Dans ton sac : ${sac[p.cle] || 0}</span><button class="bouton jaune" data-prendre="${p.cle}">Je prends</button></div>`).join("")}</div>`
        : `<div style="text-align:center"><button class="bouton jaune" data-prendre="">⭐ +${MISSION.etoiles}</button></div>`}`;
    dire(PHRASES.coffre);
    $$("[data-dire]", ecran).forEach(b => b.onclick = () => dire(PHRASES[b.dataset.dire], { bouton: b }));
    let pris = false; // un coffre ne donne qu'une chose, même avec deux doigts
    $$("[data-prendre]", ecran).forEach(b => b.onclick = async () => {
      if (pris) return; pris = true;
      const p = choix.find(x => x.cle === b.dataset.prendre);
      await ouvrirCoffre(b.dataset.prendre || null);
      if (!b.isConnected) return;
      ecran.innerHTML = `<div class="bravo"><h1>🎁 C'est à toi !</h1><div class="gros">${p ? `${p.emoji} ${esc(p.nom)}` : `⭐ +${MISSION.etoiles}`}</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center"><button class="bouton clair" id="accueil">🏠 Le Dojo</button><button class="bouton vert" id="ile">🗺️ La carte</button></div></div>`;
      confettis(ecran, 80);
      $("#accueil", ecran).onclick = () => aller("accueil");
      $("#ile", ecran).onclick = () => aller("ile");
    });
  }
}
