// Salle « Le codage » : un ninja sur une grille suit des flèches.
// « Sur quoi arrive-t-il ? », « Quel chemin mène au … ? », les répétitions (3 × →) et les rochers à éviter.
import { question, tirer, sorteDu } from "./commun.js";
import { hasard, melanger } from "../outils.js";

const DIR = { "→": [0, 1], "←": [0, -1], "↑": [-1, 0], "↓": [1, 0] };
const OBJETS = ["🍙", "🗝️", "🏮", "🎁", "🌸", "🐸", "🍎", "⭐"];
const ROCHER = "🪨";
const cleCase = (l, c) => `${l},${c}`;

// suit un programme ; null s'il sort de la grille ou passe sur un rocher
function suivre(depart, prog, taille, rochers = new Set()) {
  let [l, c] = depart;
  for (const f of prog) {
    l += DIR[f][0]; c += DIR[f][1];
    if (l < 0 || c < 0 || l >= taille || c >= taille || rochers.has(cleCase(l, c))) return null;
  }
  return [l, c];
}
// « → → → ↓ » s'écrit « 3 × →, ↓ » avec les répétitions
function ecrire(prog, repetitions) {
  if (!repetitions) return prog.join(" ");
  const morceaux = [];
  for (let i = 0; i < prog.length;) {
    let j = i; while (j < prog.length && prog[j] === prog[i]) j++;
    morceaux.push(j - i > 1 ? `${j - i} × ${prog[i]}` : prog[i]); i = j;
  }
  return morceaux.join(", ");
}
function grille(taille, depart, objets, rochers) {
  const cases = [];
  for (let l = 0; l < taille; l++) for (let c = 0; c < taille; c++) {
    const k = cleCase(l, c);
    cases.push(`<span>${l === depart[0] && c === depart[1] ? "🥷" : rochers.has(k) ? ROCHER : objets[k] || ""}</span>`);
  }
  return `<div class="grille-code" style="grid-template-columns:repeat(${taille}, 1fr)">${cases.join("")}</div>`;
}
// un chemin en L (d'abord en ligne, puis en colonne, ou l'inverse)
function cheminL(de, vers, ligneDabord) {
  const dl = vers[0] - de[0], dc = vers[1] - de[1];
  const h = Array(Math.abs(dc)).fill(dc > 0 ? "→" : "←"), v = Array(Math.abs(dl)).fill(dl > 0 ? "↓" : "↑");
  return ligneDabord ? [...h, ...v] : [...v, ...h];
}
// plus court chemin qui évite les rochers (parcours en largeur)
function plusCourt(de, vers, taille, rochers) {
  const vus = new Map([[cleCase(...de), []]]), file = [de];
  while (file.length) {
    const [l, c] = file.shift(), prog = vus.get(cleCase(l, c));
    if (l === vers[0] && c === vers[1]) return prog;
    for (const f of melanger(Object.keys(DIR))) {
      const s = suivre([l, c], [f], taille, rochers);
      if (s && !vus.has(cleCase(...s))) { vus.set(cleCase(...s), [...prog, f]); file.push(s); }
    }
  }
  return null;
}
const memeCase = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
const miroir = f => ({ "→": "←", "←": "→", "↑": "↓", "↓": "↑" }[f]);

const PAR_NIVEAU = [["arrive"], ["arrive"], ["arrive", "chemin"], ["chemin", "arrive"], ["chemin", "arrive"], ["chemin", "repete"],
  ["repete", "chemin"], ["repete", "rochers"], ["rochers", "repete"], ["rochers", "repete", "chemin"]];

export default function codage(niveau) {
  const sorte = sorteDu(PAR_NIVEAU, niveau), taille = niveau <= 3 ? 4 : 5;
  const depart = [hasard(0, taille - 1), hasard(0, taille - 1)];
  const libres = () => melanger(Array.from({ length: taille * taille }, (_, k) => [Math.floor(k / taille), k % taille]))
    .filter(p => !memeCase(p, depart));
  const emojis = melanger(OBJETS);

  if (sorte === "arrive" || sorte === "repete") {
    const longueur = sorte === "repete" ? hasard(5, 8) : niveau === 1 ? 3 : hasard(4, 6);
    const prog = [];
    for (let essai = 0; prog.length < longueur && essai < 100; essai++) {
      const f = sorte === "repete" && prog.length && Math.random() < 0.6 ? prog[prog.length - 1] : tirer(Object.keys(DIR));
      if (prog.length && f === miroir(prog[prog.length - 1])) continue;
      if (suivre(depart, [...prog, f], taille)) prog.push(f);
    }
    const fin = suivre(depart, prog, taille);
    if (prog.length < longueur || memeCase(fin, depart)) return null;
    // pièges : la case atteinte en se trompant d'une flèche, et d'autres cases
    const pieges = [suivre(depart, prog.slice(0, -1), taille), suivre(depart, [miroir(prog[0]), ...prog.slice(1)], taille), ...libres()]
      .filter(p => p && !memeCase(p, fin) && !memeCase(p, depart));
    const objets = { [cleCase(...fin)]: emojis[0] };
    let k = 1;
    for (const p of pieges) { if (k > 3) break; if (!objets[cleCase(...p)]) objets[cleCase(...p)] = emojis[k++]; }
    const texte = ecrire(prog, sorte === "repete");
    return question(`Le ninja suit les flèches : ${texte}. Sur quoi arrive-t-il ?`, emojis[0], emojis.slice(1, 4),
      `En suivant ${texte}, le ninja arrive sur ${emojis[0]}.`, { figure: grille(taille, depart, objets, new Set()), cle: "arrive-t-il" });
  }

  // chemin vers un objet, avec ou sans rochers
  const rochers = new Set(), cible = libres().find(p => Math.abs(p[0] - depart[0]) + Math.abs(p[1] - depart[1]) >= (niveau <= 4 ? 2 : 3));
  if (!cible) return null;
  if (sorte === "rochers") {
    // un rocher sur chaque chemin en L, puis un autre au hasard
    for (const ligneDabord of [true, false]) {
      const prog = cheminL(depart, cible, ligneDabord), cases = [];
      let p = depart;
      for (const f of prog.slice(0, -1)) { p = suivre(p, [f], taille); cases.push(p); }
      if (!cases.length) return null;
      rochers.add(cleCase(...tirer(cases)));
    }
    if (rochers.has(cleCase(...cible))) return null;
  }
  const bon = sorte === "rochers" ? plusCourt(depart, cible, taille, rochers) : cheminL(depart, cible, Math.random() < 0.5);
  if (!bon || bon.length > 9) return null;
  const autre = cheminL(depart, cible, bon[0] === cheminL(depart, cible, true)[0] ? false : true);
  const candidats = [cheminL(depart, cible, true), cheminL(depart, cible, false), autre, bon.slice(0, -1), [...bon, bon[bon.length - 1]],
    bon.map((f, i) => (i === 0 ? miroir(f) : f)), bon.map((f, i) => (i === bon.length - 1 ? miroir(f) : f)), [...bon.slice(1), bon[0]].reverse()];
  const faux = candidats.filter(p => p.length && !memeCase(suivre(depart, p, taille, rochers), cible)).map(p => p.join(" "));
  const objets = { [cleCase(...cible)]: emojis[0] };
  return question(`Quel chemin mène le ninja jusqu'à ${emojis[0]} ?`, bon.join(" "), faux,
    sorte === "rochers" ? `Ce chemin évite les rochers ${ROCHER} et arrive sur ${emojis[0]}.` : `Ce chemin arrive bien sur ${emojis[0]}. Les autres s'arrêtent ailleurs ou sortent de la grille.`,
    { figure: grille(taille, depart, objets, rochers), cle: "chemin" });
}
