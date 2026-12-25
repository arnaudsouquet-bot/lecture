// [v40] L'île des maîtres (maquettes Terrain et Repos) : carte libre en cases, brouillard, 24 cases de boss (3 à la suite, v45)
// dans 8 régions, et en chemin des coffres, des défis éclair, des ninjas errants et des pièges du brouillard.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊, un mot touché est découpé en syllabes.
// À 0 vie, l'île est fermée : la place du ninja, ses étoiles et ses accessoires sont gardés.
import { ILE, ECHOPPE, COMBAT } from "../config.js";
import { ILES } from "../iles.js";
import { salle } from "../salles.js";
import { etatEchoppe, soldeEtoiles, terminer, equipes } from "../jeux.js";
import { etatIle, regionDe, region, maitreEn, bossActuel, totalBattus, TOTAL_BOSS, difficulte, estVu, evenementEn, avancer, evenementFait, chemin, pas, ileOuverte, niveauRegion, preparerJour,
  lieu, estBateau, estAccessible, dejaVisitee, voyager, battusSur, bossSur, maitreIle, domaineAAider, vautDouble } from "../ile.js";
import { preparation, entrainerPour } from "../entrainement.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { ouvrirMagasin } from "./echoppe.js";
import { choisirMaitre } from "./combat.js";
import { aller } from "../session.js";
import { ecrire } from "../store.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, hasard, melangerChoix, questionNeuve, confettis } from "../outils.js";

const NIVEAUX = { portee: "À ta portée", fort: "Un peu plus fort que toi", tresfort: "Très fort : entraîne-toi avant" };
const EMOJI_EVT = { coffre: "🎁", defi: "⚡", errant: "🥷", piege: "🌫️" };
let choisi = null; // maître sélectionné sur la carte
export const voirBoss = id => { choisi = id; };

export function ile(ecran) {
  if (!ileOuverte()) return repos(ecran);
  let marche = false;
  // « Voir le boss » peut viser une autre île : le bateau y emmène d'abord
  const vise = choisi && maitreIle(choisi);
  if (vise && vise.ile !== lieu().cle) voyager(vise.ile);
  preparerJour();

  function rendre() {
    const e = etatIle(), ech = etatEchoppe(), [nx, ny] = e.pos, ici = lieu();
    const nouvelle = ILES.some(i => estAccessible(i, e) && !dejaVisitee(i.cle)), aider = ici !== ILES[0] ? domaineAAider() : null;
    const cases = [];
    for (let y = 0; y < ILE.lignes; y++) for (let x = 0; x < ILE.colonnes; x++) {
      const r = regionDe(x, y), vu = estVu(e, x, y), place = maitreEn(x, y), m = place && bossActuel(place.id, e), evt = vu && evenementEn(e, x, y);
      const moi = x === nx && y === ny;
      let contenu = "";
      if (moi) contenu = `<span class="ninja-ile">🥷</span>`;
      else if (m && vu) contenu = `<span class="maitre-ile rang${m.rang} ${m.conquis ? "battu" : difficulte(m)}">${m.emoji}<b>${m.conquis ? "✓" : preparation(m, e).ouvert ? m.niveau : "🔒"}</b></span>`;
      else if (m) contenu = `<span class="maitre-ile cache">?</span>`;
      else if (estBateau(x, y)) contenu = `<span class="evt bateau">⛵</span>`;
      else if (evt && evt.type !== "piege") contenu = `<span class="evt">${EMOJI_EVT[evt.type]}</span>`;
      const choisie = choisi && m && m.id === choisi ? " choisie" : "";
      cases.push(`<button class="case-ile ${vu ? "" : "brume"}${choisie}" data-case="${x},${y}" style="--c:${r.couleur}" aria-label="${esc(r.nom)}">${contenu}</button>`);
    }
    // noms des régions, posés au milieu de leur zone
    const noms = ici.regions.map(r => {
      const [x0, y0, x1, y1] = r.zone, cx = (x0 + x1 + 1) / 2 / ILE.colonnes * 100, cy = (y0 + 0.2) / ILE.lignes * 100;
      return `<span class="nom-region" style="left:${cx}%;top:${cy}%;max-width:${(x1 - x0 + 1) / ILE.colonnes * 100}%">${r.emoji} ${esc(r.nom)}${aider && r.salle === aider ? " ⭐×2" : ""}</span>`;
    }).join("");
    const m = choisi && bossActuel(choisi, e);
    ecran.innerHTML = `
      <div class="entete">
        <h1>${ici.emoji} ${esc(ici.nom)}</h1>
        <div class="droite">
          <button class="bouton ${nouvelle ? "jaune" : "clair"} petit" id="bateau">⛵ ${nouvelle ? "Nouvelle île !" : "Les îles"}</button>
          <span class="puce" title="Boss battus sur cette île">👹 ${battusSur(ici.cle, e)} / ${bossSur(ici.cle)}</span>
          <span class="puce">❤️ ${ech.vies} / ${ECHOPPE.viesMax}</span>
          <span class="points-coin">⭐ ${soldeEtoiles()}</span>
          <button class="bouton clair petit" id="magasin">🏮 Magasin</button>
          <button class="bouton clair petit" id="retour">◀ Dojo</button>
        </div>
      </div>
      <div class="ile ile-${ici.cle}">
        <div class="carte-ile" style="grid-template-columns:repeat(${ILE.colonnes},minmax(0,1fr))">${cases.join("")}${noms}</div>
        <div class="carte panneau-ile">
          ${m ? panneauMaitre(m) : `<h2>${esc(regionDe(nx, ny).emoji)} ${esc(regionDe(nx, ny).nom)}</h2>
            <p class="lisible petit">Touche n'importe quel endroit : ton ninja y marche. En chemin, coffres, défis éclair et ninjas errants.</p>
            ${aider ? `<p class="lisible petit aide-ile">⭐×2 en ce moment : les boss du domaine « ${esc(salle(aider).nom)} ».</p>` : ""}`}
          ${m ? "" : `<div class="legende-ile">
            <div class="leg">Niveau du maître</div>
            <div><span class="pastille portee"></span> À ta portée</div>
            <div><span class="pastille fort"></span> Un peu plus fort que toi</div>
            <div><span class="pastille tresfort"></span> Très fort : entraîne-toi avant</div>
            <div><span class="pastille brume"></span> Brouillard : zone pas encore visitée</div>
          </div>`}
        </div>
      </div>
      <div class="voile-ile" id="voile"></div>
      <div class="bulle-syl" id="bulle-syl"></div>`;
    $("#retour", ecran).onclick = () => aller("accueil");
    $("#bateau", ecran).onclick = () => { if (!marche) lesIles(); };
    $("#magasin", ecran).onclick = () => ouvrirMagasin("accessoires", "ile");
    $$("[data-case]", ecran).forEach(b => b.onclick = () => toucher(...b.dataset.case.split(",").map(Number)));
    const y = $("#y-aller", ecran);
    if (y) y.onclick = () => allerVers([m.x, m.y], true);
    const s = $("#s-entrainer", ecran);
    if (s) s.onclick = () => entrainerPour(m);
  }

  function panneauMaitre(m) {
    const r = region(m.region), battu = m.conquis, d = difficulte(m), p = preparation(m);
    return `<span class="etape-puce">${esc(r.nom)} · niveau ${m.niveau}</span>
      <div class="rangs-boss">${Array.from({ length: ILE.rangs }, (_, i) => `<i class="${i < m.rang - 1 || battu ? "ok" : i === m.rang - 1 ? "ici" : ""}"></i>`).join("")} Boss ${m.rang} sur ${ILE.rangs}</div>
      <div class="tete-maitre"><span class="emo-maitre">${m.emoji}</span><h2>${esc(m.nom)}</h2></div>
      <div class="petit-gris">${esc(regionDomaine(r))} · ${p.coups} coups pour le battre${p.force ? ` <b class="force">💪 −${p.force} grâce au Dojo</b>` : ""}</div>
      ${p.ouvert ? `<button class="bouton ${battu ? "clair" : "rouge"}" id="y-aller">⚔️ ${battu ? "Le redéfier" : "Combattre"}</button>`
        : `<div class="sceau">🔒 <b>Sceau : ${p.faites} sur ${p.requis}</b><br>Réussis ${p.requis - p.faites > 1 ? `${p.requis - p.faites} séries` : "une série"} au Dojo pour l'ouvrir.</div>`}
      <button class="bouton ${p.ouvert ? "clair" : "vert"}" id="s-entrainer">🥋 M'entraîner</button>
      <ul class="coups-boss">${m.specials.map(s => `<li>${COMBAT.effets[s.effet].emoji} <b>${esc(s.nom)}</b> : ${COMBAT.effets[s.effet].texte}</li>`).join("")}</ul>
      ${p.ouvert ? `<div class="niveau-maitre ${battu ? "battu" : d}">${battu ? "✓ Case conquise : les 3 boss sont battus" : NIVEAUX[d]}</div>` : ""}
      <p class="petit-gris">${battu ? `⭐ +${Math.round(ILE.etoilesMaitre(m.niveau, m.rang) / 4)}` : `⭐ +${ILE.etoilesMaitre(m.niveau, m.rang) * (vautDouble(m) ? 2 : 1)}${vautDouble(m) ? " (double)" : ""} · ${euros(ILE.eurosMaitre(m.niveau, m.rang))}${m.rang === 1 ? ` · ${esc(r.bandeau[0])}` : ""}`}</p>`;
  }
  const regionDomaine = r => (r.salle ? salle(r.salle).nom : r.nom);

  // [v48] le bateau : choisir une île
  function lesIles() {
    const e = etatIle(), total = totalBattus(e), voile = $("#voile", ecran);
    voile.innerHTML = `<div class="carte boite-evt"><h2>⛵ Où veux-tu aller ?</h2>
      <div class="choix-iles">${ILES.map(i => {
        const ouverte = estAccessible(i, e), la = i === lieu(), reste = i.requis - total;
        return `<button class="carte une-ile ${ouverte ? "" : "fermee"} ${la ? "ici" : ""}" data-ile="${i.cle}" ${ouverte ? "" : "disabled"}>
          <span class="emo-evt">${ouverte ? i.emoji : "🔒"}</span><b>${esc(i.nom)}</b>
          <span>${ouverte ? `👹 ${battusSur(i.cle, e)} / ${bossSur(i.cle)}` : `Encore ${reste} boss à battre`}</span>
          <span class="petit-gris">${la ? "Tu es ici" : ouverte && !dejaVisitee(i.cle) ? "Nouvelle !" : ""}</span></button>`;
      }).join("")}</div>
      <p class="petit-gris">Boss battus en tout : ${total} / ${TOTAL_BOSS}</p>
      <button class="bouton clair" id="fermer">Rester ici</button></div>`;
    voile.classList.add("visible");
    $("#fermer", voile).onclick = () => voile.classList.remove("visible");
    $$("[data-ile]", voile).forEach(b => b.onclick = async () => {
      if (b.dataset.ile === lieu().cle) { voile.classList.remove("visible"); return; }
      choisi = null;
      if (!await voyager(b.dataset.ile) || !ecran.isConnected) return;
      rendre();
      dire(PHRASES[lieu().phrase]);
    });
  }

  function toucher(x, y) {
    if (marche) return;
    const e = etatIle(), m = maitreEn(x, y);
    if (m && estVu(e, x, y)) { choisi = m.id; rendre(); return; }
    choisi = null;
    if (estBateau(x, y) && e.pos[0] === x && e.pos[1] === y) return lesIles();
    allerVers([x, y], false);
  }

  // le ninja marche case par case (2 avec les bottes de vent) ; il s'arrête sur un événement
  function allerVers(cible, combattre) {
    if (marche) return; // [v43] une seule marche à la fois
    const etapes = chemin(etatIle().pos, cible);
    if (!etapes.length) { if (combattre) lancerCombat(); return; }
    marche = true;
    const p = pas();
    let i = 0;
    const suivant = async () => {
      i = Math.min(etapes.length, i + p);
      // les cases sautées par les bottes sont quand même découvertes
      for (let k = Math.max(0, i - p); k < i; k++) await avancer(...etapes[k]);
      if (!ecran.isConnected) return; // [v43] l'enfant a quitté l'île pendant un pas
      const [x, y] = etapes[i - 1], e = etatIle();
      rendre();
      const evt = evenementEn(e, x, y) || (p > 1 && i >= 2 && evenementEn(e, ...etapes[i - 2]));
      if (evt) { marche = false; return evenement(evt); }
      if (i < etapes.length) setTimeout(suivant, 220);
      else { marche = false; if (combattre) lancerCombat(); else if (estBateau(x, y)) lesIles(); }
    };
    suivant();
  }

  function lancerCombat() {
    if (!choisi || !preparation(bossActuel(choisi)).ouvert) return;
    choisirMaitre(choisi);
    aller("combat");
  }

  /* ---------- événements en chemin ---------- */

  async function evenement(evt) {
    const r = regionDe(evt.x, evt.y);
    const niveau = Math.min(10, Math.max(3, niveauRegion(r)));
    const specs = r.specs || ["calcul"];
    const voile = $("#voile", ecran);
    voile.classList.add("visible");
    if (evt.type === "coffre") {
      // [v42] un coffre donne des étoiles, un pouvoir ou une vie (HYPOTHÈSE : 60 %, 25 %, 15 %)
      const ech = etatEchoppe(), tirage = Math.random();
      const pouvoirsLibres = ECHOPPE.pouvoirs.filter(p => (ech.sac[p.cle] || 0) < ECHOPPE.stockMax);
      let gain;
      await evenementFait(evt.x, evt.y);
      if (tirage > 0.85 && ech.vies < ECHOPPE.viesMax) { await ecrire("echoppe", { ...ech, vies: ech.vies + 1 }); gain = "❤️ +1 vie"; }
      else if (tirage > 0.6 && pouvoirsLibres.length) {
        const p = pouvoirsLibres[Math.floor(Math.random() * pouvoirsLibres.length)];
        await ecrire("echoppe", { ...ech, sac: { ...ech.sac, [p.cle]: (ech.sac[p.cle] || 0) + 1 } }); gain = `${p.emoji} ${esc(p.nom)}`;
      } else { const n = hasard(...ILE.etoilesCoffre); await terminer(n, "ile"); gain = `⭐ +${n}`; }
      dire(PHRASES.coffre);
      voile.innerHTML = `<div class="carte boite-evt"><div class="emo-evt">🎁</div><h2>Un coffre !</h2><div class="gros">${gain}</div>
        <button class="bouton vert" id="fermer">Continuer ▶</button></div>`;
      confettis(voile, 40);
      $("#fermer", voile).onclick = () => { voile.classList.remove("visible"); rendre(); };
      return;
    }
    const titres = { defi: ["⚡", "Défi éclair !", PHRASES.defiEclair], errant: ["🥷", "Un ninja errant te défie !", PHRASES.ninjaErrant], piege: ["🌫️", "Le brouillard t'a piégé !", PHRASES.piege] };
    const [emo, titre, phrase] = titres[evt.type];
    const total = evt.type === "defi" ? 1 : evt.type === "errant" ? 3 : (equipes().includes("cape") ? 1 : ILE.questionsPiege);
    let n = 0, justes = 0, etoiles = 0;
    const vues = new Set();
    dire(phrase);
    const consigne = evt.type === "piege" ? `Réponds juste ${total > 1 ? `${total} fois` : "une fois"} pour sortir.` : evt.type === "errant" ? "Trois questions. Pas de vie en jeu." : "Une question. Pas de vie en jeu.";

    function poser() {
      const q = questionNeuve(() => melangerChoix(questionDe(specs[n % specs.length], niveau)), vues);
      voile.innerHTML = `<div class="carte boite-evt">
        <div class="tete-evt"><span class="emo-evt">${emo}</span><div><h2>${titre}</h2><div class="petit-gris">${esc(consigne)}</div></div></div>
        <div class="enonce-p lisible" id="enonce-evt"></div>
        <div class="figure-q">${q.figure || ""}</div>
        <div class="choix-p" id="choix-evt" style="grid-template-columns:repeat(${colonnes(q.choix)},1fr)"></div>
        <div id="retour-evt"></div></div>`;
      const montrerQuestion = () => {
        $("#enonce-evt", voile).innerHTML = enonceHTML(q.enonce);
        $("#choix-evt", voile).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
        $$("#choix-evt button", voile).forEach(b => b.onclick = () => repondre(+b.dataset.k, b, q));
      };
      if (q.montrer) { $("#enonce-evt", voile).innerHTML = `<div class="lisible petit">Regarde bien…</div>${q.montrer}`; setTimeout(montrerQuestion, q.duree); }
      else montrerQuestion();
      brancherSyllabes($("#enonce-evt", voile), $("#bulle-syl", ecran));
    }
    let repondu = false;
    async function repondre(k, bouton, q) {
      if (repondu) return;
      repondu = true;
      $$("#choix-evt button", voile).forEach(b => { b.disabled = true; });
      const juste = k === q.reponse;
      bouton.classList.add(juste ? "juste" : "faux");
      if (!juste) $(`#choix-evt [data-k="${q.reponse}"]`, voile).classList.add("juste");
      n++;
      if (juste) { justes++; etoiles += evt.type === "defi" ? ILE.etoilesDefi : evt.type === "errant" ? ILE.etoilesErrant : 1; }
      const fini = evt.type === "piege" ? justes >= total : n >= total;
      if (fini && evt.type === "errant" && justes === total) etoiles += 4; // les trois justes : bonus
      $("#retour-evt", voile).innerHTML = `<div class="message-jeu ${juste ? "ok" : "non"}">${juste ? "Juste !" : "Pas cette fois."}</div>
        ${juste ? "" : `<div class="explication-p lisible">${esc(q.explication || "")}</div>`}
        <div style="text-align:center;margin-top:10px"><button class="bouton" id="suite-evt">${fini ? "Continuer ▶" : "Question suivante ▶"}</button></div>`;
      let suite = false;
      $("#suite-evt", voile).scrollIntoView({ block: "nearest" }); // toujours visible, même sous un dessin
      $("#suite-evt", voile).onclick = async () => {
        if (suite) return; suite = true;
        if (!fini) { repondu = false; return poser(); }
        await evenementFait(evt.x, evt.y);
        if (etoiles) await terminer(etoiles, "ile");
        if (evt.type === "piege") dire(PHRASES.sorti);
        voile.innerHTML = `<div class="carte boite-evt"><div class="emo-evt">${evt.type === "piege" ? "☀️" : etoiles ? "🎉" : "💨"}</div>
          <h2>${evt.type === "piege" ? "Tu es sorti du brouillard !" : etoiles ? "Bien joué !" : "Le défi est passé."}</h2>
          ${etoiles ? `<div class="gros">⭐ +${etoiles}</div>` : ""}<button class="bouton vert" id="fermer">Continuer ▶</button></div>`;
        $("#fermer", voile).onclick = () => { voile.classList.remove("visible"); rendre(); };
      };
    }
    poser();
  }

  rendre();
  dire(PHRASES[lieu().phrase]);
}

// [v40, maquette Repos] plus de vies : l'île est fermée
function repos(ecran) {
  const solde = soldeEtoiles();
  ecran.innerHTML = `
    <div class="entete"><h1>💤 Plus de vies</h1><div class="droite"><button class="bouton clair petit" id="retour">◀ Dojo</button></div></div>
    <div class="repos carte">
      <div style="font-size:72px">🌙</div>
      <h2>Plus de vies pour l'instant</h2>
      <p class="lisible">L'île est fermée. Retourne au Dojo : chaque série réussie te rend une vie.</p>
      <div class="carte prochaine-vie"><b>Ta prochaine vie</b><span>Réussis une série du Dojo (75 % de bonnes réponses ou plus), ou gagne un duel des tables. Demain matin, tu retrouves aussi ${ECHOPPE.viesParJour} vies.</span></div>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="bouton vert" id="dojo">🥋 Aller au Dojo</button>
        <button class="bouton rouge ${solde < ECHOPPE.prixVie ? "terne" : ""}" id="vie">Acheter une vie · ⭐ ${ECHOPPE.prixVie}</button>
      </div>
      <p class="petit-gris">Ta place sur l'île, tes étoiles et tes accessoires sont gardés.</p>
    </div>`;
  dire(PHRASES.ileFermee);
  $("#retour", ecran).onclick = () => aller("accueil");
  $("#dojo", ecran).onclick = () => aller("accueil");
  $("#vie", ecran).onclick = () => ouvrirMagasin("vies", "ile");
}
