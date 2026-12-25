// [v54, PLAN-LICORNE.md étapes L3 à L5] Écrire et lire : chiffres, prénom, syllabes, premiers mots, « j'écris » et histoires.
// Mêmes règles que jeux.js : parties courtes, jamais de « perdu », la voix aide après une erreur.
import { $, $$, esc, melanger, hasard } from "../outils.js";
import { LETTRES, PHRASES_LIC as P, lettresProches } from "./donnees.js";
import { PETITES, CHIFFRES, A_COMPTER, CONSONNES, VOYELLES, syllabe, seMarient, MOTS_LUS, cleDe, HISTOIRES, motsDePhrase } from "./lire.js";
import { etat, rencontrees, prenomLicorne, noterHistoire } from "./etat.js";
import { jeu, repondre, bravo, attendre, sonDe } from "./jeux.js";
import { zoneDeTrace } from "./trace.js";

const auHasard = l => l[Math.floor(Math.random() * l.length)];
const emoji = e => `<span class="l-emoji">${e}</span>`;
const cartes = (choix, contenu, classe = "") => `<div class="l-choix">${choix.map(x => `<button class="l-carte ${classe}" data-c="${esc(x)}" aria-label="${esc(x)}">${contenu(x)}</button>`).join("")}</div>`;
// mot dit pendant que ses morceaux s'allument, l'un après l'autre
const morceaux = (texte, elements, bouts) => { let d = 0; return { texte, mots: elements.map((el, k) => { const x = { el, debut: d }; d += bouts[k].length + 5; return x; }) }; };

/* ---------- les chiffres : compter, puis tracer ---------- */
export const chiffres = jeu("chiffres", P.jeuChiffres, () => {
  // jusqu'à 5 au début, puis jusqu'à 9
  const max = etat().parties.filter(p => p.jeu === "chiffres").length < 4 ? 5 : 9;
  const suite = melanger(Array.from({ length: max }, (_, k) => k + 1)).slice(0, 5);
  return async (i, zone, dis) => {
    const n = suite[i], dessin = auHasard(A_COMPTER);
    if (i % 2) { // un tour sur deux : tracer
      zone.innerHTML = `<div class="l-trace"></div><div class="l-compte petit">${emoji(dessin).repeat(n)}</div>`;
      dis.consigne([P.traceChiffre, String(n), P.trace]);
      await zoneDeTrace($(".l-trace", zone), CHIFFRES[n], () => dis([P.encoreTrait]), () => dis([P.poseDoigt]));
      $(".l-trace", zone).classList.add("juste");
      await dis([bravo(), String(n)]);
      await attendre(500);
      return true;
    }
    const autres = melanger(Array.from({ length: max }, (_, k) => k + 1).filter(x => x !== n)).slice(0, 2), choix = melanger([n, ...autres]).map(String);
    zone.innerHTML = `<div class="l-compte">${emoji(dessin).repeat(n)}</div>${cartes(choix, x => x, "l-lettre")}`;
    dis.consigne([P.combien]);
    const images = $$(".l-compte .l-emoji", zone);
    // 1re erreur : la voix compte avec elle
    const compter = async () => dis(images.map((el, k) => ({ texte: String(k + 1), mots: [{ el, debut: 0 }] })));
    const premier = await repondre(zone, String(n), { dis, erreur: () => compter() });
    await dis([bravo(), String(n)]);
    await attendre(400);
    return premier;
  };
});

/* ---------- remettre des lettres en ordre (prénom, j'écris) ---------- */

// l'enfant touche les lettres dans l'ordre ; rend vrai si c'est fait sans erreur
function ordonner(zone, unites, { modele, haut = "", dis, erreur }) {
  return new Promise(fini => {
    const ordre = melanger(unites.map((_, k) => k));
    // jamais déjà rangé
    if (unites.length > 1 && ordre.every((k, i) => unites[k] === unites[i])) ordre.reverse();
    zone.innerHTML = `${haut}<div class="l-places">${unites.map(u => `<span class="l-place">${modele ? `<i>${esc(u)}</i>` : ""}</span>`).join("")}</div>
      <div class="l-jetons">${ordre.map(k => `<button class="l-jeton" data-u="${esc(unites[k])}">${esc(unites[k])}</button>`).join("")}</div>`;
    const places = $$(".l-place", zone), jetons = $$(".l-jeton", zone);
    let rang = 0, erreurs = 0, ici = 0;
    jetons.forEach(b => b.onclick = () => {
      if (b.disabled || rang >= unites.length) return;
      if (b.dataset.u !== unites[rang]) {
        erreurs++; ici++;
        b.classList.add("non"); setTimeout(() => b.classList.remove("non"), 500);
        if (ici === 1) return erreur(rang);
        const bon = jetons.find(x => !x.disabled && x.dataset.u === unites[rang]);
        jetons.forEach(x => x.classList.toggle("brille", x === bon));
        return dis([P.celleLa]);
      }
      jetons.forEach(x => x.classList.remove("brille"));
      b.disabled = true; places[rang].textContent = unites[rang]; places[rang].classList.add("plein");
      rang++; ici = 0;
      if (rang === unites.length) fini(erreurs === 0);
    });
  });
}

/* ---------- mon prénom : saisi dans l'espace parent, gardé sur l'iPad, jamais envoyé au service de voix ---------- */

const AUTRES = ["NINA", "HUGO", "EMMA", "PAUL", "ZOÉ", "TOM", "ALICE", "NOAH", "ROSE", "ADAM"];
// la voix d'un parent dit le prénom s'il l'a enregistré ; sinon la licorne dit « ton prénom »
const leNom = { texte: P.tonPrenom, son: "prenom" };
export const lettresDuPrenom = nom => [...nom.toUpperCase()].filter(c => /\p{L}/u.test(c));
const base = c => (LETTRES[c] && LETTRES[c].traits ? c : c.normalize("NFD")[0]);

const jeuPrenom = jeu("prenom", P.jeuPrenom, () => {
  const nom = prenomLicorne(), grand = lettresDuPrenom(nom), GRAND = grand.join(""), petit = GRAND[0] + GRAND.slice(1).toLowerCase();
  const joli = t => t[0] + t.slice(1).toLowerCase();
  const autres = melanger(AUTRES.filter(x => x !== GRAND)).slice(0, 4);
  const retrouver = (bon, faux) => async (zone, dis) => {
    zone.innerHTML = cartes(melanger([bon, ...faux]), x => esc(x), "l-mot");
    dis.consigne([P.trouvePrenom, leNom]);
    const premier = await repondre(zone, bon, { dis, erreur: () => dis([P.essaie, P.prenomCommence, sonDe(LETTRES[grand[0]] ? grand[0] : "A")].slice(0, LETTRES[base(grand[0])] ? 3 : 1)) });
    await dis([bravo(), leNom]);
    return premier;
  };
  const ranger = modele => async (zone, dis) => {
    const p = ordonner(zone, grand, { modele, dis, erreur: () => dis([P.essaie]) });
    dis.consigne([P.rangePrenom]);
    const premier = await p;
    await dis([bravo(), leNom]);
    return premier;
  };
  const tracer = async (zone, dis) => {
    dis.consigne([P.tracePrenom, P.trace]);
    for (const [k, c] of grand.entries()) {
      const t = LETTRES[base(c)] && LETTRES[base(c)].traits;
      if (!t) continue;
      zone.innerHTML = `<div class="l-places petit">${grand.map((x, i) => `<span class="l-place ${i < k ? "plein" : i === k ? "ici" : ""}">${esc(x)}</span>`).join("")}</div><div class="l-trace"></div>`;
      await zoneDeTrace($(".l-trace", zone), t, () => {}, () => dis([P.poseDoigt]));
      if (!zone.isConnected) return false;
      await attendre(350);
    }
    await dis([bravo(), leNom]);
    return true;
  };
  const tours = [retrouver(GRAND, autres.slice(0, 2)), ranger(true), retrouver(petit, autres.slice(2, 4).map(joli)), ranger(false), tracer];
  return async (i, zone, dis) => { const r = await tours[i](zone, dis); await attendre(400); return r; };
});
export function prenom(ecran) {
  if (lettresDuPrenom(prenomLicorne()).length > 1) return jeuPrenom(ecran);
  // pas encore saisi : la licorne le dit, sans bloquer
  jeu("prenom", P.sansPrenom, () => async (i, zone) => { zone.innerHTML = `<div class="l-grande-etoile">🪪</div>`; return new Promise(() => {}); }, 1)(ecran);
  $("#l-hp", ecran).click();
}

/* ---------- les lettres se marient : M + A = MA ---------- */
export const mariage = jeu("mariage", P.jeuMariage, () => {
  const la = rencontrees(), C = CONSONNES.filter(x => la.includes(x)), V = VOYELLES.filter(x => la.includes(x));
  const toutes = melanger(C.flatMap(c => V.map(v => [c, v]))).filter(([c, v]) => seMarient(c, v));
  return async (i, zone, dis) => {
    const [c, v] = toutes[i % toutes.length], bon = syllabe(c, v);
    const autreV = auHasard(V.filter(x => x !== v && !lettresProches(v).includes(x))) || auHasard(V.filter(x => x !== v));
    const autreC = auHasard(C.filter(x => x !== c && !lettresProches(c).includes(x)));
    const choix = melanger([bon, syllabe(c, autreV), syllabe(autreC, v)]);
    zone.innerHTML = `<div class="l-mariage"><span class="l-carte l-lettre">${c.toUpperCase()}</span><b>+</b><span class="l-carte l-lettre">${v.toUpperCase()}</span></div>
      ${cartes(choix, x => `<span>${x.toUpperCase()}<small>${x}</small></span>`, "l-lettre l-syllabe")}`;
    const [un, deux] = $$(".l-mariage .l-carte", zone);
    const chanter = [{ ...sonDe(c), mots: [{ el: un, debut: 0 }] }, { ...sonDe(v), mots: [{ el: deux, debut: 0 }] }];
    dis.consigne([...chanter, P.ensemble, P.toucheSyllabe, bon]);
    const premier = await repondre(zone, bon, { dis, erreur: () => dis([P.essaie, ...chanter, bon]) });
    $(".l-mariage", zone).classList.add("unis");
    await dis([bravo(), ...chanter, bon]);
    await attendre(400);
    return premier;
  };
});

/* ---------- je lis, j'écris : les premiers mots ---------- */

// les mots faits de lettres rencontrées ; s'il en manque, ceux qui ont le moins de lettres nouvelles
function motsPourElle(n) {
  const la = rencontrees(), nouvelles = m => new Set(m.unites.map(cleDe).filter(u => !la.includes(u))).size;
  const connus = melanger(MOTS_LUS.filter(m => !nouvelles(m)));
  return connus.length >= n ? connus.slice(0, n) : [...connus, ...MOTS_LUS.filter(m => nouvelles(m)).sort((a, b) => nouvelles(a) - nouvelles(b) || a.unites.length - b.unites.length)].slice(0, n);
}
const syllabesHTML = m => m.syllabes.map((s, k) => `<span class="l-s${k % 2}">${s}</span>`).join("");

export const jeLis = jeu("lis", P.jeuLis, () => {
  const mots = motsPourElle(5);
  return async (i, zone, dis) => {
    const m = mots[i], choix = melanger([m, ...melanger(MOTS_LUS.filter(x => x !== m && x.unites[0] !== m.unites[0])).slice(0, 2)]);
    zone.innerHTML = `<div class="l-motlu">${syllabesHTML(m)}</div>${cartes(choix.map(x => x.mot), x => emoji(MOTS_LUS.find(y => y.mot === x).emoji))}`;
    const bouts = $$(".l-motlu span", zone), aide = () => morceaux(m.dit, bouts, m.syllabes);
    dis.consigne([P.lisMot]);
    const premier = await repondre(zone, m.mot, { dis, erreur: () => dis([P.essaie, aide()]) });
    await dis([bravo(), aide(), m.mot]);
    await attendre(400);
    return premier;
  };
});

export const jEcris = jeu("ecris", P.jeuEcris, () => {
  const mots = motsPourElle(5);
  return async (i, zone, dis) => {
    const m = mots[i], grand = m.unites.map(u => u.toUpperCase());
    // 3 mots avec le modèle sous les cases, puis 2 sans
    const p = ordonner(zone, grand, { modele: i < 3, haut: `<div class="l-aide">${emoji(m.emoji)}</div>`, dis, erreur: k => dis([P.essaie, m.dit, P.ilFaut, sonDe(cleDe(m.unites[k]))]) });
    dis.consigne([P.ecrisMot, m.mot]);
    const premier = await p;
    await dis([bravo(), m.dit, m.mot]);
    await attendre(400);
    return premier;
  };
});

/* ---------- les petites histoires : 3 phrases, puis une question ---------- */
export const histoires = jeu("histoires", P.jeuHistoires, () => {
  // d'abord les histoires jamais lues, dans l'ordre ; ensuite, une au hasard
  const lues = etat().histoires || [], n = HISTOIRES.findIndex((_, k) => !lues.includes(k)), rang = n >= 0 ? n : hasard(0, HISTOIRES.length - 1), h = HISTOIRES[rang];
  return async (i, zone, dis) => {
    if (i < h.pages.length) {
      const [texte, images] = h.pages[i];
      zone.innerHTML = `<div class="l-scene">${emoji(images)}</div>
        <div class="l-phrase">${texte.split(" ").map(m => `<button class="l-mot-touche">${esc(m)}</button>`).join(" ")}</div>
        <button class="l-valider" aria-label="La suite">➜</button>`;
      const mots = $$(".l-mot-touche", zone);
      let d = 0;
      const lire = { texte, mots: mots.map(el => { const x = { el, debut: d }; d += el.textContent.length + 1; return x; }) };
      mots.forEach(b => b.onclick = () => { const [m] = motsDePhrase(b.textContent); if (m) dis([{ texte: m.toLowerCase(), mots: [{ el: b, debut: 0 }] }]); });
      dis.consigne(i ? [P.lisSeule] : [P.lisPhrase]);
      dis.ecouter([lire]); // le bouton 🔊 lit la phrase, mot après mot
      await new Promise(ok => { $(".l-valider", zone).onclick = ok; });
      return true;
    }
    const choix = melanger(h.choix);
    zone.innerHTML = cartes(choix, x => emoji(x));
    dis.consigne([h.question]);
    const premier = await repondre(zone, h.choix[0], { dis, erreur: () => dis([P.essaie, h.pages[h.pages.length - 1][0], h.question]) });
    await noterHistoire(rang);
    await dis([bravo()]);
    await attendre(400);
    return premier;
  };
}, 4);

export const petiteTrace = l => PETITES[l];
