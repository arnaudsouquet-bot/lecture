// Lis et fais : des consignes écrites courtes à exécuter en touchant des formes.
// [Arnaud 2026-12-15, PLAN-DOJO.md étape 4] « comprendre l'énoncé écrit » : la consigne n'est jamais lue à voix haute.
// Une consigne = { enonce, solution: [index des formes, dans l'ordre], ordre: l'ordre compte ?, valide(selection) }.
// HYPOTHÈSE : les sortes de consignes par niveau et la taille des scènes.
import { hasard, melanger } from "./outils.js";

export const FORMES = {
  carre: { nom: "carré", f: false }, rond: { nom: "rond", f: false }, triangle: { nom: "triangle", f: false },
  coeur: { nom: "cœur", f: false }, etoile: { nom: "étoile", f: true }
};
export const COULEURS = {
  rouge: ["rouge", "rouge", "rouges", "rouges"], bleu: ["bleu", "bleue", "bleus", "bleues"],
  vert: ["vert", "verte", "verts", "vertes"], jaune: ["jaune", "jaune", "jaunes", "jaunes"]
};
const TAILLES = { grand: ["grand", "grande", "grands", "grandes"], petit: ["petit", "petite", "petits", "petites"] };

// sortes de consignes par niveau (1 à 10)
export const CONSIGNES_PAR_NIVEAU = [
  ["un"], ["un", "tous"], ["tous", "un", "pas"], ["pas", "position", "tous"], ["position", "nombres", "sauf"],
  ["nombres", "sauf", "ordre2"], ["ordre2", "sauf", "autant", "nombres"], ["ordre2", "autant", "ni", "nombreForme"],
  ["ordre3", "autant", "ni", "nombreForme"], ["ordre3", "ni", "nombreForme", "autant", "sauf"]
];

const tirer = l => l[Math.floor(Math.random() * l.length)];
const voyelle = s => /^[aeiouéèêh]/i.test(s);

// « le petit carré bleu », « l'étoile verte », « les ronds », « toutes les formes jaunes »
function groupe(d, pluriel = false, tous = false) {
  const forme = d.forme ? FORMES[d.forme] : { nom: "forme", f: true }, f = forme.f, k = (f ? 1 : 0) + (pluriel ? 2 : 0);
  const mots = [];
  if (d.taille) mots.push(TAILLES[d.taille][k]);
  mots.push(forme.nom + (pluriel ? "s" : ""));
  if (d.couleur) mots.push(COULEURS[d.couleur][k]);
  const suite = mots.join(" ");
  if (pluriel) return `${tous ? (f ? "toutes " : "tous ") : ""}les ${suite}`;
  return voyelle(suite) ? `l'${suite}` : `${f ? "la" : "le"} ${suite}`;
}
// « du cœur rouge », « de la grande étoile », « de l'étoile verte »
function deGroupe(d) {
  const g = groupe(d);
  return g.startsWith("le ") ? "du " + g.slice(3) : "de " + g;
}
const accord = (couleur, forme, pluriel = true) => COULEURS[couleur][((forme ? FORMES[forme].f : true) ? 1 : 0) + (pluriel ? 2 : 0)];
const va = (it, d) => Object.keys(d).every(c => it[c] === d[c]);
const indices = (scene, test) => scene.map((it, i) => (test(it) ? i : -1)).filter(i => i >= 0);

// la description la plus courte qui ne désigne qu'une forme de la scène
function descUnique(scene, i, avecTaille = true) {
  const it = scene[i];
  const essais = [["forme", "couleur"], ...(avecTaille ? [["taille", "forme"], ["taille", "forme", "couleur"]] : [])];
  for (const cles of essais) {
    const d = Object.fromEntries(cles.map(c => [c, it[c]]));
    if (indices(scene, x => va(x, d)).length === 1) return d;
  }
  return null;
}

export function scene(niveau, n) {
  const avecNombres = niveau >= 5, max = niveau >= 9 ? 50 : 20;
  const nombres = melanger(Array.from({ length: max }, (_, k) => k + 1)).slice(0, n);
  return Array.from({ length: n }, (_, k) => ({
    forme: tirer(Object.keys(FORMES)), couleur: tirer(Object.keys(COULEURS)),
    taille: niveau === 1 ? "grand" : tirer(["grand", "petit"]), nombre: avecNombres ? nombres[k] : null
  }));
}

const ensemble = solution => sel => sel.length === solution.length && solution.every(i => sel.includes(i));
const suite = solution => sel => sel.length === solution.length && solution.every((i, k) => sel[k] === i);
const fait = (enonce, solution, ordre = false, valide = null) => ({ enonce, solution, ordre, valide: valide || (ordre ? suite(solution) : ensemble(solution)) });

const SORTES = {
  un(sc, niveau) {
    const i = hasard(0, sc.length - 1);
    const d = niveau === 1 ? { forme: sc[i].forme, couleur: sc[i].couleur } : { taille: sc[i].taille, forme: sc[i].forme, couleur: sc[i].couleur };
    const sol = indices(sc, x => va(x, d));
    // au niveau 2 et plus, il faut une forme pareille d'une autre taille : la taille compte
    if (sol.length !== 1 || (niveau >= 2 && !sc.some(x => x.forme === d.forme && x.couleur === d.couleur && x.taille !== d.taille))) return null;
    return fait(`Touche ${groupe(d)}.`, sol);
  },
  tous(sc) {
    const it = tirer(sc), d = tirer([{ forme: it.forme, couleur: it.couleur }, { forme: it.forme }, { couleur: it.couleur }]);
    const sol = indices(sc, x => va(x, d));
    if (sol.length < 2 || sol.length > 5) return null;
    return fait(`Touche ${groupe(d, true, true)}.`, sol);
  },
  pas(sc) {
    const it = tirer(sc), c = tirer(Object.keys(COULEURS).filter(x => x !== it.couleur));
    const tous = indices(sc, x => x.forme === it.forme), sol = indices(sc, x => x.forme === it.forme && x.couleur !== c);
    if (sol.length < 2 || sol.length === tous.length) return null;
    return fait(`Touche les ${FORMES[it.forme].nom}s qui ne sont pas ${accord(c, it.forme)}.`, sol);
  },
  position(sc) {
    const i = hasard(0, sc.length - 1), d = descUnique(sc, i, false);
    const droite = Math.random() < 0.5, j = droite ? i + 1 : i - 1;
    if (!d || j < 0 || j >= sc.length) return null;
    return fait(`Touche la forme juste à ${droite ? "droite" : "gauche"} ${deGroupe(d)}.`, [j]);
  },
  nombres(sc) {
    const v = tirer(["pairs", "grand", "petitQue"]);
    if (v === "grand") {
      const m = Math.max(...sc.map(x => x.nombre));
      return fait(`Touche la forme qui a le plus grand nombre.`, indices(sc, x => x.nombre === m));
    }
    if (v === "pairs") {
      const sol = indices(sc, x => x.nombre % 2 === 0);
      return sol.length >= 2 && sol.length <= 6 ? fait(`Touche toutes les formes qui ont un nombre pair.`, sol) : null;
    }
    const s = hasard(6, 15), sol = indices(sc, x => x.nombre < s);
    return sol.length >= 2 && sol.length <= 5 ? fait(`Touche les formes qui ont un nombre plus petit que ${s}.`, sol) : null;
  },
  sauf(sc) {
    const it = tirer(sc);
    if (Math.random() < 0.5) {
      const c = tirer(Object.keys(COULEURS)), sol = indices(sc, x => x.forme === it.forme && x.couleur !== c);
      if (sol.length < 2 || !sc.some(x => x.forme === it.forme && x.couleur === c)) return null;
      return fait(`Touche ${groupe({ forme: it.forme }, true, true)}, sauf les ${accord(c, it.forme)}.`, sol);
    }
    const f = tirer(Object.keys(FORMES)), sol = indices(sc, x => x.couleur === it.couleur && x.forme !== f);
    if (sol.length < 2 || !sc.some(x => x.couleur === it.couleur && x.forme === f)) return null;
    return fait(`Touche toutes les formes ${accord(it.couleur)}, sauf les ${FORMES[f].nom}s.`, sol);
  },
  ordre2: sc => ordre(sc, 2),
  ordre3: sc => ordre(sc, 3),
  autant(sc) {
    const [a, b] = melanger(Object.keys(FORMES)), k = indices(sc, x => x.forme === a).length, cibles = indices(sc, x => x.forme === b);
    if (k < 2 || k > 4 || cibles.length <= k) return null;
    const nomB = FORMES[b].nom + "s";
    return fait(`Compte les ${FORMES[a].nom}s. Touche autant ${voyelle(nomB) ? "d'" : "de "}${nomB}.`, cibles.slice(0, k), false,
      sel => sel.length === k && sel.every(i => sc[i].forme === b));
  },
  ni(sc) {
    const [c1, c2] = melanger(Object.keys(COULEURS)), sol = indices(sc, x => x.couleur !== c1 && x.couleur !== c2);
    if (sol.length < 2 || sol.length > 6) return null;
    return fait(`Touche les formes qui ne sont ni ${accord(c1)} ni ${accord(c2)}.`, sol);
  },
  nombreForme(sc) {
    const it = tirer(sc), lot = sc.filter(x => x.forme === it.forme);
    if (lot.length < 2) return null;
    const grand = Math.random() < 0.5, n = (grand ? Math.max : Math.min)(...lot.map(x => x.nombre));
    const f = FORMES[it.forme];
    return fait(`Regarde les ${f.nom}s. Touche ${f.f ? "celle" : "celui"} qui a le plus ${grand ? "grand" : "petit"} nombre.`,
      indices(sc, x => x.nombre === n), false);
  }
};

function ordre(sc, n) {
  const choisis = melanger(sc.map((_, i) => i)).slice(0, n), descs = choisis.map(i => descUnique(sc, i));
  if (descs.some(d => !d)) return null;
  const g = descs.map(d => groupe(d));
  const enonce = n === 2 ? `Touche d'abord ${g[0]}, puis ${g[1]}.` : `Touche ${g[0]}, puis ${g[1]}. Finis par ${g[2]}.`;
  return fait(enonce, choisis, true);
}

// une consigne du niveau, avec sa scène ; position = scène en une ligne
export function consigne(niveau, sorte = null) {
  const s = sorte || tirer(CONSIGNES_PAR_NIVEAU[Math.max(1, Math.min(10, niveau)) - 1]);
  const n = s === "position" ? 7 : niveau <= 3 ? 8 : 10;
  for (let essai = 0; essai < 200; essai++) {
    const sc = scene(Math.max(niveau, s === "nombres" || s === "nombreForme" ? 5 : 1), n), c = SORTES[s](sc, niveau);
    if (c) return { ...c, sorte: s, scene: sc, ligne: s === "position" };
  }
  throw new Error("consigne impossible : " + s);
}
