// [v40-v41] Le combat contre un maître de l'île (maquette Combat).
// Bonne réponse : ton ninja frappe. Erreur : le maître contre-attaque et tu perds une vie, sauf si tu pares.
// Chaque bonne réponse d'affilée remplit l'énergie (combo) ; l'énergie lance des coups spéciaux.
// De temps en temps, le maître prépare son coup spécial : s'il touche, il coûte 2 vies (HYPOTHÈSE), une bonne réponse l'esquive.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊 ; seuls de courts cris de combat sont dits.
import { ILE, ECHOPPE, COMBAT } from "../config.js";
import { terminer, etatEchoppe, equipes, noterRatee } from "../jeux.js";
import { perdreVie, utiliserPouvoir } from "../parcours.js";
import { maitreIle, maitreIleBattu, region, etatIle } from "../ile.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { aller } from "../session.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, confettis, melangerChoix, questionNeuve } from "../outils.js";

let maitreChoisi = null;
// « Le Golem » → « le Golem » au milieu d'une phrase
const milieu = nom => nom.replace(/^(Le|La|Les|L')/, a => a.toLowerCase());
const Maj = t => t[0].toUpperCase() + t.slice(1);
export const choisirMaitre = id => { maitreChoisi = id; };
const coeurs = n => Array.from({ length: ECHOPPE.viesMax }, (_, k) => (k < n ? "❤️" : "🤍")).join("");

export function combat(ecran) {
  const m = maitreChoisi && maitreIle(maitreChoisi);
  if (!m || etatEchoppe().vies <= 0) { aller("ile"); return; }
  const dejaBattu = etatIle().battus.includes(m.id); // [v42] on peut le redéfier, sans argent
  const r = region(m.region), niveau = Math.min(10, m.niveau), coupsMax = m.niveau + ILE.coupsEnPlus;
  const eq = equipes(), nomsEq = eq.map(c => ECHOPPE.accessoires.find(a => a.cle === c)).filter(Boolean);
  let coups = coupsMax, combo = 0, energie = 0, etoiles = 0, nbQ = 0, pouvoirsUtilises = 0;
  let parades = eq.includes("casque") ? 1 : 0, sabreFeu = false, premierCoup = eq.includes("sabre-argent"), armure = eq.includes("armure");
  let special = "attente", tourSpecial = COMBAT.specialTous; // "attente" → "prepare" (annoncé) → frappe à la réponse suivante
  let q = null, repondu = false;
  const dejaVus = new Set();

  ecran.innerHTML = `
    <div class="entete">
      <h1>⚔️ ${esc(m.nom)}</h1>
      <div class="droite"><span class="puce">${esc(r.nom)} · niveau ${m.niveau}</span><button class="bouton clair petit" id="retour">◀ La carte</button></div>
    </div>
    <div class="combat-v2">
      <div class="arene arene-p">
        <div class="combattant heros"><div class="emo-combat" id="heros">🥷</div><div class="portes-combat">${nomsEq.map(a => a.emoji).join("")}</div><div class="nom-combat">Toi</div>
          <div class="petit-gris">${esc(nomsEq.map(a => a.nom).join(" · ")) || "Sans accessoire"}</div>
          <div class="coeurs-p" id="vies"></div></div>
        <div class="etats-p" id="etats"></div>
        <div class="combattant adversaire"><div class="emo-combat" id="adv">${m.emoji}</div><div class="nom-combat">${esc(m.nom)} · niveau ${m.niveau}</div>
          <div class="pv" id="pv"></div><div class="petit-gris" id="reste"></div></div>
      </div>
      <div class="annonce-combat" id="annonce"></div>
      <div class="carte enonce-p lisible" id="enonce"></div>
      <div class="figure-q" id="figure"></div>
      <div class="choix-p" id="choix"></div>
      <div class="retour-p" id="retour-q"></div>
      <div class="barre-combat">
        <div class="carte energie"><div class="leg">Énergie du ninja</div><div class="jauge-energie" id="energie"></div>
          <div class="petit-gris">Chaque bonne réponse d'affilée la remplit.</div></div>
        <div class="carte speciaux"><div class="leg">Coups spéciaux</div><div id="speciaux"></div></div>
        <div class="carte sac-combat"><div class="leg">Pouvoirs</div><div id="pouvoirs"></div></div>
      </div>
      <p class="petit-gris" style="text-align:center">Bonne réponse : ton ninja frappe. Erreur : le maître contre-attaque et tu perds une vie, sauf si tu pares.</p>
    </div>
    <div class="bulle-syl" id="bulle-syl"></div>`;
  $("#retour", ecran).onclick = () => aller("ile");
  const adv = $("#adv", ecran), heros = $("#heros", ecran), bulle = $("#bulle-syl", ecran);
  const rejouer = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

  function maj() {
    $("#pv", ecran).innerHTML = Array.from({ length: coupsMax }, (_, i) => `<span class="${i < coups ? "plein" : ""}"></span>`).join("");
    $("#reste", ecran).textContent = `Encore ${coups} coup${coups > 1 ? "s" : ""} sur ${coupsMax}`;
    $("#vies", ecran).textContent = coeurs(etatEchoppe().vies);
    $("#etats", ecran).innerHTML = `${combo >= 2 ? `<span>Combo ×${combo}</span>` : ""}${parades ? `<span>🛡️ Parade ×${parades}</span>` : ""}${sabreFeu ? "<span>🔥 sabre de feu</span>" : ""}${premierCoup ? "<span>🗡️ 1er coup double</span>" : ""}`;
    $("#energie", ecran).innerHTML = Array.from({ length: COMBAT.energieMax }, (_, i) => `<span class="${i < energie ? "plein" : ""}"></span>`).join("") + `<b>${energie} / ${COMBAT.energieMax}</b>`;
    $("#speciaux", ecran).innerHTML = COMBAT.speciaux.map(s => `<button class="special" data-special="${s.cle}" ${energie < s.energie || repondu || coups <= 0 ? "disabled" : ""}>${s.emoji} ${esc(s.nom)} · ${s.energie} énergie · −${s.degats}</button>`).join("");
    $$("[data-special]", ecran).forEach(b => b.onclick = () => lancerSpecial(b.dataset.special));
    majPouvoirs();
  }

  function majPouvoirs() {
    const sac = etatEchoppe().sac, reste = COMBAT.pouvoirsParCombat - pouvoirsUtilises;
    const utiles = ECHOPPE.pouvoirs.filter(x => (sac[x.cle] || 0) > 0 && (x.cle !== "verite" || (q && q.choix.length >= 3)) && (x.cle !== "hibou" || (q && q.cle)));
    $("#pouvoirs", ecran).innerHTML = !utiles.length ? `<span class="petit-gris">Sac vide</span>` :
      `<span class="petit-gris">encore ${reste}</span>` + utiles.map(x => `<button class="pouvoir-p" data-pouvoir="${x.cle}" ${reste <= 0 || repondu ? "disabled" : ""}>${x.emoji} ${esc(x.nom)} · ${sac[x.cle]}</button>`).join("");
    $$("[data-pouvoir]", ecran).forEach(b => b.onclick = () => activer(b.dataset.pouvoir));
  }

  let pouvoirEnCours = false;
  async function activer(cle) {
    if (repondu || pouvoirsUtilises >= COMBAT.pouvoirsParCombat || pouvoirEnCours) return;
    if (cle === "verite" && $$("#choix button.cache", ecran).length) return;
    if (cle === "hibou" && $(".hibou", ecran)) return;
    if (cle === "sabre" && sabreFeu) return;
    pouvoirEnCours = true;
    const ok = await utiliserPouvoir(cle);
    pouvoirEnCours = false;
    if (!ok) return;
    pouvoirsUtilises++;
    if (cle === "verite") {
      const faux = $$("#choix button", ecran).filter(b => +b.dataset.k !== q.reponse);
      faux.sort(() => Math.random() - 0.5).slice(0, Math.min(2, q.choix.length - 2)).forEach(b => { b.classList.add("cache"); b.disabled = true; });
    } else if (cle === "hibou") $("#enonce", ecran).innerHTML = enonceHTML(q.enonce, q.cle);
    else if (cle === "bouclier") parades++;
    else if (cle === "sabre") sabreFeu = true;
    maj();
  }

  // coup spécial du ninja : l'énergie part, le maître perd tout de suite des coups
  function lancerSpecial(cle) {
    const s = COMBAT.speciaux.find(x => x.cle === cle);
    if (!s || energie < s.energie || repondu || coups <= 0) return;
    energie -= s.energie;
    coups = Math.max(0, coups - s.degats);
    etoiles += s.degats;
    rejouer(heros, "attaque"); rejouer(adv, "touche-fort");
    dire(PHRASES.coupSpecial);
    $("#annonce", ecran).innerHTML = `<div class="message-jeu ok">${s.emoji} ${esc(s.nom)} ! −${s.degats}</div>${coups > 0 ? annonceMaitre() : ""}`;
    maj();
    if (coups <= 0) { repondu = true; $$("#choix button", ecran).forEach(b => { b.disabled = true; }); gagner(); setTimeout(victoire, 700); }
  }

  const annonceMaitre = () => (special === "prepare" ? `<div class="message-jeu non">${m.emoji} ${esc(m.nom)} prépare ${esc(m.special)}… Réponds juste pour l'esquiver !</div>` : "");

  function question() {
    // pas deux fois la même question dans un combat
    q = questionNeuve(() => melangerChoix(questionDe(r.specs[nbQ % r.specs.length], niveau)), dejaVus); nbQ++;
    repondu = !!q.montrer; // [v43] pendant « Regarde bien… », ni pouvoir ni coup spécial
    bulle.classList.remove("visible");
    // le maître prépare son coup spécial : il frappera à la réponse suivante si elle est fausse
    if (special === "attente" && nbQ >= tourSpecial) { special = "prepare"; }
    $("#annonce", ecran).innerHTML = annonceMaitre();
    $("#figure", ecran).innerHTML = q.figure || "";
    $("#retour-q", ecran).innerHTML = "";
    $("#choix", ecran).style.gridTemplateColumns = `repeat(${colonnes(q.choix)}, 1fr)`;
    const montrerChoix = () => {
      repondu = false;
      $("#enonce", ecran).innerHTML = enonceHTML(q.enonce);
      $("#choix", ecran).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
      $$("#choix button", ecran).forEach(b => b.onclick = () => repondre(+b.dataset.k, b));
      maj();
    };
    if (q.montrer) { $("#enonce", ecran).innerHTML = `<div class="petit">Regarde bien…</div>${q.montrer}`; $("#choix", ecran).innerHTML = ""; setTimeout(montrerChoix, q.duree); }
    else montrerChoix();
    maj();
  }

  async function repondre(k, bouton) {
    if (repondu) return;
    repondu = true;
    $$("#choix button", ecran).forEach(b => { b.disabled = true; });
    const zone = $("#retour-q", ecran);
    let texte;
    if (k === q.reponse) {
      bouton.classList.add("juste");
      combo++; energie = Math.min(COMBAT.energieMax, energie + 1);
      let degats = 1;
      if (premierCoup) { degats = 2; premierCoup = false; }
      if (sabreFeu) { degats += 1; sabreFeu = false; }
      if (combo >= COMBAT.comboBonus && combo % COMBAT.comboBonus === 0) degats += 1; // combo ×3, ×6… : un coup de plus
      coups = Math.max(0, coups - degats);
      etoiles += degats;
      rejouer(heros, "attaque"); rejouer(adv, degats > 1 ? "touche-fort" : "touche");
      if (degats > 1) dire(PHRASES.coupSpecial);
      texte = `<div class="message-jeu ok">${degats > 1 ? `Coup puissant ! −${degats} ⚔️` : "Coup réussi ! ⚔️"}${special === "prepare" ? " Tu esquives le coup spécial !" : ""}</div>`;
      if (special === "prepare") { special = "attente"; tourSpecial = nbQ + COMBAT.specialTous; }
    } else {
      bouton.classList.add("faux");
      $(`#choix [data-k="${q.reponse}"]`, ecran).classList.add("juste");
      noterRatee("ile-" + m.region, q.enonce);
      combo = 0; energie = Math.max(0, energie - COMBAT.energiePerdue);
      const fort = special === "prepare", perte = fort ? COMBAT.viesSpecial : 1;
      if (fort) { special = "attente"; tourSpecial = nbQ + COMBAT.specialTous; }
      rejouer(adv, "attaque"); rejouer(heros, "touche");
      let msg;
      if (parades) { parades--; msg = "Tu pares la contre-attaque ! 🛡️"; dire(PHRASES.pare); }
      else if (armure) { armure = false; msg = "Ton armure de bambou te protège ! 🎋"; dire(PHRASES.pare); }
      else {
        for (let i = 0; i < perte; i++) await perdreVie();
        msg = fort ? `${esc(Maj(m.special))} ! ${perte} vies en moins.` : "Le maître contre-attaque : une vie en moins.";
      }
      texte = `<div class="message-jeu non">${msg}</div><div class="explication-p lisible">${esc(q.explication || "")}</div>`;
    }
    zone.innerHTML = texte;
    maj();
    if (coups <= 0) gagner();
    const fin = coups <= 0 ? "victoire" : etatEchoppe().vies <= 0 ? "defaite" : null;
    zone.insertAdjacentHTML("beforeend", `<div style="text-align:center;margin-top:12px"><button class="bouton" id="suite">${fin ? "Continuer ▶" : "Coup suivant ▶"}</button></div>`);
    let suite = false;
    $("#suite", ecran).onclick = () => { if (suite) return; suite = true; return fin === "victoire" ? victoire() : fin ? defaite() : question(); };
  }

  // [v43] la victoire est enregistrée dès le dernier coup : partir avant « Continuer » ne la fait plus perdre
  let recompense = null;
  function gagner() {
    if (!recompense) recompense = (async () => { const res = await maitreIleBattu(m.id); await terminer(etoiles + gain, "ile"); return res; })();
    return recompense;
  }
  const gain = dejaBattu ? Math.round(ILE.etoilesMaitre(m.niveau) / 4) : ILE.etoilesMaitre(m.niveau); // HYPOTHÈSE : un quart pour un maître déjà battu
  let montree = false;
  async function victoire() {
    if (montree) return; montree = true;
    adv.classList.add("fumee");
    const res = await gagner();
    if (!ecran.isConnected) return;
    dire(PHRASES.maitreBattu);
    setTimeout(() => {
      ecran.innerHTML = `
        <div class="bravo">
          <h1>Tu as battu ${esc(milieu(m.nom))} ! ${m.emoji}</h1>
          <div class="gros">⭐ +${etoiles + gain} étoiles</div>
          ${res.deja ? "" : `<div class="carte annonce"><span class="bandeau-gagne" style="background:${res.bandeau[1]}"></span><div><b>Tu gagnes ${esc(res.bandeau[0])} !</b></div></div>
          <div class="carte annonce gain-niveau"><span class="emo">🐷</span><div><b>${res.euros > 0 ? `+${euros(res.euros)} dans ta cagnotte !` : "Ta cagnotte est pleine cette semaine"}</b></div></div>
          <div class="carte annonce"><span class="emo">📖</span><div><b>Un nouveau chapitre de « La Voie du Ninja » t'attend peut-être dans Lecture !</b></div></div>`}
          <button class="bouton vert" id="carte">🏝️ Retour à l'île</button>
        </div>`;
      confettis(ecran, 150);
      $("#carte", ecran).onclick = () => aller("ile");
    }, 900);
  }

  async function defaite() {
    if (etoiles) await terminer(etoiles, "ile");
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Plus de vies ! 💔</h1>
        <div class="lisible" style="font-size:26px;max-width:720px;text-align:center">${esc(m.nom)} t'attend. Entraîne-toi au Dojo : chaque série réussie te rend une vie.</div>
        ${etoiles ? `<div class="gros">⭐ +${etoiles}</div>` : ""}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          <button class="bouton vert" id="dojo">🥋 Aller au Dojo</button>
          <button class="bouton clair" id="carte">🏝️ L'île</button>
        </div>
      </div>`;
    $("#dojo", ecran).onclick = () => aller("accueil");
    $("#carte", ecran).onclick = () => aller("ile");
  }

  brancherSyllabes($("#enonce", ecran), bulle);
  dire(PHRASES.enGarde);
  question();
}
