// [v40-v50] Le combat contre un boss de la carte. [v55, PLAN-MONDE.md] Le boss enseigne d'abord UNE chose (sa formation),
// puis tout le combat porte sur cette chose. Le ninja attaque ; le boss répond, et l'enfant esquive, pare ou contre.
// Une partie des coups s'écrit au clavier : contre, magie, appel des amis, et une attaque sur trois (sur deux quand il écrit bien).
// Une défense ratée coûte une vie. Pas de chronomètre. Rien ne bouge pendant qu'il lit ou écrit.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊 ; la règle et les phrases dictées peuvent être écoutées.
import { ILE, ECHOPPE, COMBAT, MAGIES } from "../config.js";
import { nomNotion, notionDe, choisirLecon, questionsDeLecon, texteDeLecon, oral, DE_FAITS } from "../lecons.js";
import { ouvrirLecon } from "./sensei.js";
import { terminer, etatEchoppe, equipes, noterRatee, rendreVie } from "../jeux.js";
import { perdreVie, utiliserPouvoir } from "../parcours.js";
import { etatIle, enregistrer, pointFaible, bossActuel, maitreIleBattu, region, vautDouble, ileOuverte } from "../ile.js";
import { preparation, oublierBoss } from "../entrainement.js";
import { idAmi, equipe, equipePrete, choisirAmi, reposer } from "../amis.js";
import { prochain, ordre, rythme } from "../ecriture.js";
import { ORDRES, ORDRES_AMIS } from "../conjugue.js";
import { ecrireMot } from "./clavier.js";
import { creerEffets, dessinDe, NINJA } from "../effets.js";
import { actif } from "../ciel.js";
import { bonusEquipes, tenueComplete, compagnon } from "../equipement.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { aller } from "../session.js";
import { dire, direSuite, taire } from "../voix.js";
import { son, sonsActifs, basculerSons } from "../sons.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, confettis, melangerChoix, questionNeuve } from "../outils.js";

let maitreChoisi = null;
let leconGardee = null; // la formation d'un boss reste la même jusqu'à la victoire
// « Le Golem » → « le Golem » au milieu d'une phrase
const milieu = nom => nom.replace(/^(Le|La|Les|L')/, a => a.toLowerCase());
const Maj = t => t[0].toUpperCase() + t.slice(1);
export const choisirMaitre = id => { maitreChoisi = id; };
const coeurs = n => Array.from({ length: ECHOPPE.viesMax }, (_, k) => (k < n ? "❤️" : "🤍")).join("");
const IMPACT = 260; // ms entre le départ de l'attaque et le choc
const auHasard = l => l[Math.floor(Math.random() * l.length)];
// la formation parle d'un temps : les mots à écrire sont à ce temps-là
const TEMPS_DE = { "conjugaison:present": "present", "conjugaison:etre-avoir": "present", "conjugaison:irreguliers": "present", "conjugaison:futur": "futur", "conjugaison:imparfait": "imparfait", "conjugaison:passe": "passe", "orthographe:verbe": "present" };
const IRREGULIERS_DE = ["conjugaison:etre-avoir", "conjugaison:irreguliers"];

export function combat(ecran) {
  const m = maitreChoisi && bossActuel(maitreChoisi);
  if (!m || !ileOuverte()) { aller("ile"); return; }
  oublierBoss();
  const prep = preparation(m), dejaBattu = m.conquis; // case conquise : on redéfie le 3e boss, sans argent
  const r = region(m.region), niveau = m.niveau, coupsMax = prep.coups; // [v46] moins de coups grâce aux séries du Dojo
  const eq = equipes(), nomsEq = eq.map(c => ECHOPPE.accessoires.find(a => a.cle === c)).filter(Boolean);
  const bonus = bonusEquipes(), tenue = tenueComplete(eq), compagnie = compagnon(), amis = equipePrete();
  let coups = coupsMax, combo = 0, energie = Math.min(COMBAT.energieMax, bonus.energie), etoiles = 0, nbAttaquesNinja = 0, pouvoirsUtilises = 0;
  let parades = bonus.parade, sabreFeu = false, premierCoup = bonus.premier, armure = bonus.armure; // premierCoup : dégâts en plus au prochain coup
  let esquivesFortes = bonus.esquive, contreFort = bonus.contre, puissantFort = bonus.puissant;
  let clone = 0;              // coups réussis où le clone frappe aussi
  let sauterBoss = bonus.gel; // attaques du boss annulées (glace, fumée, tenue de glace)
  let phase = "attaque", defense = null, attaquesDepuis = 0, nbAttaques = 0, dernierBonus = 0;
  let special = "attente", nbSpeciaux = 0; // "prepare" : la prochaine attaque du boss est un coup spécial, annoncé
  let puissant = false, ecrit = false;     // la question en cours est un coup puissant ; elle s'écrit
  let bouclierBoss = false;   // le prochain coup est bloqué
  let brouillard = false;     // pas de pouvoir ni de coup spécial pendant cette question
  let colere = false;         // à la moitié de sa vie
  let q = null, repondu = true, spec = null;
  let magieOfferte = true;    // [v55] la magie de la formation ; celles du sensei s'ajoutent
  let amisAppeles = !amis.length;
  const dejaVus = new Set();
  const coupBoss = () => m.specials[nbSpeciaux % m.specials.length];
  const effetBoss = () => COMBAT.effets[coupBoss().effet];

  /* ---------- la chose à apprendre ---------- */

  const cleBoss = idAmi(m.id, m.rang), nivLecon = Math.min(10, niveau);
  if (!leconGardee || leconGardee.boss !== cleBoss) leconGardee = { boss: cleBoss, lecon: choisirLecon(r.specs, nivLecon) };
  const lecon = leconGardee.lecon, notion = `${lecon.spec}:${lecon.notion.cle}`;
  spec = lecon.spec;
  const tempsEcrit = TEMPS_DE[notion] || null;
  const reserve = questionsDeLecon(lecon, nivLecon, 16);
  const essaiQ = reserve.length > 3 ? reserve[0] : null;
  const texte = texteDeLecon(lecon, reserve);
  const cleQ = x => [x.enonce, x.figure || "", x.montrer || "", x.choix[x.reponse]].join("|");
  let suivante = 1;
  // une question sur la même chose, au niveau voulu ; à défaut, la réserve de la formation, puis le reste du domaine
  function tirer(niv) {
    if (!DE_FAITS.includes(spec)) for (let i = 0; i < 80; i++) {
      const x = questionDe(spec, niv);
      if (notionDe(spec, x) !== lecon.notion || dejaVus.has(cleQ(x))) continue;
      dejaVus.add(cleQ(x)); return melangerChoix(x);
    }
    while (suivante < reserve.length) { const x = reserve[suivante++]; if (!dejaVus.has(cleQ(x))) { dejaVus.add(cleQ(x)); return melangerChoix(x); } }
    return questionNeuve(() => melangerChoix(questionDe(spec, niv)), dejaVus);
  }

  const dessin = dessinDe(m);
  ecran.innerHTML = `
    <div class="entete">
      <h1>⚔️ ${esc(m.nom)}</h1>
      <div class="droite"><button class="bouton clair petit" id="sons" aria-label="Sons du combat">${sonsActifs() ? "🔔" : "🔕"}</button><button class="bouton clair petit" id="retour">◀ La carte</button></div>
    </div>
    <div class="combat-v2 combat-v3" id="combat">
      <div class="scene-combat arene" id="scene" style="--c:${r.couleur}">
        <div class="ciel-arene" aria-hidden="true"></div><div class="soleil-arene" aria-hidden="true"></div><div class="sol-arene" aria-hidden="true"></div>
        <div class="cote-combat gauche">
          <div class="fiche-combat"><b>Toi</b><div class="coeurs-p" id="vies"></div><div class="etats-p" id="etats"></div></div>
          <div class="corps heros" id="heros"><div class="silhouette ninja-dessin">${NINJA}</div><div class="portes-combat">${nomsEq.map(a => a.emoji).join("")}</div>${compagnie ? `<div class="ami-combat">${compagnie.emoji}</div>` : ""}<div class="ombre-combat"></div></div>
          <div class="amis-combat" id="amis">${amis.map(a => `<span>${a.emoji}</span>`).join("")}</div>
        </div>
        <div class="cote-combat droite-c">
          <div class="fiche-combat"><b>Niveau ${m.niveau} · boss ${m.rang} sur ${ILE.rangs}</b><div class="barre-vie" id="pv"><div></div></div><div class="petit-gris" id="reste"></div><div class="etats-p" id="etats-boss"></div></div>
          <div class="corps adversaire rang${m.rang} ${dessin ? "dessine" : ""}" id="adv"><div class="silhouette">${dessin || m.emoji}</div><div class="ombre-combat"></div></div>
        </div>
        <div class="voile-brume" id="brume"></div>
      </div>
      <div class="annonce-combat" id="annonce"></div>
      <div class="carte enonce-p lisible" id="enonce"></div>
      <div class="figure-q" id="figure"></div>
      <div class="choix-p" id="choix"></div>
      <div id="ecrire"></div>
      <div class="retour-p" id="retour-q"></div>
      <div class="barre-combat">
        <div class="carte energie"><div class="leg">Énergie du ninja</div><div class="jauge-energie" id="energie"></div>
          <div class="petit-gris">Un coup réussi : +1. Une erreur : −${COMBAT.energiePerdue}.</div></div>
        <div class="carte speciaux"><div class="leg">Coups spéciaux</div><div id="speciaux"></div></div>
        <div class="carte sac-combat"><div class="leg">Pouvoirs</div><div id="pouvoirs"></div></div>
      </div>
    </div>
    <div class="voile-ile" id="voile"></div>
    <div class="bulle-syl" id="bulle-syl"></div>`;
  $("#retour", ecran).onclick = () => aller("ile");
  $("#sons", ecran).onclick = async ev => { const b = ev.currentTarget; await basculerSons(); b.textContent = sonsActifs() ? "🔔" : "🔕"; son("sabre"); };
  const adv = $("#adv", ecran), heros = $("#heros", ecran), scene = $("#scene", ecran), bulle = $("#bulle-syl", ecran), cadre = $("#combat", ecran);
  const fx = creerEffets(scene), attendre = ms => new Promise(ok => setTimeout(ok, ms));
  // ce qui est affiché sous la scène : « lecon », « question », « ecrire », « action » (rien à lire : la scène en grand)
  const mode = nom => { cadre.dataset.mode = nom; };
  const vider = () => { for (const id of ["#enonce", "#figure", "#choix", "#ecrire", "#retour-q", "#annonce"]) $(id, ecran).innerHTML = ""; bulle.classList.remove("visible"); };

  /* ---------- les mouvements ---------- */

  const rejouer = (el, c) => { el.classList.remove("frappe", "recule", "recule-fort", "pare", "soigne", "entre", "esquive"); void el.offsetWidth; el.classList.add(c); };
  const flotter = (el, texte, classe) => {
    const s = document.createElement("span");
    s.className = `flottant ${classe}`; s.textContent = texte; el.append(s);
    setTimeout(() => s.remove(), 1100);
  };
  // un combattant s'élance ; au moment du choc, l'autre recule, pare ou bloque
  function attaque(qui, cible, { texte, fort = false, bloque = false, esquive = false, sorte = "coup" }) {
    const surBoss = cible === adv, x = surBoss ? 0.72 : 0.2, y = surBoss ? 0.55 : 0.68;
    rejouer(qui, "frappe"); son("sabre");
    if (qui === adv) { adv.classList.add("mord"); setTimeout(() => adv.classList.remove("mord"), 600); }
    setTimeout(() => {
      if (esquive) { rejouer(cible, "esquive"); son("sabre"); flotter(cible, "🌀", "bloque"); return; }
      if (bloque) { rejouer(cible, "pare"); son("pare"); flotter(cible, "🛡️", "bloque"); fx.pluie("or", 40, surBoss ? x : 0.36, 0.55, 12); return; }
      rejouer(cible, fort ? "recule-fort" : "recule"); son(fort ? "fort" : "choc");
      flotter(cible, texte, surBoss ? "degat" : "degat vie");
      fx.pluie(sorte, fort ? 90 : 45, x, y, fort ? 15 : 10);
      const eclat = document.createElement("span");
      eclat.className = `eclat${fort ? " fort" : ""}`; cible.append(eclat); setTimeout(() => eclat.remove(), 450);
      if (fort) fx.secouer();
    }, IMPACT);
  }
  const tomber = el => { setTimeout(() => { el.classList.add("tombe"); son("chute"); }, IMPACT + 350); };

  function maj() {
    const barre = $("#pv > div", ecran), part = coups / coupsMax;
    barre.style.width = `${part * 100}%`;
    barre.className = part <= 0.25 ? "bas" : part <= 0.5 ? "moyen" : "";
    $("#reste", ecran).textContent = `Encore ${coups} coup${coups > 1 ? "s" : ""} sur ${coupsMax}`;
    $("#vies", ecran).textContent = coeurs(etatEchoppe().vies);
    $("#etats", ecran).innerHTML = `${combo >= 2 ? `<span>Combo ×${combo}</span>` : ""}${parades ? `<span>🛡️ Parade ×${parades}</span>` : ""}${sabreFeu ? "<span>🔥 sabre de feu</span>" : ""}${premierCoup ? `<span>🗡️ prochain coup +${premierCoup}</span>` : ""}${clone ? `<span>👥 clone ×${clone}</span>` : ""}${armure ? `<span>🎋 armure ×${armure}</span>` : ""}${sauterBoss ? "<span>💨 il rate sa prochaine attaque</span>" : ""}${tenue ? `<span>${tenue.emoji} ${esc(tenue.nom)}</span>` : ""}`;
    $("#etats-boss", ecran).innerHTML = `${bouclierBoss ? "<span>🛡️ bouclier levé</span>" : ""}${colere ? "<span>😡 en colère</span>" : ""}${prep.enrage ? `<span>😡 enragé +${prep.enrage}</span>` : ""}${prep.force ? `<span>💪 −${prep.force} grâce au Dojo</span>` : ""}`;
    adv.classList.toggle("colere", colere); adv.classList.toggle("protege", bouclierBoss); scene.classList.toggle("nuit-rouge", colere);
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
    if (cle === "potion" && etatEchoppe().vies >= ECHOPPE.viesMax) return;
    if (cle === "eclair" && energie >= COMBAT.energieMax) return;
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
    else if (cle === "potion") { await rendreVie(); if (!adv.isConnected) return; rejouer(heros, "soigne"); son("soin"); fx.pluie("soin", 40, 0.2, 0.65); flotter(heros, "+1 ❤️", "soin"); }
    else if (cle === "fumee") { sauterBoss++; son("sabre"); flotter(heros, "💨", "bloque"); }
    else if (cle === "clone") { clone = COMBAT.clone; son("prepare"); flotter(heros, "👥", "bloque"); }
    else if (cle === "eclair") { energie = Math.min(COMBAT.energieMax, energie + COMBAT.eclair); son("soin"); flotter(heros, `+${COMBAT.eclair} ⚡`, "soin"); }
    maj();
  }

  // le boss perd des coups ; à la moitié de sa vie, il se met en colère. Rend « true » s'il vient de s'énerver.
  function blesser(degats) {
    coups = Math.max(0, coups - degats);
    etoiles += degats;
    if (colere || coups <= 0 || coups > coupsMax / 2) return false;
    colere = true;
    setTimeout(() => { fx.crier("GRRRAAAH !"); fx.pluie("feu", 70, 0.72, 0.6, 12); son("prepare"); }, 750);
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
    attaque(heros, adv, { texte: `−${s.degats}`, fort: true, sorte: cle === "dragon" ? "feu" : "vent" });
    if (cle === "dragon") fx.jet("feu");
    fx.crier(s.nom.toUpperCase() + " !");
    dire(PHRASES.coupSpecial);
    $("#annonce", ecran).innerHTML = `<div class="message-jeu ok">${s.emoji} ${esc(s.nom)} ! −${s.degats}${brise ? " Son bouclier est brisé !" : ""}</div>${enerve ? messageColere : ""}${coups > 0 ? annonceBoss() : ""}`;
    maj();
    if (coups <= 0) { repondu = true; $$("#choix button", ecran).forEach(b => { b.disabled = true; }); tomber(adv); gagner(); setTimeout(victoire, 1700); }
  }

  /* ---------- la formation : le boss apprend sa règle, puis un essai sans risque ---------- */

  function formation() {
    mode("lecon"); vider();
    $("#annonce", ecran).innerHTML = `<div class="message-jeu puissant">« ${dejaBattu ? "Encore toi ? Montre-moi ce que tu sais !" : "Avant de te battre, apprends ma leçon !"} »</div>`;
    $("#enonce", ecran).innerHTML = `<div class="formation"><div class="lecon-titre">${esc(texte.titre)} <button class="hp" id="ecouter" aria-label="Écouter la leçon">🔊</button></div>
      <div class="lecon-regle">${texte.lignes.map(l => `<p>${enonceHTML(l)}</p>`).join("")}</div>${texte.exemple ? `<div class="lecon-exemple"><b>Exemple</b><p>${enonceHTML(texte.exemple)}</p></div>` : ""}</div>`;
    $("#retour-q", ecran).innerHTML = `<div class="suite-combat"><button class="bouton vert" id="suite">J'ai compris ▶</button></div>`;
    $("#ecouter", ecran).onclick = ev => direSuite([...texte.lignes, texte.exemple].filter(Boolean).map(x => ({ texte: oral(x) })), { bouton: ev.currentTarget });
    $("#suite", ecran).onclick = () => { taire(); if (essaiQ) essai(); else commencer(); };
  }
  // l'essai : rien à perdre ; on peut se tromper et recommencer
  function essai() {
    mode("question"); vider();
    const x = melangerChoix(essaiQ); dejaVus.add(cleQ(essaiQ));
    $("#annonce", ecran).innerHTML = `<div class="message-jeu puissant">Un essai. Ici, tu ne risques rien.</div>`;
    $("#figure", ecran).innerHTML = x.figure || "";
    $("#choix", ecran).style.gridTemplateColumns = `repeat(${colonnes(x.choix)}, 1fr)`;
    const poser = () => {
      $("#enonce", ecran).innerHTML = enonceHTML(x.enonce);
      $("#choix", ecran).innerHTML = x.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
      $$("#choix button", ecran).forEach(b => b.onclick = () => {
        const juste = +b.dataset.k === x.reponse;
        b.classList.add(juste ? "juste" : "faux"); b.disabled = true;
        if (!juste) { $("#retour-q", ecran).innerHTML = `<div class="explication-p lisible">${esc(x.explication || "Essaie encore.")}</div>`; return; }
        $$("#choix button", ecran).forEach(y => { y.disabled = true; });
        $("#retour-q", ecran).innerHTML = `<div class="message-jeu ok">Oui, c'est ça ! La formation te donne une magie. ✨</div><div class="suite-combat"><button class="bouton rouge" id="suite">⚔️ Combattre !</button></div>`;
        $("#suite", ecran).onclick = commencer;
        $("#suite", ecran).scrollIntoView({ block: "nearest" });
      });
    };
    if (x.montrer) { $("#enonce", ecran).innerHTML = `<div class="petit">Regarde bien…</div>${x.montrer}`; setTimeout(poser, x.duree); } else poser();
  }
  async function commencer() {
    mode("action"); vider();
    fx.crier("COMBAT !"); dire(PHRASES.enGarde); rejouer(adv, "entre"); son("prepare");
    await attendre(1100);
    if (adv.isConnected) question();
  }

  /* ---------- à qui le tour ---------- */

  const annonceBoss = () => (phase !== "defense" ? "" : special === "prepare"
    ? `<div class="message-jeu non alerte-boss">${effetBoss().emoji} ${esc(m.nom)} : ${esc(coupBoss().nom)} ! (${effetBoss().texte})</div>`
    : `<div class="message-jeu non alerte-boss">👊 ${esc(m.nom)} t'attaque !</div>`);
  const finSpecial = () => { if (special === "prepare") { special = "attente"; nbSpeciaux++; } };
  // le boss attaque après 2 coups du ninja, ou juste après un coup raté
  const auBoss = rate => phase === "attaque" && (rate || attaquesDepuis >= COMBAT.attaquesDeSuite);
  // le boss se prépare : on voit son geste, et si c'est un coup spécial
  function preparerBoss() {
    attaquesDepuis = 0; nbAttaques++;
    special = nbAttaques % (colere ? COMBAT.specialColere : COMBAT.specialTous) === 0 ? "prepare" : "attente";
    adv.classList.add("prepare"); son("prepare");
  }

  // quoi : « puissant » pour une attaque, ou la défense choisie (COMBAT.defenses)
  function question(quoi = null) {
    vider();
    defense = COMBAT.defenses.find(d => d.cle === quoi) || null;
    phase = defense ? "defense" : "attaque";
    puissant = quoi === "puissant";
    if (puissant) energie -= COMBAT.puissant.energie;
    if (!defense) nbAttaquesNinja++;
    adv.classList.toggle("prepare", phase === "defense");
    const n = tempsEcrit ? 2 : rythme();
    ecrit = quoi === "contre" || (!defense && !puissant && nbAttaquesNinja % n === 0);
    if (ecrit) return questionEcrite();
    mode("question");
    // les questions ne dépassent le niveau 10 que contre un boss qui le dépasse
    const ecart = puissant ? COMBAT.puissant.niveaux : defense ? defense.niveaux : 0;
    q = tirer(Math.max(3, Math.min(Math.max(10, niveau), niveau + ecart)));
    repondu = !!q.montrer; // [v43] pendant « Regarde bien… », ni pouvoir ni coup spécial
    $("#annonce", ecran).innerHTML = phase === "defense" ? `${annonceBoss()}<div class="message-jeu puissant">${defense.emoji} ${defense.nom} : réponds juste !</div>`
      : puissant ? `<div class="message-jeu puissant">💥 Coup puissant : −${COMBAT.puissant.degats + puissantFort} si tu réponds juste</div>` : `<div class="message-jeu puissant">⚔️ À toi d'attaquer !</div>`;
    $("#figure", ecran).innerHTML = q.figure || "";
    $("#choix", ecran).style.gridTemplateColumns = `repeat(${colonnes(q.choix)}, 1fr)`;
    const montrerChoix = () => {
      repondu = false;
      $("#enonce", ecran).innerHTML = enonceHTML(q.enonce);
      $("#choix", ecran).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
      $$("#choix button", ecran).forEach(b => b.onclick = () => repondre(+b.dataset.k, b));
      maj();
    };
    if (q.montrer) { $("#enonce", ecran).innerHTML = `<div class="petit">Regarde bien…</div>${q.montrer}`; setTimeout(montrerChoix, q.duree); }
    else montrerChoix();
    maj();
    window.scrollTo({ top: 0, behavior: "smooth" }); // les combattants restent visibles à chaque nouveau coup
  }

  // un coup qui s'écrit : juste du premier coup, il est plus fort ; recopié, l'attaque reste petite et la défense échoue
  async function questionEcrite() {
    mode("ecrire"); q = null; repondu = true; maj();
    window.scrollTo({ top: 0, behavior: "smooth" });
    const titre = defense ? `${special === "prepare" ? `${effetBoss().emoji} ${esc(Maj(coupBoss().nom))} !` : "👊 Il attaque !"} Écris pour contrer.` : "✒️ Coup d'encre : écris juste, il compte double.";
    const { force } = await ecrireMot($("#ecrire", ecran), prochain({ tps: tempsEcrit, irreguliers: IRREGULIERS_DE.includes(notion) }), { titre });
    if (!adv.isConnected) return;
    suiteReponse(force > 0 || (!defense && force === 0), "", force);
  }

  function repondre(k, bouton) {
    if (repondu) return;
    repondu = true;
    $$("#choix button", ecran).forEach(b => { b.disabled = true; });
    const juste = k === q.reponse;
    bouton.classList.add(juste ? "juste" : "faux");
    if (!juste) { $(`#choix [data-k="${q.reponse}"]`, ecran).classList.add("juste"); noterRatee("ile-" + m.region, q.enonce, nomNotion(spec, q)); }
    suiteReponse(juste, juste ? "" : q.explication || "", null);
  }

  // force : null pour une question à choix ; 2, 1 ou 0 pour un mot écrit
  async function suiteReponse(juste, explication, force) {
    const zone = $("#retour-q", ecran), enDefense = phase === "defense", recopie = force === 0;
    brouillard = false; // il se lève après une réponse
    adv.classList.remove("prepare", "gele");
    if (juste && !recopie) combo++;
    else { combo = 0; dernierBonus = 0; if (!juste) energie = Math.max(0, energie - COMBAT.energiePerdue); }
    if (force !== null) { mode("action"); $("#ecrire", ecran).innerHTML = ""; }
    let retour = enDefense ? (juste ? defendre() : await encaisser()) : juste ? toucher(force) : manquer();
    if (retour === null || !adv.isConnected) return;
    if (explication) retour += `<div class="explication-p lisible">${esc(explication)}</div>`;
    maj();
    if (force !== null) { $("#annonce", ecran).innerHTML = retour; await attendre(900); if (!adv.isConnected) return; $("#annonce", ecran).innerHTML = ""; }
    menu(retour, !juste);
  }

  // après un coup : le boss attaque et l'enfant choisit sa défense, ou bien c'est à lui et il choisit son attaque
  function menu(retour, rate = false) {
    const zone = $("#retour-q", ecran);
    if (coups <= 0) { tomber(adv); gagner(); }
    const fin = coups <= 0 ? "victoire" : etatEchoppe().vies <= 0 ? "defaite" : null;
    if (fin === "defaite") tomber(heros);
    let tourBoss = !fin && auBoss(rate);
    if (tourBoss && sauterBoss) { sauterBoss--; attaquesDepuis = 0; tourBoss = false; retour += `<div class="message-jeu ok">💨 ${esc(m.nom)} rate son attaque !</div>`; }
    if (tourBoss) preparerBoss();
    phase = tourBoss ? "defense" : "attaque";
    if (cadre.dataset.mode === "ecrire") mode("action");
    zone.innerHTML = retour;
    $("#annonce", ecran).innerHTML = tourBoss ? annonceBoss() : "";
    repondu = true; maj();
    const reserveMagie = etatIle().magies || [], libre = !fin && !tourBoss;
    const peutPuissant = libre && energie >= COMBAT.puissant.energie, peutMagie = libre && !brouillard && (magieOfferte || reserveMagie.length), peutAmis = libre && !amisAppeles;
    zone.insertAdjacentHTML("beforeend", tourBoss
      ? `<div class="suite-combat defenses">${COMBAT.defenses.map(d => `<button class="bouton defense-${d.cle}" data-defense="${d.cle}">${d.emoji} ${d.nom}<small>${d.texte}</small></button>`).join("")}</div>`
      : `<div class="suite-combat attaques"><button class="bouton" id="suite">${fin ? "Continuer ▶" : "⚔️ Attaquer"}</button>
      ${peutPuissant ? `<button class="bouton rouge" id="suite-fort">💥 Coup puissant<small>−${COMBAT.puissant.energie} énergies, plus dur</small></button>` : ""}
      ${peutMagie ? `<button class="bouton magie" id="suite-magie">✨ Magie<small>écris l'ordre</small></button>` : ""}
      ${peutAmis ? `<button class="bouton amis" id="suite-amis">${amis.map(a => a.emoji).join("")} Mes amis<small>écris l'ordre</small></button>` : ""}</div>`);
    let suite = false;
    const continuer = f => { if (suite) return; suite = true; f(); };
    $$("[data-defense]", ecran).forEach(b => b.onclick = () => continuer(() => question(b.dataset.defense)));
    if (!tourBoss) $("#suite", ecran).onclick = () => continuer(() => (fin === "victoire" ? victoire() : fin ? defaite() : question()));
    if (peutPuissant) $("#suite-fort", ecran).onclick = () => continuer(() => question("puissant"));
    if (peutMagie) $("#suite-magie", ecran).onclick = () => continuer(choisirMagie);
    if (peutAmis) $("#suite-amis", ecran).onclick = () => continuer(appelerAmis);
    $(".suite-combat", zone).scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  /* ---------- la magie et les amis : leur ordre s'écrit ---------- */

  // [v55] la magie de la formation est au choix ; ensuite, celles gagnées chez le sensei
  function choisirMagie() {
    vider(); mode("question");
    const reserveMagie = etatIle().magies || [], liste = magieOfferte ? MAGIES : MAGIES.filter(x => reserveMagie.includes(x.cle)), connu = (etatIle().faibles || {})[m.id];
    $("#annonce", ecran).innerHTML = `<div class="message-jeu puissant">✨ Quelle magie ? Il faudra écrire son ordre.</div>`;
    $("#retour-q", ecran).innerHTML = `<div class="choix-magies">${liste.map(x => `<button class="carte une-magie" data-magie="${x.cle}"><span class="emo-evt">${x.emoji}</span><b>${esc(x.nom)}</b><span>${esc(x.effet)}${connu === x.cle ? " · 🎯 son point faible" : ""}</span></button>`).join("")}</div>`;
    let prise = false;
    $$("[data-magie]", ecran).forEach(b => b.onclick = async () => {
      if (prise) return; prise = true;
      const cle = b.dataset.magie, x = MAGIES.find(y => y.cle === cle), offerte = magieOfferte;
      vider(); mode("ecrire");
      const { force } = await ecrireMot($("#ecrire", ecran), ordre(...auHasard(ORDRES[cle])), { titre: `${x.emoji} ${esc(x.nom)} : écris l'ordre.` });
      if (!adv.isConnected) return;
      if (offerte) magieOfferte = false;
      else { const l = [...(etatIle().magies || [])]; l.splice(l.indexOf(cle), 1); enregistrer({ magies: l }); }
      lancerMagie(x, force);
    });
  }
  async function lancerMagie(x, force) {
    mode("action"); vider();
    attaquesDepuis++; // la magie compte comme une attaque : le boss pourra répondre
    const cle = x.cle, faible = force > 0 && pointFaible(m.id) === cle;
    let degats = cle === "feu" ? 2 : cle === "foudre" ? 1 : 0;
    if (degats) degats += bonus.magie;
    if (faible) { // [v50] point faible découvert : noté sur la fiche du boss
      degats += COMBAT.faiblesse;
      enregistrer({ faibles: { ...etatIle().faibles, [m.id]: cle } });
    }
    if (force === 2) degats += 1; else if (force === 0 && degats) degats = 1;
    fx.crier(x.nom.toUpperCase() + " !"); dire(faible ? PHRASES.pointFaible : PHRASES.coupSpecial); rejouer(heros, "frappe");
    if (cle === "foudre") { son("fort"); setTimeout(() => fx.foudre(), 350); } else if (cle === "glace") { son("pare"); fx.averse("glace"); } else { son("sabre"); fx.jet(cle); }
    await attendre(850);
    if (!adv.isConnected) return;
    if (cle === "foudre") { bouclierBoss = false; energie = Math.min(COMBAT.energieMax, energie + 2); }
    if (cle === "glace") { sauterBoss++; adv.classList.add("gele"); }
    if (cle === "vent") { brouillard = false; premierCoup += 1; }
    const enerve = degats ? blesser(degats) : false;
    if (degats) { rejouer(adv, "recule-fort"); son("fort"); flotter(adv, `−${degats}`, "degat"); fx.pluie(cle, 90, 0.72, 0.55, 15); fx.secouer(); }
    maj();
    await attendre(900);
    if (adv.isConnected) menu(`<div class="message-jeu ok">${x.emoji} ${esc(x.nom)} ! ${faible ? "C'est son point faible ! " : ""}${degats ? `−${degats}` : ""} ${degats && !["glace", "foudre"].includes(cle) ? "" : esc(x.effet) + "."}</div>${enerve ? messageColere : ""}`);
  }

  async function appelerAmis() {
    vider(); mode("ecrire"); amisAppeles = true;
    const [verbe, suite] = auHasard(ORDRES_AMIS), sujet = amis.length > 1 ? "mes amis" : milieu(amis[0].nom);
    const { force } = await ecrireMot($("#ecrire", ecran), ordre(sujet, verbe, suite), { titre: `${amis.map(a => a.emoji).join(" ")} Appelle ${amis.length > 1 ? "tes amis" : "ton ami"} : écris l'ordre.` });
    if (!adv.isConnected) return;
    mode("action"); vider();
    await reposer(amis); // ils se reposent jusqu'à demain
    if (!adv.isConnected) return;
    fx.crier(amis.length > 1 ? "ATTAQUE DES AMIS !" : "ATTAQUE DE TON AMI !"); dire(PHRASES.attaqueAmis);
    await attendre(500);
    let enerve = false, total = 0;
    const els = $$("#amis span", ecran);
    attaquesDepuis++; // le boss pourra répondre
    for (const [i, el] of els.entries()) {
      if (!adv.isConnected) return;
      el.classList.add("charge"); son("sabre");
      await attendre(380);
      const n = force === 2 && i === els.length - 1 ? 2 : 1; // bien écrit du premier coup : le dernier frappe plus fort
      total += n; enerve = blesser(n) || enerve;
      bouclierBoss = false; rejouer(adv, "recule-fort"); son("fort"); flotter(adv, `−${n}`, "degat"); fx.pluie("or", 60, 0.72, 0.55, 14); fx.secouer(); maj();
      await attendre(480);
      el.classList.remove("charge");
      if (coups <= 0) break;
    }
    els.forEach(el => el.classList.add("dort"));
    if (adv.isConnected) menu(`<div class="message-jeu ok">Quelle équipe ! −${total} 🐾</div>${enerve ? messageColere : ""}<div class="petit-gris">Tes amis se reposent jusqu'à demain.</div>`);
  }

  /* ---------- les coups ---------- */

  // le ninja frappe ; « enPlus » : dégâts du coup, avant le combo, le clone et les accessoires
  function frapper(enPlus, mot, sorte = "coup") {
    let degats = enPlus;
    if (combo - dernierBonus >= COMBAT.comboBonus) { degats += 1; dernierBonus = combo; } // toutes les 3 bonnes réponses d'affilée
    if (bouclierBoss) {
      // le bouclier bloque ce coup ; les coups renforcés sont gardés pour la suite
      bouclierBoss = false;
      attaque(heros, adv, { bloque: true });
      return `<div class="message-jeu ok">Juste ! Son bouclier bloque ton coup, mais il se brise. 🛡️</div>`;
    }
    if (premierCoup) { degats += premierCoup; premierCoup = 0; }
    if (sabreFeu) { degats += 1; sabreFeu = false; sorte = "feu"; }
    if (clone) { degats += 1; clone--; }
    const enerve = blesser(degats);
    attaque(heros, adv, { texte: `−${degats}`, fort: degats > 1, sorte });
    if (degats > 1) dire(PHRASES.coupSpecial);
    if (degats > 2) fx.crier("QUEL COUP !");
    return `<div class="message-jeu ok">${mot || (degats > 1 ? "Quel coup !" : "Coup réussi !")} −${degats} ⚔️</div>${enerve ? messageColere : ""}`;
  }
  function toucher(force) {
    attaquesDepuis++;
    if (force === 0) return frapper(1, "Bien recopié !");
    energie = Math.min(COMBAT.energieMax, energie + 1);
    if (force) return frapper(force, force === 2 ? "Coup d'encre !" : "Bien écrit !", "encre");
    if (!puissant) return frapper(1);
    const n = COMBAT.puissant.degats + puissantFort; puissantFort = 0;
    return frapper(n);
  }
  function manquer() {
    attaquesDepuis++;
    attaque(heros, adv, { esquive: true });
    return `<div class="message-jeu non">Raté ! ${esc(m.nom)} évite ton coup.</div>`;
  }
  // défense réussie : rien ne le touche, même un coup spécial
  function defendre() {
    finSpecial();
    energie = Math.min(COMBAT.energieMax, energie + (defense.energie || 0));
    if (defense.cle === "contre") {
      attaque(adv, heros, { bloque: true }); dire(PHRASES.contre); fx.crier("CLANG !");
      const n = defense.degats + contreFort; contreFort = 0;
      return frapper(n, "Contre-attaque !", "or");
    }
    if (defense.cle === "parer") { attaque(adv, heros, { bloque: true }); dire(PHRASES.pare); return `<div class="message-jeu ok">Paré ! 🛡️ +${defense.energie} énergies</div>`; }
    attaque(adv, heros, { esquive: true }); dire(PHRASES.esquive);
    if (!esquivesFortes) return `<div class="message-jeu ok">Esquivé ! 🌀</div>`;
    esquivesFortes--;
    const enerve = blesser(1); flotter(adv, "−1", "degat");
    return `<div class="message-jeu ok">Esquivé ! Tes patins le touchent : −1 ⛸️</div>${enerve ? messageColere : ""}`;
  }
  // défense ratée : une vie en moins, et l'effet du coup spécial ; null si l'écran a été quitté
  async function encaisser() {
    const coup = special === "prepare" ? coupBoss() : null, effet = coup && coup.effet;
    finSpecial();
    if (parades) { parades--; dire(PHRASES.pare); attaque(adv, heros, { bloque: true }); return `<div class="message-jeu ok">Ton bouclier te protège ! 🛡️</div>`; }
    if (armure) { armure--; dire(PHRASES.pare); attaque(adv, heros, { bloque: true }); return `<div class="message-jeu ok">Ton armure te protège ! 🎋</div>`; }
    const perte = effet === "puissant" ? COMBAT.viesSpecial : 1;
    for (let i = 0; i < perte; i++) await perdreVie();
    if (!adv.isConnected) return null;
    attaque(adv, heros, { texte: `−${perte} ❤️`, fort: !!effet });
    if (coup) fx.crier(Maj(coup.nom) + " !");
    const suite = { puissant: `${perte} vies en moins.`, bouclier: "Une vie en moins, et il lève son bouclier.", soin: "Une vie en moins, et il se soigne.",
      vol: "Une vie en moins, et ton énergie est volée.", brouillard: "Une vie en moins, et le brouillard tombe." }[effet];
    if (effet === "bouclier") bouclierBoss = true;
    if (effet === "vol") energie = 0;
    if (effet === "brouillard") brouillard = true;
    if (effet === "soin") {
      const avant = coups; coups = Math.min(coupsMax, coups + COMBAT.soin);
      if (coups > avant) setTimeout(() => { rejouer(adv, "soigne"); son("soin"); fx.pluie("soin", 50, 0.72, 0.55); flotter(adv, `+${coups - avant}`, "soin"); }, IMPACT + 500);
    }
    return `<div class="message-jeu non">${effet ? `${esc(Maj(coup.nom))} ! ${suite}` : "Il te touche : une vie en moins."}</div>`;
  }

  /* ---------- la fin ---------- */

  // [v43] la victoire est enregistrée dès le dernier coup : partir avant « Continuer » ne la fait plus perdre
  let recompense = null;
  function gagner() {
    if (!recompense) {
      leconGardee = null;
      setTimeout(() => { fx.crier("VICTOIRE !"); fx.pluie("or", 140, 0.68, 0.45, 17); }, 700);
      recompense = (async () => {
        const e = etatIle(), res = await maitreIleBattu(m.id, m.rang);
        await enregistrer({ lecons: { ...e.lecons, [notion]: Date.now() } }); // cette formation est sue : le sensei passera à autre chose
        if (!res.deja && equipe(e).length < ILE.amisMax) await enregistrer({ equipe: [...equipe(e).map(a => a.id), cleBoss] });
        await terminer(etoiles + gain, "ile");
        return res;
      })();
    }
    return recompense;
  }
  const double = vautDouble(m); // [v48] domaine le moins travaillé
  const gain = bonus.etoiles + (actif("etoiles") ? ILE.etoilesCiel : 0) + (dejaBattu ? Math.round(ILE.etoilesMaitre(m.niveau, m.rang) / 4) : ILE.etoilesMaitre(m.niveau, m.rang) * (double ? 2 : 1)); // HYPOTHÈSE : un quart pour un boss déjà battu
  let montree = false;
  async function victoire() {
    if (montree) return; montree = true;
    const res = await gagner();
    if (!adv.isConnected) return;
    dire(res.deja ? PHRASES.maitreBattu : PHRASES.nouvelAmi);
    const s = res.suivant, dans = () => equipe().some(a => a.id === cleBoss);
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Tu as battu ${esc(milieu(m.nom))} !</h1>
        ${res.deja ? "" : `<div class="ami-gagne"><span class="${dessin ? "svg-boss" : ""}">${dessin || m.emoji}</span><p>« Tu es fort ! Je veux être ton ami. »</p></div>`}
        <div class="gros">⭐ +${etoiles + gain} étoiles</div>
        ${double ? `<div class="petit-gris">Étoiles doublées : tu t'entraînes moins dans ce domaine.</div>` : ""}
        ${res.deja ? "" : `<div class="annonces">${res.bandeau ? `<div class="carte annonce"><span class="bandeau-gagne" style="background:${res.bandeau[1]}"></span><div><b>Tu gagnes ${esc(res.bandeau[0])} !</b></div></div>` : ""}
        <div class="carte annonce gain-niveau"><span class="emo">🐷</span><div><b>${res.euros > 0 ? `+${euros(res.euros)} dans ta cagnotte !` : "Ta cagnotte est pleine cette semaine"}</b></div></div>
        ${m.rang === 1 ? `<div class="carte annonce"><span class="emo">📖</span><div><b>Un nouveau chapitre de « La Voie du Ninja » t'attend peut-être dans Lecture !</b></div></div>` : ""}
        ${s ? `<div class="carte annonce nouveau-boss"><span class="emo">${s.emoji}</span><div><b>Un boss plus fort prend sa place !</b><br>${esc(s.nom)}, niveau ${s.niveau}.</div></div>`
          : `<div class="carte annonce"><span class="emo">🚩</span><div><b>Case conquise ! Tu as battu ses ${ILE.rangs} boss.</b></div></div>`}</div>`}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          ${res.deja ? "" : `<button class="bouton jaune" id="equipe" ${dans() ? "disabled" : ""}>${dans() ? "🐾 Il est dans ton équipe" : "🐾 Dans mon équipe"}</button>`}
          <button class="bouton vert" id="carte">🗺️ La carte</button></div>
      </div>`;
    confettis(ecran, 150);
    if (!res.deja) $("#equipe", ecran).onclick = async ev => { const b = ev.currentTarget; b.disabled = true; if (!dans()) await choisirAmi(cleBoss); b.textContent = "🐾 Il est dans ton équipe"; };
    $("#carte", ecran).onclick = () => aller("ile");
  }

  // plus de vies : le boss réexplique avec d'autres questions ; réussi, une vie revient et la revanche commence tout de suite
  async function defaite() {
    if (etoiles) await terminer(etoiles, "ile");
    if (!adv.isConnected) return;
    ecran.innerHTML = `
      <div class="bravo">
        <h1>Plus de vies ! 💔</h1>
        <div class="ami-gagne"><span class="${dessin ? "svg-boss" : ""}">${dessin || m.emoji}</span><p>« Presque ! Je te réexplique ? Tu regagnes une vie, et on recommence. »</p></div>
        ${etoiles ? `<div class="gros">⭐ +${etoiles}</div>` : ""}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          <button class="bouton vert" id="lecon">📖 Réexplique-moi</button>
          <button class="bouton clair" id="carte">🗺️ La carte</button>
        </div>
      </div><div class="voile-ile" id="voile"></div><div class="bulle-syl" id="bulle-syl"></div>`;
    $("#lecon", ecran).onclick = () => ouvrirLecon($("#voile", ecran), $("#bulle-syl", ecran), r, m, () => {
      if (!ileOuverte()) { $("#voile", ecran).classList.remove("visible"); return; }
      ecran.innerHTML = ""; combat(ecran); // la revanche
    }, { imposee: lecon, retour: "⚔️ Revanche !" });
    $("#carte", ecran).onclick = () => aller("ile");
  }

  brancherSyllabes($("#enonce", ecran), bulle);
  adv.classList.add("entre");
  maj();
  formation();
}
