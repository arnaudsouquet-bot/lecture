// [v40-v41] Le combat contre un boss de l'île (maquette Combat). [v45] boss de plus en plus forts et combat animé.
// Bonne réponse : ton ninja frappe. Erreur : le boss contre-attaque et tu perds une vie, sauf si tu pares.
// Chaque bonne réponse d'affilée remplit l'énergie (combo) ; l'énergie lance des coups spéciaux ou un coup puissant.
// De temps en temps, le boss annonce un coup spécial (COMBAT.effets) : une bonne réponse l'esquive toujours.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊 ; seuls de courts cris de combat sont dits.
import { ILE, ECHOPPE, COMBAT } from "../config.js";
import { jeu, terminer, etatEchoppe, equipes, noterRatee } from "../jeux.js";
import { perdreVie, utiliserPouvoir } from "../parcours.js";
import { bossActuel, maitreIleBattu, region, vautDouble } from "../ile.js";
import { preparation, entrainerPour, jeuPour, oublierBoss } from "../entrainement.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { aller } from "../session.js";
import { dire } from "../voix.js";
import { son, sonsActifs, basculerSons } from "../sons.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, confettis, hasard, melangerChoix, questionNeuve } from "../outils.js";

let maitreChoisi = null;
// « Le Golem » → « le Golem » au milieu d'une phrase
const milieu = nom => nom.replace(/^(Le|La|Les|L')/, a => a.toLowerCase());
const Maj = t => t[0].toUpperCase() + t.slice(1);
export const choisirMaitre = id => { maitreChoisi = id; };
const coeurs = n => Array.from({ length: ECHOPPE.viesMax }, (_, k) => (k < n ? "❤️" : "🤍")).join("");
const IMPACT = 260; // ms entre le départ de l'attaque et le choc

export function combat(ecran) {
  const m = maitreChoisi && bossActuel(maitreChoisi);
  if (!m || etatEchoppe().vies <= 0) { aller("ile"); return; }
  const prep = preparation(m);
  if (!prep.ouvert) { aller("ile"); return; } // [v46] le sceau d'abord
  oublierBoss();
  const dejaBattu = m.conquis; // case conquise : on redéfie le 3e boss, sans argent
  const r = region(m.region), niveau = Math.min(10, m.niveau), coupsMax = prep.coups; // [v46] moins de coups grâce aux séries du Dojo
  const eq = equipes(), nomsEq = eq.map(c => ECHOPPE.accessoires.find(a => a.cle === c)).filter(Boolean);
  let coups = coupsMax, combo = 0, energie = 0, etoiles = 0, nbQ = 0, pouvoirsUtilises = 0;
  let parades = eq.includes("casque") ? 1 : 0, sabreFeu = false, premierCoup = eq.includes("sabre-argent"), armure = eq.includes("armure");
  let special = "attente", tourSpecial = COMBAT.specialTous, nbSpeciaux = 0; // "attente" → "prepare" (annoncé) → frappe à la réponse suivante
  let puissant = false;       // la question en cours est un coup puissant
  let bouclierBoss = false;   // le prochain coup est bloqué
  let brouillard = false;     // pas de pouvoir ni de coup spécial pendant cette question
  let colere = false;         // 3e boss, à la moitié de sa vie
  let q = null, repondu = false, spec = null;
  const ratees = {}; // [v46] erreurs par spécialité : après une défaite, on propose le bon jeu
  const dejaVus = new Set();
  const coupBoss = () => m.specials[nbSpeciaux % m.specials.length];
  const effetBoss = () => COMBAT.effets[coupBoss().effet];

  ecran.innerHTML = `
    <div class="entete">
      <h1>⚔️ ${esc(m.nom)}</h1>
      <div class="droite"><button class="bouton clair petit" id="sons" aria-label="Sons du combat">${sonsActifs() ? "🔔" : "🔕"}</button><button class="bouton clair petit" id="retour">◀ La carte</button></div>
    </div>
    <div class="combat-v2">
      <div class="scene-combat" id="scene" style="--c:${r.couleur}">
        <div class="decor-combat" aria-hidden="true"><span>${r.emoji}</span><span>${r.emoji}</span><span>${r.emoji}</span></div>
        <div class="cote-combat gauche">
          <div class="fiche-combat"><b>Toi</b><div class="coeurs-p" id="vies"></div><div class="etats-p" id="etats"></div></div>
          <div class="corps heros" id="heros"><div class="silhouette">🥷</div><div class="portes-combat">${nomsEq.map(a => a.emoji).join("")}</div><div class="ombre-combat"></div></div>
        </div>
        <div class="cote-combat droite-c">
          <div class="fiche-combat"><b>Niveau ${m.niveau} · boss ${m.rang} sur ${ILE.rangs}</b><div class="barre-vie" id="pv"><div></div></div><div class="petit-gris" id="reste"></div><div class="etats-p" id="etats-boss"></div></div>
          <div class="corps adversaire rang${m.rang}" id="adv"><div class="silhouette">${m.emoji}</div><div class="ombre-combat"></div></div>
        </div>
        <div class="voile-brume" id="brume"></div>
      </div>
      <div class="annonce-combat" id="annonce"></div>
      <div class="carte enonce-p lisible" id="enonce"></div>
      <div class="figure-q" id="figure"></div>
      <div class="choix-p" id="choix"></div>
      <div class="retour-p" id="retour-q"></div>
      <div class="barre-combat">
        <div class="carte energie"><div class="leg">Énergie du ninja</div><div class="jauge-energie" id="energie"></div>
          <div class="petit-gris">Une bonne réponse : +1. Une erreur : −${COMBAT.energiePerdue}.</div></div>
        <div class="carte speciaux"><div class="leg">Coups spéciaux</div><div id="speciaux"></div></div>
        <div class="carte sac-combat"><div class="leg">Pouvoirs</div><div id="pouvoirs"></div></div>
      </div>
    </div>
    <div class="bulle-syl" id="bulle-syl"></div>`;
  $("#retour", ecran).onclick = () => aller("ile");
  $("#sons", ecran).onclick = async ev => { const b = ev.currentTarget; await basculerSons(); b.textContent = sonsActifs() ? "🔔" : "🔕"; son("sabre"); };
  const adv = $("#adv", ecran), heros = $("#heros", ecran), scene = $("#scene", ecran), bulle = $("#bulle-syl", ecran);

  /* ---------- les mouvements ---------- */

  const rejouer = (el, c) => { el.classList.remove("frappe", "recule", "recule-fort", "pare", "soigne", "entre"); void el.offsetWidth; el.classList.add(c); };
  const flotter = (el, texte, classe) => {
    const s = document.createElement("span");
    s.className = `flottant ${classe}`; s.textContent = texte; el.append(s);
    setTimeout(() => s.remove(), 1100);
  };
  // un combattant s'élance ; au moment du choc, l'autre recule, pare ou bloque
  function attaque(qui, cible, { texte, fort = false, bloque = false }) {
    rejouer(qui, "frappe"); son("sabre");
    setTimeout(() => {
      if (bloque) { rejouer(cible, "pare"); son("pare"); flotter(cible, "🛡️", "bloque"); return; }
      rejouer(cible, fort ? "recule-fort" : "recule"); son(fort ? "fort" : "choc");
      flotter(cible, texte, cible === adv ? "degat" : "degat vie");
      const eclat = document.createElement("span");
      eclat.className = `eclat${fort ? " fort" : ""}`; cible.append(eclat); setTimeout(() => eclat.remove(), 450);
      if (fort) { scene.classList.remove("secousse"); void scene.offsetWidth; scene.classList.add("secousse"); }
    }, IMPACT);
  }
  const tomber = el => { setTimeout(() => { el.classList.add("tombe"); son("chute"); }, IMPACT + 350); };

  function maj() {
    const barre = $("#pv > div", ecran), part = coups / coupsMax;
    barre.style.width = `${part * 100}%`;
    barre.className = part <= 0.25 ? "bas" : part <= 0.5 ? "moyen" : "";
    $("#reste", ecran).textContent = `Encore ${coups} coup${coups > 1 ? "s" : ""} sur ${coupsMax}`;
    $("#vies", ecran).textContent = coeurs(etatEchoppe().vies);
    $("#etats", ecran).innerHTML = `${combo >= 2 ? `<span>Combo ×${combo}</span>` : ""}${parades ? `<span>🛡️ Parade ×${parades}</span>` : ""}${sabreFeu ? "<span>🔥 sabre de feu</span>" : ""}${premierCoup ? "<span>🗡️ 1er coup double</span>" : ""}`;
    $("#etats-boss", ecran).innerHTML = `${bouclierBoss ? "<span>🛡️ bouclier levé</span>" : ""}${colere ? "<span>😡 en colère</span>" : ""}${prep.force ? `<span>💪 −${prep.force} grâce au Dojo</span>` : ""}`;
    adv.classList.toggle("colere", colere); adv.classList.toggle("protege", bouclierBoss);
    $("#brume", ecran).classList.toggle("visible", brouillard);
    $("#energie", ecran).innerHTML = Array.from({ length: COMBAT.energieMax }, (_, i) => `<span class="${i < energie ? "plein" : ""}"></span>`).join("") + `<b>${energie} / ${COMBAT.energieMax}</b>`;
    $("#speciaux", ecran).innerHTML = COMBAT.speciaux.map(s => `<button class="special" data-special="${s.cle}" ${energie < s.energie || repondu || coups <= 0 || brouillard ? "disabled" : ""}>${s.emoji} ${esc(s.nom)} · ${s.energie} énergies · −${s.degats}</button>`).join("");
    $$("[data-special]", ecran).forEach(b => b.onclick = () => lancerSpecial(b.dataset.special));
    majPouvoirs();
  }

  function majPouvoirs() {
    const sac = etatEchoppe().sac, reste = COMBAT.pouvoirsParCombat - pouvoirsUtilises;
    const utiles = ECHOPPE.pouvoirs.filter(x => (sac[x.cle] || 0) > 0 && (x.cle !== "verite" || (q && q.choix.length >= 3)) && (x.cle !== "hibou" || (q && q.cle)));
    $("#pouvoirs", ecran).innerHTML = brouillard ? `<span class="petit-gris">🌫️ Pas de pouvoir dans le brouillard</span>` : !utiles.length ? `<span class="petit-gris">Sac vide</span>` :
      `<span class="petit-gris">encore ${reste}</span>` + utiles.map(x => `<button class="pouvoir-p" data-pouvoir="${x.cle}" ${reste <= 0 || repondu ? "disabled" : ""}>${x.emoji} ${esc(x.nom)} · ${sac[x.cle]}</button>`).join("");
    $$("[data-pouvoir]", ecran).forEach(b => b.onclick = () => activer(b.dataset.pouvoir));
  }

  let pouvoirEnCours = false;
  async function activer(cle) {
    if (repondu || brouillard || pouvoirsUtilises >= COMBAT.pouvoirsParCombat || pouvoirEnCours) return;
    if (cle === "verite" && $$("#choix button.cache", ecran).length) return;
    if (cle === "hibou" && $(".hibou", ecran)) return;
    if (cle === "sabre" && sabreFeu) return;
    pouvoirEnCours = true;
    const ok = await utiliserPouvoir(cle);
    pouvoirEnCours = false;
    if (!ok || !adv.isConnected) return;
    pouvoirsUtilises++;
    if (cle === "verite") {
      const faux = $$("#choix button", ecran).filter(b => +b.dataset.k !== q.reponse);
      faux.sort(() => Math.random() - 0.5).slice(0, Math.min(2, q.choix.length - 2)).forEach(b => { b.classList.add("cache"); b.disabled = true; });
    } else if (cle === "hibou") $("#enonce", ecran).innerHTML = enonceHTML(q.enonce, q.cle);
    else if (cle === "bouclier") parades++;
    else if (cle === "sabre") sabreFeu = true;
    maj();
  }

  // le boss perd des coups ; à la moitié de sa vie, le 3e boss se met en colère. Rend « true » s'il vient de s'énerver.
  function blesser(degats) {
    coups = Math.max(0, coups - degats);
    etoiles += degats;
    if (m.rang < ILE.rangs || colere || coups <= 0 || coups > coupsMax / 2) return false;
    colere = true;
    if (special === "attente") tourSpecial = Math.min(tourSpecial, nbQ + 1);
    return true;
  }
  const messageColere = `<div class="message-jeu non">😡 ${esc(m.nom)} se met en colère !</div>`;

  // coup spécial du ninja : l'énergie part, le boss perd tout de suite des coups ; son bouclier est brisé
  function lancerSpecial(cle) {
    const s = COMBAT.speciaux.find(x => x.cle === cle);
    if (!s || energie < s.energie || repondu || coups <= 0 || brouillard) return;
    energie -= s.energie;
    const brise = bouclierBoss; bouclierBoss = false;
    const enerve = blesser(s.degats);
    attaque(heros, adv, { texte: `−${s.degats}`, fort: true });
    dire(PHRASES.coupSpecial);
    $("#annonce", ecran).innerHTML = `<div class="message-jeu ok">${s.emoji} ${esc(s.nom)} ! −${s.degats}${brise ? " Son bouclier est brisé !" : ""}</div>${enerve ? messageColere : ""}${coups > 0 ? annonceBoss() : ""}`;
    maj();
    if (coups <= 0) { repondu = true; $$("#choix button", ecran).forEach(b => { b.disabled = true; }); tomber(adv); gagner(); setTimeout(victoire, 1500); }
  }

  const annonceBoss = () => (special === "prepare" ? `<div class="message-jeu non alerte-boss">${effetBoss().emoji} ${esc(m.nom)} prépare ${esc(coupBoss().nom)} : ${effetBoss().texte}. Réponds juste pour l'esquiver !</div>` : "");
  const finSpecial = () => { special = "attente"; nbSpeciaux++; tourSpecial = nbQ + (colere ? COMBAT.specialColere : COMBAT.specialTous); };

  function question(avecPuissance = false) {
    puissant = avecPuissance;
    if (puissant) energie -= COMBAT.puissant.energie;
    const niveauQ = puissant ? Math.min(10, niveau + COMBAT.puissant.niveaux) : niveau;
    spec = r.specs[nbQ % r.specs.length];
    // pas deux fois la même question dans un combat
    q = questionNeuve(() => melangerChoix(questionDe(spec, niveauQ)), dejaVus); nbQ++;
    repondu = !!q.montrer; // [v43] pendant « Regarde bien… », ni pouvoir ni coup spécial
    bulle.classList.remove("visible");
    // le boss prépare son coup spécial : il frappera à la réponse suivante si elle est fausse
    if (special === "attente" && nbQ >= tourSpecial) { special = "prepare"; son("prepare"); }
    adv.classList.toggle("prepare", special === "prepare");
    $("#annonce", ecran).innerHTML = annonceBoss() + (puissant ? `<div class="message-jeu puissant">💥 Coup puissant : −${COMBAT.puissant.degats} si tu réponds juste</div>` : "");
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
    window.scrollTo({ top: 0, behavior: "smooth" }); // les combattants restent visibles à chaque nouveau coup
  }

  async function repondre(k, bouton) {
    if (repondu) return;
    repondu = true;
    $$("#choix button", ecran).forEach(b => { b.disabled = true; });
    const zone = $("#retour-q", ecran), prepare = special === "prepare";
    brouillard = false; // il se lève après une réponse
    adv.classList.remove("prepare");
    let texte;
    if (k === q.reponse) {
      bouton.classList.add("juste");
      combo++; energie = Math.min(COMBAT.energieMax, energie + 1);
      let degats = puissant ? COMBAT.puissant.degats : 1;
      if (combo >= COMBAT.comboBonus && combo % COMBAT.comboBonus === 0) degats += 1; // combo ×3, ×6… : un coup de plus
      const esquive = prepare ? " Tu esquives son coup spécial !" : "";
      if (prepare) finSpecial();
      if (bouclierBoss) {
        // le bouclier bloque ce coup ; le sabre de feu et le 1er coup double sont gardés pour la suite
        bouclierBoss = false;
        attaque(heros, adv, { bloque: true });
        texte = `<div class="message-jeu ok">Juste ! Son bouclier bloque ton coup, mais il se brise. 🛡️${esquive}</div>`;
      } else {
        if (premierCoup) { degats += 1; premierCoup = false; }
        if (sabreFeu) { degats += 1; sabreFeu = false; }
        const enerve = blesser(degats);
        attaque(heros, adv, { texte: `−${degats}`, fort: degats > 1 });
        if (degats > 1) dire(PHRASES.coupSpecial);
        texte = `<div class="message-jeu ok">${degats > 1 ? `Quel coup ! −${degats} ⚔️` : "Coup réussi ! ⚔️"}${esquive}</div>${enerve ? messageColere : ""}`;
      }
    } else {
      bouton.classList.add("faux");
      $(`#choix [data-k="${q.reponse}"]`, ecran).classList.add("juste");
      noterRatee("ile-" + m.region, q.enonce);
      ratees[spec] = (ratees[spec] || 0) + 1;
      combo = 0; energie = Math.max(0, energie - COMBAT.energiePerdue);
      const coup = prepare ? coupBoss() : null, effet = coup && coup.effet;
      if (prepare) finSpecial();
      let msg;
      if (parades) { parades--; msg = "Tu pares la contre-attaque ! 🛡️"; dire(PHRASES.pare); attaque(adv, heros, { bloque: true }); }
      else if (armure) { armure = false; msg = "Ton armure de bambou te protège ! 🎋"; dire(PHRASES.pare); attaque(adv, heros, { bloque: true }); }
      else {
        const perte = effet === "puissant" ? COMBAT.viesSpecial : 1;
        for (let i = 0; i < perte; i++) await perdreVie();
        if (!adv.isConnected) return;
        attaque(adv, heros, { texte: `−${perte} ❤️`, fort: !!effet });
        const suite = { puissant: `${perte} vies en moins.`, bouclier: "Une vie en moins, et il lève son bouclier.", soin: "Une vie en moins, et il se soigne.",
          vol: "Une vie en moins, et ton énergie est volée.", brouillard: "Une vie en moins, et le brouillard tombe." }[effet];
        if (effet === "bouclier") bouclierBoss = true;
        if (effet === "vol") energie = 0;
        if (effet === "brouillard") brouillard = true;
        if (effet === "soin") {
          const avant = coups; coups = Math.min(coupsMax, coups + COMBAT.soin);
          if (coups > avant) setTimeout(() => { rejouer(adv, "soigne"); son("soin"); flotter(adv, `+${coups - avant}`, "soin"); }, IMPACT + 500);
        }
        msg = effet ? `${esc(Maj(coup.nom))} ! ${suite}` : "Le boss contre-attaque : une vie en moins.";
      }
      texte = `<div class="message-jeu non">${msg}</div><div class="explication-p lisible">${esc(q.explication || "")}</div>`;
    }
    zone.innerHTML = texte;
    maj();
    if (coups <= 0) { tomber(adv); gagner(); }
    const fin = coups <= 0 ? "victoire" : etatEchoppe().vies <= 0 ? "defaite" : null;
    if (fin === "defaite") tomber(heros);
    const peutPuissant = !fin && energie >= COMBAT.puissant.energie;
    zone.insertAdjacentHTML("beforeend", `<div class="suite-combat">
      <button class="bouton" id="suite">${fin ? "Continuer ▶" : peutPuissant ? "⚡ Coup rapide ▶" : "Coup suivant ▶"}</button>
      ${peutPuissant ? `<button class="bouton rouge" id="suite-fort">💥 Coup puissant<small>−${COMBAT.puissant.energie} énergies, question plus dure</small></button>` : ""}</div>`);
    let suite = false;
    const continuer = fort => { if (suite) return; suite = true; return fin === "victoire" ? victoire() : fin ? defaite() : question(fort); };
    $("#suite", ecran).onclick = () => continuer(false);
    if (peutPuissant) $("#suite-fort", ecran).onclick = () => continuer(true);
    $("#suite", ecran).scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- la fin ---------- */

  // [v43] la victoire est enregistrée dès le dernier coup : partir avant « Continuer » ne la fait plus perdre
  let recompense = null;
  function gagner() {
    if (!recompense) recompense = (async () => { const res = await maitreIleBattu(m.id, m.rang); await terminer(etoiles + gain, "ile"); return res; })();
    return recompense;
  }
  const double = vautDouble(m); // [v48] domaine le moins travaillé
  const gain = dejaBattu ? Math.round(ILE.etoilesMaitre(m.niveau, m.rang) / 4) : ILE.etoilesMaitre(m.niveau, m.rang) * (double ? 2 : 1); // HYPOTHÈSE : un quart pour un boss déjà battu
  let montree = false;
  async function victoire() {
    if (montree) return; montree = true;
    const res = await gagner();
    if (!adv.isConnected) return;
    dire(PHRASES.maitreBattu);
    const s = res.suivant;
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Tu as battu ${esc(milieu(m.nom))} ! ${m.emoji}</h1>
        <div class="gros">⭐ +${etoiles + gain} étoiles</div>
        ${double ? `<div class="petit-gris">Étoiles doublées : tu t'entraînes moins dans ce domaine.</div>` : ""}
        ${res.ouvre ? `<div class="carte annonce ile-ouverte"><span class="emo">⛵</span><div><b>Une nouvelle île s'ouvre !</b><br>${res.ouvre.emoji} ${esc(res.ouvre.nom)} t'attend. Prends le bateau.</div></div>` : ""}
        ${res.deja ? "" : `${res.bandeau ? `<div class="carte annonce"><span class="bandeau-gagne" style="background:${res.bandeau[1]}"></span><div><b>Tu gagnes ${esc(res.bandeau[0])} !</b></div></div>` : ""}
        <div class="carte annonce gain-niveau"><span class="emo">🐷</span><div><b>${res.euros > 0 ? `+${euros(res.euros)} dans ta cagnotte !` : "Ta cagnotte est pleine cette semaine"}</b></div></div>
        ${m.rang === 1 ? `<div class="carte annonce"><span class="emo">📖</span><div><b>Un nouveau chapitre de « La Voie du Ninja » t'attend peut-être dans Lecture !</b></div></div>` : ""}
        ${s ? `<div class="carte annonce nouveau-boss"><span class="emo">${s.emoji}</span><div><b>Un boss plus fort prend sa place !</b><br>${esc(s.nom)}, niveau ${s.niveau}, ${s.coups} coups.${ILE.sceaux[s.rang - 1] ? `<br>🔒 Son sceau : ${ILE.sceaux[s.rang - 1]} série${ILE.sceaux[s.rang - 1] > 1 ? "s" : ""} au Dojo.` : ""}</div></div>`
          : `<div class="carte annonce"><span class="emo">🚩</span><div><b>Case conquise ! Tu as battu ses ${ILE.rangs} boss.</b></div></div>`}`}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          ${s && jeuPour(s) ? `<button class="bouton vert" id="preparer">🥋 M'entraîner pour le battre</button>` : ""}
          <button class="bouton ${s ? "clair" : "vert"}" id="carte">🏝️ Retour à l'île</button></div>
      </div>`;
    confettis(ecran, 150);
    if ($("#preparer", ecran)) $("#preparer", ecran).onclick = () => entrainerPour(s);
    $("#carte", ecran).onclick = () => aller("ile");
  }

  async function defaite() {
    if (etoiles) await terminer(etoiles, "ile");
    if (!adv.isConnected) return;
    const pire = Object.keys(ratees).sort((a, b) => ratees[b] - ratees[a])[0], conseil = jeu(jeuPour(m, pire));
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Plus de vies ! 💔</h1>
        <div class="lisible" style="font-size:26px;max-width:720px;text-align:center">${esc(m.nom)} t'attend. Chaque série réussie au Dojo te rend une vie, et lui enlève de la force.</div>
        ${etoiles ? `<div class="gros">⭐ +${etoiles}</div>` : ""}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          ${conseil ? `<button class="bouton vert" id="conseil">${conseil.emoji} M'entraîner : ${esc(conseil.titre)}</button>` : ""}
          <button class="bouton ${conseil ? "clair" : "vert"}" id="dojo">🥋 Aller au Dojo</button>
          <button class="bouton clair" id="carte">🏝️ L'île</button>
        </div>
      </div>`;
    if (conseil) $("#conseil", ecran).onclick = () => entrainerPour(m, pire);
    $("#dojo", ecran).onclick = () => aller("accueil");
    $("#carte", ecran).onclick = () => aller("ile");
  }

  brancherSyllabes($("#enonce", ecran), bulle);
  dire(PHRASES.enGarde);
  adv.classList.add("entre");
  // décor : trois dessins de la région, à des places différentes à chaque combat
  $$(".decor-combat span", ecran).forEach((s, i) => { s.style.left = `${8 + i * 34 + hasard(-5, 5)}%`; s.style.fontSize = `${hasard(50, 90)}px`; });
  question();
}
