// Le parcours du combattant : la carte des 8 maîtres, et les combats contre les ninjas d'entraînement et les maîtres.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊, un mot touché n'est pas lu, il est découpé en syllabes.
// Seuls de courts cris de combat sont dits (« En garde ! », « Paré ! »), jamais l'énoncé ni les réponses.
import { MAITRES, PARCOURS, ECHOPPE } from "../config.js";
import { terminer, etatEchoppe } from "../jeux.js";
import { etatParcours, maitre, fini, etapePrete, niveauEtape, ninjaBattu, maitreBattu, perdreVie, utiliserPouvoir } from "../parcours.js";
import { questionDe } from "../parcours-questions.js";
import { syllabesDe } from "../dyslexie.js";
import { aller } from "../session.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, confettis } from "../outils.js";

// places des 8 maîtres sur la carte (en % de la carte), du pied au sommet de la montagne
const PLACES = [[10, 88], [32, 82], [51, 69], [29, 54], [54, 43], [79, 49], [72, 25], [90, 10]];
const coeurs = n => Array.from({ length: ECHOPPE.viesMax }, (_, k) => (k < n ? "❤️" : "🤍")).join("");

export function parcours(ecran) {
  const p = etatParcours(), toutFini = fini(), m = toutFini ? null : maitre(p.etape), pret = !toutFini && etapePrete(p.etape);
  const ech = etatEchoppe();
  const chemin = PLACES.map(([x, y]) => `${x * 7.8},${y * 6.8}`);
  const noeuds = MAITRES.map((mm, i) => {
    const e = i + 1, etatNoeud = e < p.etape ? "battu" : e === p.etape ? (etapePrete(e) ? "ici" : "bientot") : "ferme";
    const [x, y] = PLACES[i];
    return `<div class="noeud ${etatNoeud}" style="left:${x}%;top:${y}%">
      <span class="rond">${etatNoeud === "ferme" ? "🔒" : mm.emoji}</span>
      <span class="etiquette-noeud">${esc(mm.nom)}${etatNoeud === "battu" ? " ✓" : etatNoeud === "bientot" ? " · bientôt" : ""}</span></div>`;
  }).join("");
  const segments = Array.from({ length: PARCOURS.ninjasParEtape }, (_, k) => `<span class="${k < p.ninjas ? "fait" : ""}"></span>`).join("");
  const prochain = p.ninjas < PARCOURS.ninjasParEtape ? `⚔️ Ninja d'entraînement n° ${p.ninjas + 1}` : `⚔️ Défier ${m ? esc(m.nom) : ""}`;
  ecran.innerHTML = `
    <div class="entete">
      <h1>🗺️ Le parcours du combattant</h1>
      <div class="droite"><span class="puce">${p.bandeaux.length} maître${p.bandeaux.length > 1 ? "s" : ""} battu${p.bandeaux.length > 1 ? "s" : ""} sur ${MAITRES.length}</span>
        <button class="bouton clair petit" id="retour">◀ Le Dojo</button></div>
    </div>
    <div class="parcours">
      <div class="carte-monde">
        <svg viewBox="0 0 780 680" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 260 L120 140 L210 210 L330 60 L470 190 L560 110 L680 20 L780 90 L780 0 L0 0 Z" fill="#33503d"></path>
          <path d="M560 110 L680 20 L780 90 L780 150 L640 120 Z" fill="#e9e4d6" opacity=".35"></path>
          <path d="M0 680 L0 560 C 120 520, 240 600, 380 560 S 640 470, 780 520 L780 680 Z" fill="#2c4a36"></path>
          <polyline points="${chemin.join(" ")}" fill="none" stroke="#c9ced8" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round" opacity=".7"></polyline>
          <polyline points="${chemin.slice(0, Math.min(p.etape, MAITRES.length)).join(" ")}" fill="none" stroke="#f4c430" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"></polyline>
        </svg>
        ${noeuds}
      </div>
      <div class="carte panneau-maitre">
        ${toutFini ? `<div class="emo-maitre">🏆</div><h2>Tu as battu tous les maîtres !</h2><p>Tu es un vrai ninja.</p>` : `
        <span class="etape-puce">Étape ${p.etape} · niveau ${niveauEtape(p.etape)} sur 10</span>
        <div class="tete-maitre"><span class="emo-maitre">${m.emoji}</span><h2>${esc(m.nom)}</h2></div>
        <div class="spe">Sa spécialité : <b>${esc(m.spe)}</b></div>
        ${pret ? `
        <div class="ligne-p">Ninjas d'entraînement battus : ${p.ninjas} sur ${PARCOURS.ninjasParEtape}</div>
        <div class="segments">${segments}</div>
        <div class="ligne-p">Mes vies : <span class="coeurs-p">${coeurs(ech.vies)}</span></div>
        <div class="ligne-p petit-gris">À gagner : ${euros(PARCOURS.eurosMaitre(p.etape))} et ${esc(m.bandeau[0])}.</div>
        <button class="bouton rouge" id="combattre">${prochain}</button>
        <div class="message-jeu" id="msg-carte"></div>`
        : `<p class="ligne-p">Ce maître arrive bientôt. Entraîne-toi dans les salles en attendant !</p>`}`}
        ${p.bandeaux.length ? `<div class="bandeaux">${p.bandeaux.map(e => `<span title="${esc(maitre(e).bandeau[0])}" style="background:${maitre(e).bandeau[1]}"></span>`).join("")}</div>` : ""}
      </div>
    </div>`;
  $("#retour", ecran).onclick = () => aller("accueil");
  const b = $("#combattre", ecran);
  if (b) b.onclick = () => {
    if (p.ninjas >= PARCOURS.ninjasParEtape && etatEchoppe().vies <= 0) {
      const msg = $("#msg-carte", ecran); msg.className = "message-jeu non"; msg.textContent = PHRASES.plusDeVies;
      return;
    }
    aller("combat");
  };
}

// énoncé en mots touchables (un mot touché montre ses syllabes) ; « cle » surlignée par l'œil du hibou
function enonceHTML(texte, cle) {
  const morceaux = texte.split(/(\s+)/), propre = m => m.toLowerCase().replace(/[^\p{L}\d'’-]/gu, "").replace(/^(l|d|n|j|qu)['’]/, "");
  const mots = morceaux.map((m, i) => ({ m, i })).filter(x => !/^\s*$/.test(x.m));
  const voulu = cle ? cle.toLowerCase().split(/\s+/) : [];
  const marques = new Set();
  for (let d = 0; voulu.length && d + voulu.length <= mots.length && !marques.size; d++)
    if (voulu.every((v, j) => { const t = propre(mots[d + j].m), w = propre(v); return t === w || t.startsWith(w + "-"); })) voulu.forEach((_, j) => marques.add(mots[d + j].i));
  return morceaux.map((m, i) => /^\s*$/.test(m) ? m : `<span class="mot-p${marques.has(i) ? " hibou" : ""}">${esc(m)}</span>`).join("");
}
function syllabes(mot) {
  const propre = mot.replace(/[^\p{L}'’-]/gu, "");
  if (propre.length < 4) return "";
  const longueurs = syllabesDe(propre.toLowerCase());
  if (longueurs.length < 2) return "";
  let k = 0;
  return longueurs.map(n => { const s = propre.slice(k, k + n); k += n; return s; }).join(" · ");
}

export function combat(ecran) {
  const p = etatParcours();
  if (fini() || !etapePrete(p.etape)) { aller("parcours"); return; }
  const m = maitre(p.etape), estMaitre = p.ninjas >= PARCOURS.ninjasParEtape, niveau = niveauEtape(p.etape);
  const pvMax = estMaitre ? PARCOURS.pvMaitre : PARCOURS.pvNinja;
  const nom = estMaitre ? m.nom : `Ninja d'entraînement n° ${p.ninjas + 1}`;
  let pv = pvMax, nbQuestions = 0, etoiles = 0, pouvoirsUtilises = 0, bouclier = false, sabre = false, q = null, repondu = false;
  if (estMaitre && etatEchoppe().vies <= 0) { aller("parcours"); return; }

  ecran.innerHTML = `
    <div class="entete">
      <h1>⚔️ ${esc(nom)}</h1>
      <div class="droite"><span class="puce">${esc(estMaitre ? m.spe : "Entraînement : " + m.spe)}</span><button class="bouton clair petit" id="retour">◀ La carte</button></div>
    </div>
    <div class="arene arene-p">
      <div class="combattant heros"><div class="emo-combat" id="heros">🥷</div><div class="nom-combat">Toi</div>
        ${estMaitre ? `<div class="coeurs-p" id="vies"></div>` : ""}</div>
      <div class="etats-p" id="etats"></div>
      <div class="combattant adversaire"><div class="emo-combat" id="adv">${estMaitre ? m.emoji : "🥷"}</div><div class="nom-combat">${esc(nom)}</div><div class="pv" id="pv"></div></div>
    </div>
    <div class="carte enonce-p lisible" id="enonce"></div>
    <div class="choix-p" id="choix"></div>
    <div class="pouvoirs-p" id="pouvoirs"></div>
    <div class="retour-p" id="retour-q"></div>
    <div class="bulle-syl" id="bulle-syl"></div>`;
  $("#retour", ecran).onclick = () => aller("parcours");
  const adv = $("#adv", ecran), heros = $("#heros", ecran), bulle = $("#bulle-syl", ecran);
  const rejouer = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const majPv = () => { $("#pv", ecran).innerHTML = Array.from({ length: pvMax }, (_, i) => `<span class="${i < pv ? "plein" : ""}"></span>`).join(""); };
  const majVies = () => { if (estMaitre) $("#vies", ecran).textContent = coeurs(etatEchoppe().vies); };
  const majEtats = () => { $("#etats", ecran).innerHTML = `${bouclier ? "<span>🛡️ bouclier</span>" : ""}${sabre ? "<span>🔥 sabre</span>" : ""}`; };

  function majPouvoirs() {
    const sac = etatEchoppe().sac, reste = PARCOURS.pouvoirsParCombat - pouvoirsUtilises;
    const utiles = ECHOPPE.pouvoirs.filter(x => (sac[x.cle] || 0) > 0 && (estMaitre || x.cle !== "bouclier"));
    $("#pouvoirs", ecran).innerHTML = !utiles.length ? "" : `<span class="leg">Pouvoirs (encore ${reste}) :</span>` +
      utiles.map(x => `<button class="pouvoir-p" data-pouvoir="${x.cle}" ${reste <= 0 || repondu ? "disabled" : ""}>${x.emoji} ${esc(x.nom)} · ${sac[x.cle]}</button>`).join("");
    $$("[data-pouvoir]", ecran).forEach(b => b.onclick = () => activer(b.dataset.pouvoir));
  }
  async function activer(cle) {
    if (repondu || pouvoirsUtilises >= PARCOURS.pouvoirsParCombat) return;
    if (cle === "verite" && $$(".choix-p button.cache", ecran).length) return;
    if (cle === "hibou" && $(".hibou", ecran)) return;
    if ((cle === "bouclier" && bouclier) || (cle === "sabre" && sabre)) return;
    if (!(await utiliserPouvoir(cle))) return;
    pouvoirsUtilises++;
    if (cle === "verite") {
      const faux = $$(".choix-p button", ecran).filter(b => +b.dataset.k !== q.reponse);
      faux.sort(() => Math.random() - 0.5).slice(0, 2).forEach(b => { b.classList.add("cache"); b.disabled = true; });
    } else if (cle === "hibou") $("#enonce", ecran).innerHTML = enonceHTML(q.enonce, q.cle);
    else if (cle === "bouclier") bouclier = true;
    else if (cle === "sabre") sabre = true;
    majEtats(); majPouvoirs();
  }

  function question() {
    q = questionDe(m.specialite, niveau); repondu = false; nbQuestions++;
    bulle.classList.remove("visible");
    $("#enonce", ecran).innerHTML = enonceHTML(q.enonce);
    $("#choix", ecran).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
    $("#retour-q", ecran).innerHTML = "";
    $$("#choix button", ecran).forEach(b => b.onclick = () => repondre(+b.dataset.k, b));
    majPouvoirs();
  }

  async function repondre(k, bouton) {
    if (repondu) return;
    repondu = true;
    $$("#choix button", ecran).forEach(b => { b.disabled = true; });
    const zone = $("#retour-q", ecran);
    if (k === q.reponse) {
      bouton.classList.add("juste");
      const degats = sabre ? 2 : 1;
      if (sabre) { sabre = false; dire(PHRASES.coupSpecial); }
      pv = Math.max(0, pv - degats);
      etoiles += 1;
      rejouer(heros, "attaque"); rejouer(adv, degats > 1 ? "touche-fort" : "touche");
      zone.innerHTML = `<div class="message-jeu ok">${degats > 1 ? "Coup de sabre de feu ! 🔥" : "Coup réussi ! ⚔️"}</div>`;
    } else {
      bouton.classList.add("faux");
      $(`#choix [data-k="${q.reponse}"]`, ecran).classList.add("juste");
      rejouer(adv, "pare");
      let perte = "";
      if (estMaitre) {
        if (bouclier) { bouclier = false; perte = " Le bouclier te protège ! 🛡️"; }
        else { await perdreVie(); perte = " Une vie en moins."; majVies(); }
      }
      dire(PHRASES.pare);
      zone.innerHTML = `<div class="message-jeu non">Paré !${perte}</div><div class="explication-p lisible">${esc(q.explication)}</div>`;
    }
    majPv(); majEtats(); majPouvoirs();
    const fin = pv <= 0 ? "victoire" : estMaitre && etatEchoppe().vies <= 0 ? "defaite" : !estMaitre && nbQuestions >= PARCOURS.questionsMaxNinja ? "fuite" : null;
    zone.insertAdjacentHTML("beforeend", `<div style="text-align:center;margin-top:12px"><button class="bouton" id="suite">${fin ? "Continuer ▶" : "Coup suivant ▶"}</button></div>`);
    $("#suite", ecran).onclick = () => (fin === "victoire" ? victoire() : fin ? defaite(fin) : question());
  }

  async function victoire() {
    adv.classList.add("fumee");
    const gain = estMaitre ? PARCOURS.etoilesMaitre : PARCOURS.etoilesNinja;
    let resultat = null;
    if (estMaitre) resultat = await maitreBattu(); else await ninjaBattu();
    await terminer(etoiles + gain, "parcours");
    setTimeout(() => {
      ecran.innerHTML = `
        <div class="bravo">
          <h1>${estMaitre ? `Tu as battu ${esc(m.nom)} ! ${m.emoji}` : "Ninja d'entraînement battu ! 🥷"}</h1>
          <div class="gros">⭐ +${etoiles + gain} étoiles</div>
          ${resultat ? `<div class="carte annonce"><span class="bandeau-gagne" style="background:${resultat.bandeau[1]}"></span><div><b>Tu gagnes ${esc(resultat.bandeau[0])} !</b></div></div>
            <div class="carte annonce gain-niveau"><span class="emo">🐷</span><div><b>${resultat.euros > 0 ? `+${euros(resultat.euros)} dans ta cagnotte !` : "Ta cagnotte est pleine cette semaine"}</b></div></div>` : ""}
          <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
            <button class="bouton vert" id="carte">🗺️ Retour à la carte</button>
          </div>
        </div>`;
      confettis(ecran, estMaitre ? 150 : 60);
      dire(estMaitre ? PHRASES.maitreBattu : PHRASES.ninjaBattu);
      $("#carte", ecran).onclick = () => aller("parcours");
    }, 900);
  }

  async function defaite(raison) {
    if (etoiles) await terminer(etoiles, "parcours");
    ecran.innerHTML = `
      <div class="bravo">
        <h1>${raison === "fuite" ? "Le ninja s'échappe ! 💨" : "Plus de vies ! 💔"}</h1>
        <div class="lisible" style="font-size:26px;max-width:720px;text-align:center">${esc(raison === "fuite" ? PHRASES.ninjaFuit : PHRASES.plusDeVies)}</div>
        ${etoiles ? `<div class="gros">⭐ +${etoiles}</div>` : ""}
        <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center">
          <button class="bouton clair" id="carte">🗺️ La carte</button>
          ${raison === "fuite" ? `<button class="bouton vert" id="encore">⚔️ Recommencer</button>` : `<button class="bouton" id="echoppe">🏮 L'échoppe</button>`}
        </div>
      </div>`;
    $("#carte", ecran).onclick = () => aller("parcours");
    if ($("#encore", ecran)) $("#encore", ecran).onclick = () => combat(ecran);
    if ($("#echoppe", ecran)) $("#echoppe", ecran).onclick = () => aller("echoppe");
  }

  // un mot touché : ses syllabes dans une bulle (aide écrite, sans voix)
  $("#enonce", ecran).addEventListener("click", e => {
    const mot = e.target.closest(".mot-p");
    if (!mot) { bulle.classList.remove("visible"); return; }
    const s = syllabes(mot.textContent);
    if (!s) { bulle.classList.remove("visible"); return; }
    bulle.textContent = s;
    const r = mot.getBoundingClientRect();
    bulle.style.left = Math.max(10, Math.min(r.left, innerWidth - 320)) + "px";
    bulle.style.top = Math.max(10, r.top - 64) + "px";
    bulle.classList.add("visible");
  });

  majPv(); majVies(); majEtats();
  dire(PHRASES.enGarde);
  question();
}
