// Les quatre premiers jeux de la licorne. Une partie = 5 tours, puis une étoile.
// Jamais de « perdu » : 1re erreur, la voix redit ; 2e erreur, la bonne réponse brille et l'enfant la touche.
import { aller } from "../session.js";
import { direSuite } from "../voix.js";
import { $, $$, melanger, confettis } from "../outils.js";
import { MOTS, LETTRES, COULEURS, PHRASES_LIC as P, PROCHES_SONS, QUESTIONS_PAR_PARTIE, PARTIES_MONTREES, motDe, nbSyllabes } from "./donnees.js";
import { etat, finirPartie, noterLettre, noterTrace, lettresDePartie, surprises } from "./etat.js";
import { licorne, image } from "./dessin.js";
import { zoneDeTrace } from "./trace.js";

const auHasard = l => l[Math.floor(Math.random() * l.length)];
const bravo = () => auHasard([P.bravoA, P.bravoB, P.bravoC, P.oui]);
const attendre = ms => new Promise(ok => setTimeout(ok, ms));
const morceau = m => typeof m === "string" ? { texte: m } : m;
// le son d'une lettre : l'enregistrement d'un parent s'il existe (voir voix.js), sinon la voix de l'app
export const sonDe = l => ({ texte: LETTRES[l].dit, son: l });

// déroule une partie ; tour(i, zone, dis) rend vrai si réussi du premier coup.
// dis(morceaux) parle ; dis.consigne(morceaux) parle et sera redit par le bouton 🔊
function jeu(nom, titre, preparer) {
  return ecran => {
    ecran.classList.add("lic");
    ecran.innerHTML = `
      <div class="l-haut">
        <button class="l-rond" id="l-maison" aria-label="Retour">🏠</button>
        <div class="l-pas">${"<span></span>".repeat(QUESTIONS_PAR_PARTIE)}</div>
        <button class="l-rond hp" id="l-hp" aria-label="Réécouter">🔊</button>
      </div>
      <div class="l-zone"></div>`;
    const zone = $(".l-zone", ecran), hp = $("#l-hp", ecran), pas = $$(".l-pas span", ecran);
    let consigne = [];
    const redire = () => direSuite(consigne.map(morceau), { bouton: hp });
    const dis = morceaux => direSuite(morceaux.map(morceau));
    // [v47] le nom du jeu est dit une fois, en entrant : l'image du bouton ne suffit pas à le reconnaître
    let entree = [titre];
    dis.consigne = morceaux => {
      consigne = morceaux;
      const avant = entree; entree = [];
      return direSuite([...avant, ...morceaux].map(morceau), { bouton: hp });
    };
    dis.rien = () => { entree = []; };
    hp.onclick = redire;
    $("#l-maison", ecran).onclick = () => aller("licorne");

    (async () => {
      const tour = preparer();
      let reussies = 0;
      for (let i = 0; i < QUESTIONS_PAR_PARTIE; i++) {
        pas[i].className = "ici";
        if (await tour(i, zone, dis)) reussies++;
        if (!zone.isConnected) return;
        pas[i].className = "fait";
      }
      const surprise = await finirPartie(nom, reussies, QUESTIONS_PAR_PARTIE);
      if (!zone.isConnected) return;
      zone.innerHTML = `<div class="l-fin"><div class="l-grande-etoile">⭐</div><div class="l-heros">${licorne(surprises())}</div>
        <div class="l-suite"><button class="l-rond l-gros" data-c="non" aria-label="Retour à l'arc-en-ciel">🌈</button><button class="l-rond l-gros" data-c="oui" aria-label="Rejouer">🔁</button></div></div>`;
      confettis(ecran, surprise ? 120 : 50);
      $("[data-c=non]", zone).onclick = () => aller("licorne");
      $("[data-c=oui]", zone).onclick = () => jeu(nom, titre, preparer)(ecran);
      dis.consigne(surprise ? [P.etoile, P.surprise] : [P.etoile]);
    })();
  };
}

// attend la bonne réponse parmi des boutons [data-c] ; rend vrai si elle est trouvée du premier coup
function repondre(zone, bonne, { erreur, dis }) {
  return new Promise(fini => {
    let erreurs = 0;
    const boutons = $$("[data-c]", zone);
    boutons.forEach(b => b.onclick = () => {
      if (b.dataset.c === bonne) {
        boutons.forEach(x => { x.onclick = null; x.classList.remove("brille"); x.classList.toggle("efface", x !== b); });
        b.classList.add("juste");
        return fini(erreurs === 0);
      }
      erreurs++;
      b.classList.add("non"); setTimeout(() => b.classList.remove("non"), 500);
      if (erreurs === 1) return erreur();
      boutons.forEach(x => { x.classList.toggle("brille", x.dataset.c === bonne); x.classList.toggle("efface", x.dataset.c !== bonne); });
      dis([P.celleLa]);
    });
  });
}

/* ---------- 1. les syllabes ---------- */
export const syllabes = jeu("syllabes", P.jeuSyllabes, () => {
  // des mots de 1, 2 et 3 syllabes dans chaque partie
  const par = n => melanger(MOTS.filter(m => m.syll && nbSyllabes(m) === n));
  const mots = melanger([...par(1).slice(0, 1), ...par(2).slice(0, 2), ...par(3).slice(0, 2)]);
  // [v47] les premières fois, la licorne montre d'abord avec un autre mot
  const montrer = etat().parties.filter(p => p.jeu === "syllabes").length < PARTIES_MONTREES;
  const modele = ["moto", "lapin", "panda"].map(motDe).find(m => !mots.includes(m)); // 2 syllabes bien nettes
  return async (i, zone, dis) => {
    if (i === 0 && montrer) {
      zone.innerHTML = `<div class="l-syll"><div class="l-image">${image(modele)}</div><div class="l-nuage"><span class="l-emoji">☁️</span><span class="l-gouttes">${"<i></i>".repeat(2)}</span></div></div>`;
      const bouts = modele.syll.split(","), gouttes = $$(".l-gouttes i", zone);
      await dis([P.jeuSyllabes, P.montre, modele.mot, { texte: modele.syll, mots: gouttes.map((el, k) => ({ el, debut: k ? bouts[0].length + 1 : 0 })) }, P.aToi]);
      if (!zone.isConnected) return false;
      dis.rien();
    }
    const m = mots[i], n = nbSyllabes(m);
    zone.innerHTML = `<div class="l-syll"><div class="l-image">${image(m)}</div>
      <button class="l-nuage" aria-label="Taper une syllabe"><span class="l-emoji">☁️</span><span class="l-gouttes"></span></button></div>
      <div class="l-bas"><button class="l-rond l-refaire" aria-label="Recommencer" disabled>↺</button><button class="l-valider" aria-label="C'est fini" disabled>✔</button></div>`;
    const nuage = $(".l-nuage", zone), gouttes = $(".l-gouttes", zone), ok = $(".l-valider", zone), refaire = $(".l-refaire", zone);
    let coups = 0, erreurs = 0, montre = false;
    const dessiner = () => { gouttes.innerHTML = "<i></i>".repeat(coups); ok.disabled = refaire.disabled = !coups; };
    // montre les morceaux : une goutte s'allume à chaque syllabe
    const decouper = () => {
      gouttes.innerHTML = "<i></i>".repeat(n);
      const bouts = m.syll.split(",");
      let debut = 0;
      const mots = $$("i", gouttes).map((el, k) => { const d = debut; debut += bouts[k].length + 1; return { el, debut: d }; });
      return [P.ecouteMorceaux, { texte: m.syll, mots }];
    };
    dis.consigne(i ? [m.mot, P.syllabesCourt] : [m.mot, P.syllabes, m.mot]);
    return new Promise(fini => {
      nuage.onclick = () => {
        if (montre || coups >= 5) return;
        coups++; dessiner();
        nuage.classList.remove("tape"); void nuage.offsetWidth; nuage.classList.add("tape");
      };
      refaire.onclick = () => { if (!montre) { coups = 0; dessiner(); } };
      ok.onclick = async () => {
        if (montre || !coups) return;
        montre = true; ok.disabled = refaire.disabled = true;
        const juste = coups === n;
        if (!juste) erreurs++;
        const suite = juste || erreurs > 1; // après la 2e erreur, la licorne montre et on passe à la suite
        nuage.classList.toggle("juste", juste);
        await dis([juste ? bravo() : suite ? P.pasGrave : P.essaie, ...decouper(), ...(n > 1 ? [m.mot] : [])]);
        if (!zone.isConnected) return;
        if (suite) { await attendre(500); return fini(juste && erreurs === 0); }
        coups = 0; montre = false; dessiner();
        dis([P.aToi]); // le nuage répond déjà
      };
    });
  };
});

/* ---------- 2. le premier son ---------- */
export const premierSon = jeu("son", P.jeuSon, () => {
  const lettres = melanger(Object.keys(LETTRES));
  return async (i, zone, dis) => {
    const l = lettres[i % lettres.length], son = l.toLowerCase();
    const bon = auHasard(MOTS.filter(m => m.son === son)), autres = [];
    for (const m of melanger(MOTS)) {
      if (autres.length < 2 && m.son !== son && !PROCHES_SONS[son].includes(m.son) && !autres.some(x => x.son === m.son)) autres.push(m);
    }
    const choix = melanger([bon, ...autres]);
    zone.innerHTML = `<div class="l-choix">${choix.map(m => `<button class="l-carte" data-c="${m.mot}" aria-label="${m.mot}">${image(m)}</button>`).join("")}</div>`;
    // chaque image est nommée pendant qu'elle s'allume : pas de doute sur ce qu'elle montre
    const noms = choix.map((m, k) => ({ texte: m.mot, mots: [{ el: $$("[data-c]", zone)[k], debut: 0 }] }));
    dis.consigne([P.ecouteSon, sonDe(l), P.premierSon, ...noms]);
    const premier = await repondre(zone, bon.mot, { dis, erreur: () => dis([P.essaie, sonDe(l), ...noms]) });
    await dis([bravo(), sonDe(l), bon.mot]);
    await attendre(400);
    return premier;
  };
});

/* ---------- 3. la chasse aux lettres ---------- */
export const chasse = jeu("lettres", P.jeuLettres, () => {
  const suite = lettresDePartie(QUESTIONS_PAR_PARTIE, "vue"), toutes = COULEURS.flatMap(c => c.lettres);
  return async (i, zone, dis) => {
    const l = suite[i], ex = motDe(LETTRES[l].exemple);
    const choix = melanger([l, ...melanger(toutes.filter(x => x !== l)).slice(0, 2)]);
    zone.innerHTML = `<div class="l-aide"></div><div class="l-choix">${choix.map(x => `<button class="l-carte l-lettre" data-c="${x}" aria-label="${x}">${x}</button>`).join("")}</div>`;
    dis.consigne([P.toucheLettre, sonDe(l)]);
    const aide = () => { $(".l-aide", zone).innerHTML = image(ex); };
    const premier = await repondre(zone, l, { dis, erreur: () => { aide(); dis([P.essaie, sonDe(l), P.comme, ex.mot]); } });
    noterLettre(l, premier);
    aide();
    await dis([bravo(), sonDe(l), P.comme, ex.mot]);
    await attendre(400);
    return premier;
  };
});

/* ---------- 4. le tracé magique ---------- */
export const trace = jeu("trace", P.jeuTrace, () => {
  const suite = lettresDePartie(QUESTIONS_PAR_PARTIE, "traces");
  return async (i, zone, dis) => {
    const l = suite[i], ex = motDe(LETTRES[l].exemple);
    zone.innerHTML = `<div class="l-trace"></div><div class="l-aide"></div>`;
    dis.consigne([P.traceLettre, sonDe(l), P.trace]);
    await zoneDeTrace($(".l-trace", zone), LETTRES[l].traits, () => dis([P.encoreTrait]), () => dis([P.poseDoigt]));
    noterTrace(l);
    $(".l-aide", zone).innerHTML = image(ex);
    $(".l-trace", zone).classList.add("juste");
    await dis([bravo(), sonDe(l), P.comme, ex.mot]);
    await attendre(600);
    return true;
  };
});
