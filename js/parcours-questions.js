// Questions du parcours du combattant : énoncés ÉCRITS seulement (jamais lus à voix haute), 2 phrases au plus.
// [Arnaud 2026-12-15] « [l'enfant] doit comprendre l'énoncé écrit » ; « le premier niveau ne doit pas être trop facile ».
// Chaque générateur reçoit un niveau de 1 à 10 (étape 1 = niveau 4) et rend
// { enonce, choix: [4 textes], reponse: index, explication, cle: mot à surligner par l'œil du hibou }.
import { hasard, melanger } from "./outils.js";
import { BANQUES } from "./banques/index.js";
import { EXPERTS } from "./banques/experts.js";

const tirer = liste => liste[Math.floor(Math.random() * liste.length)];

// 4 choix différents : la bonne réponse et 3 fausses (les doublons et les valeurs vides sont écartés)
function question(enonce, bonne, fausses, explication, cle) {
  const autres = [...new Set(fausses.map(String))].filter(f => f !== String(bonne) && f !== "" && !f.startsWith("-") && f !== "0");
  const choix = melanger([String(bonne), ...melanger(autres).slice(0, 3)]);
  if (choix.length < 4) return null;
  return { enonce, choix, reponse: choix.indexOf(String(bonne)), explication, cle };
}
// réessaie tant que le tirage ne donne pas 4 choix
function produire(fabrique, niveau) {
  for (let i = 0; i < 30; i++) { const q = fabrique(niveau); if (q) return q; }
  throw new Error("question impossible à produire");
}
const proches = (r, pas) => [r + pas, r - pas, r + 1, r - 1, r + 2 * pas, r - 2 * pas, r + 2];

/* ---------- Maître Kazé : le calcul (problèmes écrits) ---------- */

const OBJETS = ["shurikens", "galettes de riz", "pinceaux", "parchemins", "lanternes", "bâtons de bambou"];

function calcul(niveau) {
  const objet = tirer(OBJETS);
  const grand = niveau >= 8 ? 10 : 1; // à partir du niveau 8, des nombres plus grands
  const types = niveau <= 4 ? ["plus", "moins", "fois"] : niveau <= 5 ? ["plus", "moins", "fois", "fois"]
    : niveau <= 6 ? ["moins", "fois", "partage", "plus"] : ["deuxEtapes", "partage", "fois", "deuxEtapes", "moins"];
  const type = tirer(types);
  if (type === "plus") {
    const a = hasard(18, 69) * grand + hasard(0, grand - 1), b = hasard(13, 38) * grand;
    const r = a + b;
    return question(`Le ninja a ${a} ${objet}. Il en gagne ${b}. Combien en a-t-il maintenant ?`, r,
      [...proches(r, 10 * grand), a - b], `Il en gagne : on ajoute. ${a} + ${b} = ${r}.`, "gagne");
  }
  if (type === "moins") {
    const a = hasard(42, 95) * grand + hasard(0, grand - 1), b = hasard(14, 39) * grand;
    const r = a - b;
    return question(`Le ninja a ${a} ${objet}. Il en perd ${b}. Combien lui en reste-t-il ?`, r,
      [...proches(r, 10 * grand), a + b], `Il en perd : on enlève. ${a} − ${b} = ${r}.`, "reste");
  }
  if (type === "fois") {
    const n = hasard(3, niveau <= 4 ? 5 : 9), k = niveau <= 5 ? hasard(3, 9) : hasard(11, 25);
    const r = n * k;
    return question(`Maître Kazé range ${n} boîtes de ${k} ${objet}. Combien de ${objet} en tout ?`, r,
      [...proches(r, k), n + k, r + n], `${n} boîtes de ${k} : ${n} × ${k} = ${r}.`, "en tout");
  }
  if (type === "partage") {
    const n = hasard(3, 9), k = hasard(4, niveau >= 9 ? 25 : 12), total = n * k;
    return question(`${total} ${objet} sont partagés entre ${n} ninjas. Combien chacun en reçoit-il ?`, k,
      [k + 1, k - 1, k + 2, total - n, n], `On partage en ${n} parts égales : ${total} ÷ ${n} = ${k}.`, "chacun");
  }
  // deux étapes : il achète puis il reste
  const n = hasard(2, 5), p = hasard(3, niveau >= 9 ? 15 : 9), a = n * p + hasard(5, 40);
  const r = a - n * p;
  return question(`Le ninja a ${a} pièces. Il achète ${n} sabres à ${p} pièces chacun : combien lui en reste-t-il ?`, r,
    [a - p, a - n - p, r + p, r - p, n * p], `Les sabres coûtent ${n} × ${p} = ${n * p}. Puis ${a} − ${n * p} = ${r}.`, "reste");
}

/* ---------- Le Singe farceur : la logique ---------- */

const PRENOMS = ["Kenji", "Taro", "Hiro", "Ryo", "Daichi", "Sota"]; // garçons : « plus grand » s'accorde

function logique(niveau) {
  const type = tirer(niveau <= 4 ? ["suite", "suite", "intrus", "taille"] : niveau <= 6 ? ["suite", "intrus", "taille", "enigme"]
    : ["suite", "suite", "enigme", "taille", "intrus"]);
  if (type === "suite") {
    let suite, pas;
    if (niveau <= 4) { pas = hasard(3, 6); const d = hasard(2, 20); suite = [0, 1, 2, 3, 4].map(i => d + i * pas); }
    else if (niveau <= 5) { pas = hasard(6, 12); const d = hasard(60, 99); suite = [0, 1, 2, 3, 4].map(i => d - i * pas); pas = -pas; }
    else if (niveau <= 7) { const a = hasard(2, 5), b = hasard(6, 10), d = hasard(1, 10); suite = [d]; for (let i = 1; i < 5; i++) suite.push(suite[i - 1] + (i % 2 ? a : b)); pas = a; }
    else if (niveau <= 8) { const d = hasard(1, 6), m = tirer([2, 3]); suite = [0, 1, 2, 3, 4].map(i => d * m ** i); pas = d; }
    else { const d = hasard(1, 9); suite = [d]; for (let i = 1; i < 5; i++) suite.push(suite[i - 1] + i + 1); pas = 2; }
    const montre = suite.slice(0, 4), r = suite[4], ecart = suite[4] - suite[3];
    return question(`Quel nombre vient après ? ${montre.join(", ")}, …`, r,
      [r + 1, r - 1, suite[3] + (suite[3] - suite[2]), r + Math.abs(ecart), r + Math.abs(pas) + 1],
      `Regarde comment on passe d'un nombre au suivant : ${montre.join(", ")}, ${r}.`, "après");
  }
  if (type === "intrus") {
    const t = niveau <= 4 ? hasard(2, 5) : hasard(6, 9);
    const bons = melanger([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).map(x => x * t);
    let intrus = bons[0] + 1;
    while (intrus % t === 0) intrus++;
    const choix = melanger([...bons.map(String), String(intrus)]);
    return { enonce: `Un seul de ces nombres n'est pas dans la table de ${t}. Lequel ?`, choix, reponse: choix.indexOf(String(intrus)),
      explication: `${bons.join(", ")} sont dans la table de ${t}, mais pas ${intrus}.`, cle: "pas" };
  }
  if (type === "taille") {
    const [a, b, c] = melanger(PRENOMS).slice(0, 3);
    const petit = tirer([true, false]);
    const choix = melanger([a, b, c, "On ne peut pas savoir"]);
    const bonne = petit ? c : a;
    return { enonce: `${a} est plus grand que ${b}. ${b} est plus grand que ${c}. Qui est le plus ${petit ? "petit" : "grand"} ?`,
      choix, reponse: choix.indexOf(bonne),
      explication: `Du plus grand au plus petit : ${a}, puis ${b}, puis ${c}.`, cle: petit ? "petit" : "grand" };
  }
  // énigme : un nombre pair ou impair, entre deux dizaines, avec son chiffre des unités
  const d = (niveau <= 6 ? hasard(1, 8) : hasard(10, 89)) * 10, u = hasard(1, 9), r = d + u;
  const parite = u % 2 ? "impair" : "pair";
  return question(`Je suis ${parite}, entre ${d} et ${d + 10}, et je finis par ${u}. Qui suis-je ?`, r,
    [d + ((u + 2) % 10), d + 10 + u, d - 10 + u, d + ((u + 4) % 10), d + ((u + 1) % 10)],
    `Entre ${d} et ${d + 10}, le seul nombre qui finit par ${u} est ${r}.`, "finis");
}

/* ---------- Le Gardien de pierre : les mesures ---------- */

const UNITES_OBJETS = [
  ["Un crayon mesure 15", "cm", ["m", "km", "kg"], "crayon"], ["Un sabre de bois mesure 80", "cm", ["m", "km", "mm"], "sabre"],
  ["La porte du dojo mesure 2", "m", ["cm", "km", "L"], "porte"], ["Le chemin du temple mesure 5", "km", ["m", "cm", "kg"], "chemin"],
  ["Une fourmi mesure 4", "mm", ["cm", "m", "g"], "fourmi"], ["Le chat de Maître Kazé pèse 4", "kg", ["g", "km", "L"], "chat"],
  ["Une pomme pèse 150", "g", ["kg", "cm", "L"], "pomme"], ["La théière contient 1", "L", ["cL", "kg", "m"], "théière"],
  ["Un verre contient 20", "cL", ["L", "g", "cm"], "verre"], ["Le cours de sabre dure 1", "h", ["min", "s", "kg"], "cours"],
  ["Se brosser les dents dure 3", "min", ["h", "s", "cm"], "dents"]
];

function mesures(niveau) {
  const type = tirer(niveau <= 4 ? ["unite", "conversion", "conversion"] : niveau <= 6 ? ["conversion", "unite", "compare", "conversion"]
    : ["probleme", "conversion", "compare", "heure"]);
  if (type === "unite") {
    const [debut, bonne, fausses, cle] = tirer(UNITES_OBJETS);
    return question(`${debut} … Quelle unité va avec ?`, bonne, fausses.concat(["s"]), `${debut} ${bonne}.`, cle);
  }
  if (type === "conversion") {
    const options = [
      () => { const m = hasard(2, 9); return [`${m} m, c'est combien de centimètres ?`, `${m * 100} cm`, [`${m * 10} cm`, `${m * 1000} cm`, `${m} cm`, `${m * 100 + 10} cm`], `1 m = 100 cm, donc ${m} m = ${m * 100} cm.`, "centimètres"]; },
      () => { const k = hasard(2, 9); return [`${k} kg, c'est combien de grammes ?`, `${k * 1000} g`, [`${k * 100} g`, `${k * 10} g`, `${k} g`, `${k * 10000} g`], `1 kg = 1 000 g, donc ${k} kg = ${k * 1000} g.`, "grammes"]; },
      () => { const h = hasard(2, 4); return [`${h} heures, c'est combien de minutes ?`, `${h * 60} min`, [`${h * 100} min`, `${h * 10} min`, `${h * 60 + 10} min`, `${h * 30} min`], `1 h = 60 min, donc ${h} h = ${h * 60} min.`, "minutes"]; }
    ];
    if (niveau >= 5) options.push(
      () => { const m = hasard(1, 4), c = hasard(1, 9) * 10; return [`${m} m ${c} cm, c'est combien de centimètres ?`, `${m * 100 + c} cm`, [`${m + c} cm`, `${m * 10 + c} cm`, `${m * 1000 + c} cm`, `${m * 100 + c + 10} cm`], `${m} m = ${m * 100} cm, plus ${c} cm : ${m * 100 + c} cm.`, "centimètres"]; },
      () => { const l = hasard(2, 5); return [`${l} litres, c'est combien de centilitres ?`, `${l * 100} cL`, [`${l * 10} cL`, `${l * 1000} cL`, `${l} cL`, `${l * 100 + 10} cL`], `1 L = 100 cL, donc ${l} L = ${l * 100} cL.`, "centilitres"]; });
    if (niveau >= 6) options.push(
      () => { const m = tirer([15, 20, 30, 45]); return [`1 h ${m} min, c'est combien de minutes ?`, `${60 + m} min`, [`${100 + m} min`, `${m + 1} min`, `${60 + m + 10} min`, `${m} min`], `1 h = 60 min, plus ${m} min : ${60 + m} min.`, "minutes"]; },
      () => { const k = hasard(2, 9); return [`${k} km, c'est combien de mètres ?`, `${k * 1000} m`, [`${k * 100} m`, `${k * 10} m`, `${k * 10000} m`, `${k} m`], `1 km = 1 000 m, donc ${k} km = ${k * 1000} m.`, "mètres"]; });
    const [enonce, bonne, fausses, explication, cle] = tirer(options)();
    return question(enonce, bonne, fausses, explication, cle);
  }
  if (type === "compare") {
    const m = hasard(1, 3), plus = m * 100 + hasard(10, 60);
    return question(`Quel bâton de bambou est le plus long ?`, `${plus} cm`,
      [`${m} m`, `${m * 100 - hasard(5, 40)} cm`, `${(m - 1) * 100 + hasard(50, 95)} cm`, `${m * 100 - 50} cm`],
      `${m} m = ${m * 100} cm. Le plus long est ${plus} cm.`, "plus long");
  }
  if (type === "heure") {
    const h = hasard(8, 16), m = tirer([0, 15, 30, 45]), duree = tirer([30, 45, 50, 75]);
    const fin = h * 60 + m + duree, hf = Math.floor(fin / 60), mf = fin % 60;
    const ecrire = (a, b) => `${a} h ${String(b).padStart(2, "0")}`;
    return question(`Le cours commence à ${ecrire(h, m)} et dure ${duree} minutes. À quelle heure finit-il ?`, ecrire(hf, mf),
      [ecrire(h + 1, m), ecrire(hf, (mf + 10) % 60), ecrire(h, (m + duree) % 100 % 60), ecrire(hf + 1, mf)],
      `${ecrire(h, m)} plus ${duree} minutes : ${ecrire(hf, mf)}.`, "finit");
  }
  // problème : additionner des longueurs puis convertir
  const a = hasard(3, 8) * 100, b = hasard(2, 7) * 100, r = a + b;
  return question(`Le ninja court ${a} m, puis ${b} m. Combien de mètres en tout ?`, `${r} m`,
    [`${r + 100} m`, `${r - 100} m`, `${a - b} m`, `${r / 100} m`], `${a} + ${b} = ${r} m.`, "en tout");
}

/* ---------- Le Serpent de jade : la conjugaison ---------- */

const PRONOMS = ["je", "tu", "il", "nous", "vous", "ils"];
const MAJ = s => s[0].toUpperCase() + s.slice(1);
const VERBES_ER = [["jouer", "au ballon"], ["sauter", "très haut"], ["chanter", "fort"], ["danser", "le soir"], ["parler", "doucement"],
  ["marcher", "dans la forêt"], ["grimper", "à l'arbre"], ["regarder", "la lune"], ["porter", "le sac"], ["cacher", "le trésor"]];
const IRREGULIERS = {
  "être": { suite: "au dojo", present: ["suis", "es", "est", "sommes", "êtes", "sont"], futur: ["serai", "seras", "sera", "serons", "serez", "seront"], imparfait: ["étais", "étais", "était", "étions", "étiez", "étaient"] },
  "avoir": { suite: "un sabre", present: ["ai", "as", "a", "avons", "avez", "ont"], futur: ["aurai", "auras", "aura", "aurons", "aurez", "auront"], imparfait: ["avais", "avais", "avait", "avions", "aviez", "avaient"] },
  "aller": { suite: "au temple", present: ["vais", "vas", "va", "allons", "allez", "vont"], futur: ["irai", "iras", "ira", "irons", "irez", "iront"] },
  "faire": { suite: "du karaté", present: ["fais", "fais", "fait", "faisons", "faites", "font"], futur: ["ferai", "feras", "fera", "ferons", "ferez", "feront"] },
  "prendre": { suite: "le bateau", present: ["prends", "prends", "prend", "prenons", "prenez", "prennent"] }
};
const FINS = { present: ["e", "es", "e", "ons", "ez", "ent"], futur: ["erai", "eras", "era", "erons", "erez", "eront"], imparfait: ["ais", "ais", "ait", "ions", "iez", "aient"] };
const NOMS_TEMPS = { present: "au présent", futur: "au futur", imparfait: "à l'imparfait", passe: "au passé composé" };
const QUAND = { present: "Aujourd'hui", futur: "Demain", imparfait: "Autrefois", passe: "Hier" };

function formes(verbe, temps) {
  if (IRREGULIERS[verbe]) return IRREGULIERS[verbe][temps];
  const radical = verbe.slice(0, -2);
  if (temps === "passe") return ["ai", "as", "a", "avons", "avez", "ont"].map(a => `${a} ${radical}é`);
  return FINS[temps].map(f => radical + f);
}

function conjugaison(niveau) {
  if (niveau <= 5 && Math.random() < 0.3) {
    // retrouver l'infinitif
    const [verbe] = tirer(VERBES_ER), p = hasard(0, 5), forme = formes(verbe, "present")[p], radical = verbe.slice(0, -2);
    return question(`Quel est l'infinitif de « ${PRONOMS[p]} ${forme} » ?`, verbe, [forme, `${radical}é`, `${radical}ait`, `${radical}ons`],
      `L'infinitif, c'est le nom du verbe : ${verbe}.`, "infinitif");
  }
  const temps = tirer(niveau <= 4 ? ["present"] : niveau <= 5 ? ["present", "present"] : niveau <= 6 ? ["present", "futur"]
    : niveau <= 7 ? ["futur", "imparfait", "present"] : niveau <= 8 ? ["passe", "imparfait", "futur"] : ["present", "futur", "imparfait", "passe"]);
  const candidats = [...VERBES_ER.map(v => v[0]), ...Object.keys(IRREGULIERS).filter(v => IRREGULIERS[v][temps] && (niveau >= 5 || ["être", "avoir"].includes(v)))]
    .filter(v => temps !== "passe" || !IRREGULIERS[v]);
  const verbe = tirer(candidats), liste = formes(verbe, temps);
  const suite = IRREGULIERS[verbe] ? IRREGULIERS[verbe].suite : VERBES_ER.find(v => v[0] === verbe)[1];
  // pas de « je » devant une voyelle (j'ai, j'étais) : on prend une autre personne
  let p = hasard(0, 5);
  while (p === 0 && /^[aeéiou]/.test(liste[0])) p = hasard(1, 5);
  const bonne = liste[p];
  // [v43] le temps est toujours écrit dans l'énoncé (« Hier, tu regardais » serait juste aussi) ; pas d'autre temps avant le niveau 6
  const autresTemps = niveau < 6 ? [] : ["present", "futur", "imparfait"].filter(t => t !== temps && formes(verbe, t)).map(t => formes(verbe, t)[p]);
  const fausses = [...liste.filter((_, k) => k !== p && liste[k] !== bonne), ...autresTemps];
  const debut = niveau >= 6 ? `${QUAND[temps]}, ${PRONOMS[p]}` : MAJ(PRONOMS[p]);
  return question(`Complète ${NOMS_TEMPS[temps]} : « ${debut} … ${suite}. » Verbe : ${verbe}.`, bonne, fausses,
    `${QUAND[temps]}, avec « ${PRONOMS[p]} » : ${PRONOMS[p]} ${bonne}.`, niveau >= 6 ? QUAND[temps] : PRONOMS[p]);
}

/* ---------- [v40] Temple de la mémoire : une suite d'images montrée puis cachée ---------- */

const IMAGES_MEMO = ["🍎", "🐱", "🚗", "🌙", "⭐", "🐟", "🎈", "🌳", "🔑", "🎁", "🐸", "☂️", "🍌", "⚽", "🦋", "🏠"];
const RANGS = ["1re", "2e", "3e", "4e", "5e", "6e"];

function memoire(niveau) {
  const n = Math.min(6, 3 + Math.floor((niveau - 1) / 3)); // 3 images au niveau 1, 6 au niveau 10
  const suite = melanger(IMAGES_MEMO).slice(0, n);
  const montrer = `<div class="suite-memo">${suite.map(x => `<span>${x}</span>`).join("")}</div>`;
  const duree = 1500 + 800 * n; // HYPOTHÈSE : temps pour regarder
  if (niveau <= 4 || Math.random() < 0.5) {
    const bonne = tirer(suite), absentes = melanger(IMAGES_MEMO.filter(x => !suite.includes(x))).slice(0, 3);
    const choix = melanger([bonne, ...absentes]);
    return { enonce: "Quelle image était dans la suite ?", choix, reponse: choix.indexOf(bonne), montrer, duree,
      explication: `La suite était : ${suite.join(" ")}`, cle: "suite" };
  }
  const k = hasard(0, n - 1), bonne = suite[k];
  const choix = melanger([bonne, ...melanger(suite.filter(x => x !== bonne)).slice(0, 3)]);
  return { enonce: `Quelle image était à la ${RANGS[k]} place ?`, choix, reponse: choix.indexOf(bonne), montrer, duree,
    explication: `La suite était : ${suite.join(" ")}`, cle: "place" };
}

export const SPECIALITES = { calcul, logique, mesures, conjugaison, memoire };
// v28+ : les spécialités des maîtres suivants viennent des banques des nouvelles salles, dès qu'elles existent
const DE_BANQUE = { mots: "pieges", orthographe: "orthographe", sciences: "sciences", vocabulaire: "vocabulaire",
  fractions: "fractions", monnaie: "monnaie", codage: "codage", savoir: "savoir",
  "ia-comprendre": "ia-comprendre", "ia-demander": "ia-demander" };
for (const [spe, banque] of Object.entries(DE_BANQUE)) if (BANQUES[banque]) SPECIALITES[spe] = BANQUES[banque];
export const specialitePrete = cle => cle === "tout" || cle in SPECIALITES;

// une question de la spécialité (le Dragon mélange toutes les spécialités prêtes)
export function questionDe(specialite, niveau) {
  const cle = specialite === "tout" ? tirer(Object.keys(SPECIALITES)) : specialite;
  if (niveau > 10 && EXPERTS[cle]) return produire(EXPERTS[cle], Math.min(12, niveau)); // [v52] boss de niveaux 11 et 12
  return produire(SPECIALITES[cle], Math.max(1, Math.min(10, niveau)));
}
