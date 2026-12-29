// [v55, PLAN-MONDE.md] Le suivi de l'écriture : marche de chaque temps, épreuve du début, erreurs. Clé « ecriture », gardée sur l'iPad.
import { lire, ecrire } from "./store.js";
import { ECRITURE } from "./config.js";
import { TEMPS, EPREUVE, exercice, tirer } from "./conjugue.js";
import { jour, plusJours } from "./outils.js";

// marches : { present: 2 } ; suites : dernières réponses à la marche en cours (1 ou 0) ; phrases : ses propres phrases
const DEFAUT = { marches: {}, suites: {}, epreuve: 0, journal: [], phrases: [] };
export const etatEcriture = () => ({ ...DEFAUT, ...lire("ecriture", {}) });
const garder = champs => ecrire("ecriture", { ...etatEcriture(), ...champs });
export const marcheDe = tps => etatEcriture().marches[tps] || 1;
export const changerMarche = (tps, n) => { const e = etatEcriture(); return garder({ marches: { ...e.marches, [tps]: Math.max(1, Math.min(4, n)) }, suites: { ...e.suites, [tps]: [] } }); };
export const epreuveFinie = () => etatEcriture().epreuve >= EPREUVE.length;
// quand il écrit bien, une réponse sur deux s'écrit ; au début, une sur trois
export const rythme = () => (TEMPS.filter(t => marcheDe(t.cle) >= 3).length >= 2 ? 2 : 3);

const bon = r => r === "juste" || r === "accent";
const fautes = (e, tps, p = null) => e.journal.filter(j => j.tps === tps && (p === null || j.p === p) && !bon(j.r) && j.jour >= plusJours(jour(), -14)).length;

let dernier = "";
const nomDe = x => x.avant + x.mot + x.inf;
// le prochain exercice : d'abord l'épreuve, puis surtout les temps et les personnes ratés ces deux dernières semaines
export function prochain({ tps = null, irreguliers = false } = {}) {
  const e = etatEcriture();
  if (e.epreuve < EPREUVE.length) return { ...exercice(EPREUVE[e.epreuve]), epreuve: true };
  let choisi = tps;
  if (!choisi) {
    const poids = TEMPS.map(t => 2 + Math.min(6, fautes(e, t.cle)));
    let x = Math.random() * poids.reduce((a, b) => a + b, 0);
    choisi = TEMPS[Math.max(0, poids.findIndex(p => (x -= p) <= 0))].cle;
  }
  const m = marcheDe(choisi), tirages = Array.from({ length: 6 }, () => tirer(choisi, m, { irreguliers: irreguliers && m < 4 }));
  const neufs = tirages.filter(c => nomDe(c) !== dernier);
  const x = (neufs.length ? neufs : tirages).map(c => [c, fautes(e, choisi, c.p) + Math.random() * 2]).sort((a, b) => b[1] - a[1])[0][0];
  dernier = nomDe(x);
  return x;
}
// un ordre écrit (magie, amis) : à la marche du présent, mais jamais une dictée
export const ordre = (sujet, inf, suite) => exercice({ sujet, inf, suite, tps: "present", marche: Math.min(3, epreuveFinie() ? marcheDe("present") : 2) });

/* ---------- corriger ---------- */

export const sansAccent = t => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const propre = t => t.replace(/[’`´]/g, "'").replace(/\s+/g, " ").replace(/\s*\.$/, "").trim();
// « juste », « accent » (accepté), ou l'endroit à regarder : « fin », « debut », « autre »
export function corriger(x, ecrit) {
  const e = propre(ecrit), m = x.mot;
  if (e.toLowerCase() === m.toLowerCase()) return "juste";
  // au passé composé, le « é » de la fin est la règle elle-même : l'oublier n'est pas un simple accent
  if (sansAccent(e) === sansAccent(m)) return x.tps === "passe" && /é$/.test(x.forme.replace(/\.$/, "")) && !/é$/i.test(e) ? "fin" : "accent";
  if (x.marche === 1) return "fin";
  const rad = x.rad;
  if (rad && sansAccent(e).startsWith(sansAccent(rad))) return "fin";
  if (rad && sansAccent(e).endsWith(sansAccent(m.slice(rad.length)))) return "debut";
  return "autre";
}
export const QUI = ["je", "tu", "il", "nous", "vous", "ils"];
export function conseil(x, r) {
  if (r === "fin") return `${x.marche === 1 ? "Regarde encore" : "Le début est juste. Regarde la fin"} : ici, c'est « ${QUI[x.p]} ».`;
  if (r === "debut") return "La fin est juste. Regarde le début.";
  return "Regarde les lettres orange.";
}
// quelles lettres écrites sont à leur place ? (plus longue suite commune : une lettre oubliée ne décale pas tout)
// plusieurs mots : chaque mot est comparé au sien ; un mot où il manque une lettre est montré en entier
export function lettresJustes(ecrit, mot) {
  const mots = ecrit.split(" "), modele = mot.split(" ");
  if (modele.length < 2 || mots.length !== modele.length) return comparer(ecrit, mot);
  return mots.flatMap((m, i) => {
    const l = sansAccent(m) === sansAccent(modele[i]) ? [...m].map(() => true) : comparer(m, modele[i]);
    const marques = sansAccent(m) !== sansAccent(modele[i]) && l.every(Boolean) ? l.map(() => false) : l;
    return i ? [true, ...marques] : marques;
  });
}
function comparer(ecrit, mot) {
  const a = [...ecrit.toLowerCase()], b = [...mot.toLowerCase()], t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const ok = a.map(() => false);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  }
  return ok;
}

/* ---------- noter ---------- */

// r : résultat du PREMIER essai ; la marche monte à 5 justes sur les 6 dernières, et descend à 1 sur 6 (HYPOTHÈSE)
export function noter(x, r, ecrit) {
  const e = etatEcriture();
  const journal = [...e.journal, { t: Date.now(), jour: jour(), tps: x.tps, p: x.p, inf: x.inf, marche: x.marche, mot: x.mot, forme: x.forme, ecrit: String(ecrit).slice(0, 60), r, ...(x.epreuve ? { epreuve: true } : {}) }].slice(-ECRITURE.journal);
  if (x.epreuve) {
    const champs = { journal, epreuve: e.epreuve + 1 };
    if (champs.epreuve >= EPREUVE.length) { // l'épreuve est finie : chaque temps part de la bonne marche
      const faits = journal.filter(j => j.epreuve);
      champs.marches = Object.fromEntries(TEMPS.map(t => {
        const l = faits.filter(j => j.tps === t.cle), part = l.length ? l.filter(j => bon(j.r)).length / l.length : 0;
        return [t.cle, part >= 0.8 && l.length > 1 ? 3 : part >= 0.5 ? 2 : 1];
      }));
    }
    return garder(champs);
  }
  const m = e.marches[x.tps] || 1;
  if (x.marche !== m) return garder({ journal }); // un verbe irrégulier demandé en entier à la marche 1 ne fait pas monter
  let suite = [...(e.suites[x.tps] || []), bon(r) ? 1 : 0].slice(-ECRITURE.fenetre), marche = m;
  const justes = suite.reduce((a, b) => a + b, 0), pleine = suite.length === ECRITURE.fenetre;
  if (pleine && justes >= ECRITURE.monte && m < 4) { marche = m + 1; suite = []; }
  else if (pleine && justes <= ECRITURE.descend && m > 1) { marche = m - 1; suite = []; }
  return garder({ journal, marches: { ...e.marches, [x.tps]: marche }, suites: { ...e.suites, [x.tps]: suite } });
}

/* ---------- ses propres phrases (la 5e marche, au village) : relues par un parent ---------- */

export const phraseDuJour = () => etatEcriture().phrases.some(p => p.jour === jour());
export const garderPhrase = (texte, ami) => garder({ phrases: [...etatEcriture().phrases, { jour: jour(), texte: texte.slice(0, 200), ami }].slice(-60) });
export const relirePhrase = i => garder({ phrases: etatEcriture().phrases.map((p, k) => (k === i ? { ...p, lu: true } : p)) });

/* ---------- bilan pour le parent ---------- */

export function bilan(jours = 30) {
  const e = etatEcriture(), l = e.journal.filter(j => j.jour >= plusJours(jour(), -jours)), rates = l.filter(j => !bon(j.r));
  const types = { fin: 0, debut: 0, autre: 0, accent: 0 }, couples = {};
  l.forEach(j => { if (j.r in types) types[j.r]++; });
  rates.forEach(j => { const k = `${j.tps}:${j.p}`; couples[k] = (couples[k] || 0) + 1; });
  return {
    total: l.length, types, epreuve: e.epreuve, surEpreuve: EPREUVE.length,
    temps: TEMPS.map(t => { const x = l.filter(j => j.tps === t.cle); return { ...t, n: x.length, justes: x.filter(j => bon(j.r)).length, marche: marcheDe(t.cle) }; }),
    aRevoir: Object.entries(couples).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => { const [c, p] = k.split(":"); return { tps: TEMPS.find(t => t.cle === c), qui: QUI[p], n }; }),
    dernieres: rates.slice(-8).reverse()
  };
}
