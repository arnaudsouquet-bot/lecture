// [v55, PLAN-MONDE.md] Phrases à écrire au clavier : verbes conjugués, sujets et compléments. Aucune dépendance (aussi lu par Node).
// Vérifié par : node outils/verifier_ecriture.mjs
export const TEMPS = [
  { cle: "present", nom: "présent", au: "au présent", quand: "" },
  { cle: "futur", nom: "futur", au: "au futur", quand: "Demain," },
  { cle: "imparfait", nom: "imparfait", au: "à l'imparfait", quand: "Autrefois," },
  { cle: "passe", nom: "passé composé", au: "au passé composé", quand: "Hier," }
];
export const temps = cle => TEMPS.find(t => t.cle === cle);
// les marches de l'écriture (validées avec PLAN-MONDE.md) ; la 5e (sa propre phrase) est au village
export const MARCHES = ["La fin du verbe", "Le verbe entier", "Le sujet et le verbe", "La phrase dictée"];

// les personnes : 0 je, 1 tu, 2 il, 3 nous, 4 vous, 5 ils
const SUJETS = [["je"], ["tu"], ["il", "elle", "le ninja", "le dragon", "la reine"], ["nous"], ["vous"], ["ils", "elles", "les ninjas", "les dragons", "les loups"]];
const PRONOMS = ["je", "tu", "il", "nous", "vous", "ils"];
// verbes en -er, avec « avoir » au passé composé : [infinitif, la suite de la phrase]
export const VERBES = [
  ["attaquer", "le monstre"], ["sauter", "très haut"], ["lancer", "une étoile"], ["trouver", "un trésor"], ["gagner", "le combat"], ["marcher", "sans bruit"],
  ["pousser", "la porte"], ["couper", "la corde"], ["porter", "le sabre"], ["aider", "un ami"], ["bloquer", "le coup"], ["chercher", "la clé"], ["regarder", "la carte"],
  ["grimper", "sur le mur"], ["nager", "dans la rivière"], ["manger", "une pomme"], ["danser", "sous la lune"], ["dessiner", "un plan"], ["cacher", "le coffre"],
  ["fermer", "la grotte"], ["allumer", "le feu"], ["crier", "très fort"], ["jouer", "du tambour"], ["tirer", "la corde"], ["traverser", "le pont"]
];
// verbes irréguliers : présent, début du futur, début de l'imparfait, participe (null : pas demandé au passé composé)
export const IRREGULIERS = {
  "être": [["suis", "es", "est", "sommes", "êtes", "sont"], "ser", "ét", null, "dans la forêt"],
  "avoir": [["ai", "as", "a", "avons", "avez", "ont"], "aur", "av", null, "un sabre"],
  "aller": [["vais", "vas", "va", "allons", "allez", "vont"], "ir", "all", null, "au village"],
  "faire": [["fais", "fais", "fait", "faisons", "faites", "font"], "fer", "fais", "fait", "un piège"],
  "prendre": [["prends", "prends", "prend", "prenons", "prenez", "prennent"], "prendr", "pren", "pris", "une torche"],
  "voir": [["vois", "vois", "voit", "voyons", "voyez", "voient"], "verr", "voy", "vu", "une lumière"],
  "dire": [["dis", "dis", "dit", "disons", "dites", "disent"], "dir", "dis", "dit", "la vérité"],
  "pouvoir": [["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], "pourr", "pouv", null, "gagner"],
  "vouloir": [["veux", "veux", "veut", "voulons", "voulez", "veulent"], "voudr", "voul", null, "une potion"],
  "venir": [["viens", "viens", "vient", "venons", "venez", "viennent"], "viendr", "ven", null, "du village"]
};
const FINS = {
  present: ["e", "es", "e", "ons", "ez", "ent"], futur: ["ai", "as", "a", "ons", "ez", "ont"], imparfait: ["ais", "ais", "ait", "ions", "iez", "aient"]
};
const AVOIR = IRREGULIERS.avoir[0];

// rend { forme, rad, fin } ; rad null : verbe irrégulier au présent, à savoir par cœur
export function conjuguer(inf, tps, p) {
  const irr = IRREGULIERS[inf];
  if (irr) {
    if (tps === "present") return { forme: irr[0][p], rad: null, fin: "" };
    if (tps === "passe") return irr[3] ? { forme: `${AVOIR[p]} ${irr[3]}`, rad: null, fin: "" } : null;
    const rad = irr[tps === "futur" ? 1 : 2], fin = FINS[tps][p];
    return { forme: rad + fin, rad, fin };
  }
  const base = inf.slice(0, -2);
  if (tps === "passe") return { forme: `${AVOIR[p]} ${base}é`, rad: `${AVOIR[p]} ${base}`, fin: "é" };
  if (tps === "futur") return { forme: inf + FINS.futur[p], rad: base + "e", fin: "r" + FINS.futur[p] };
  const fin = FINS[tps][p], doux = /^[ao]/.test(fin); // nous mangeons, je lançais
  const rad = doux && base.endsWith("g") ? base + "e" : doux && base.endsWith("c") ? base.slice(0, -1) + "ç" : base;
  return { forme: rad + fin, rad, fin };
}

const Maj = t => t[0].toUpperCase() + t.slice(1);
const voyelle = t => /^[aeiouyhéèêâîôû]/i.test(t);
const personne = sujet => { const s = sujet.toLowerCase(); const i = PRONOMS.indexOf(s); return i >= 0 ? i : s === "elle" || s === "on" ? 2 : s === "elles" ? 5 : /^(les|mes|des) /.test(s) ? 5 : 2; };

// une phrase à écrire. marche 1 : la fin du verbe ; 2 : le verbe ; 3 : le sujet et le verbe
export function exercice({ sujet, inf, tps, marche = 2, suite = null, ordre = "" }) {
  const p = personne(sujet), v = conjuguer(inf, tps, p), t = temps(tps);
  if (!v) return null;
  const irr = !!IRREGULIERS[inf], m = marche === 1 && v.rad === null ? 2 : Math.min(3, marche);
  const elide = p === 0 && voyelle(v.forme), s = p === 0 ? (elide ? "j'" : "je") : sujet, debut = t.quand ? s : Maj(s);
  const fin = suite ?? (irr ? IRREGULIERS[inf][4] : (VERBES.find(x => x[0] === inf) || [])[1] ?? "");
  const e = { tps, p, inf, marche: m, apres: fin ? fin + "." : ".", ordre };
  if (m === 1) return { ...e, consigne: `Écris la fin du verbe « ${inf} », ${t.au}.`, avant: `${t.quand} ${debut}${elide ? "" : " "}${v.rad}`.trim(), colle: true, mot: v.fin, rad: "", forme: v.forme };
  if (m === 2) return { ...e, consigne: `Écris « ${inf} » ${t.au}.`, avant: `${t.quand} ${debut}`.trim(), colle: elide, mot: v.forme, rad: v.rad, forme: v.forme };
  const groupe = `${debut}${elide ? "" : " "}`;
  return { ...e, consigne: `Écris « ${s} » et le verbe « ${inf} », ${t.au}.`, avant: t.quand, colle: false, mot: groupe + v.forme, rad: v.rad === null ? null : groupe + v.rad, forme: v.forme };
}

// phrases dictées : [phrase, personne, verbe]. Mots simples, déjà vus dans les autres marches.
export const DICTEES = {
  present: [["Les ninjas sautent.", 5, "sauter"], ["Le loup marche.", 2, "marcher"], ["Nous jouons.", 3, "jouer"], ["Tu portes un sac.", 1, "porter"], ["Ils sont dans la forêt.", 5, "être"], ["Vous trouvez la clé.", 4, "trouver"], ["Elles dansent.", 5, "danser"], ["Je regarde la lune.", 0, "regarder"]],
  futur: [["Tu gagneras.", 1, "gagner"], ["Nous sauterons.", 3, "sauter"], ["Il trouvera la clé.", 2, "trouver"], ["Ils joueront demain.", 5, "jouer"], ["Je marcherai.", 0, "marcher"], ["Vous porterez le sac.", 4, "porter"]],
  imparfait: [["Il marchait.", 2, "marcher"], ["Les loups jouaient.", 5, "jouer"], ["Tu sautais.", 1, "sauter"], ["Nous portions un sac.", 3, "porter"], ["Je regardais la lune.", 0, "regarder"], ["Elle dansait.", 2, "danser"]],
  passe: [["Tu as gagné.", 1, "gagner"], ["Il a trouvé la clé.", 2, "trouver"], ["Nous avons joué.", 3, "jouer"], ["Ils ont sauté.", 5, "sauter"], ["Elle a dansé.", 2, "danser"], ["Vous avez marché.", 4, "marcher"]]
};
export const dictee = (tps, [phrase, p, inf]) => ({ tps, p, inf, marche: 4, consigne: "Écoute, puis écris la phrase.", avant: "", apres: ".", mot: phrase.replace(/\.$/, ""), rad: null, forme: phrase, dicter: phrase, ordre: "" });

const auHasard = l => l[Math.floor(Math.random() * l.length)];
// un exercice au hasard pour ce temps et cette marche ; « irreguliers » : seulement ces verbes-là
export function tirer(tps, marche, { irreguliers = false } = {}) {
  if (marche >= 4) return dictee(tps, auHasard(DICTEES[tps]));
  for (;;) {
    const p = Math.floor(Math.random() * 6), irr = irreguliers || (marche >= 2 && Math.random() < 0.3);
    const inf = irr ? auHasard(Object.keys(IRREGULIERS)) : auHasard(VERBES)[0];
    const x = exercice({ sujet: auHasard(SUJETS[p]), inf, tps, marche });
    if (x) return x;
  }
}

// [PLAN-MONDE.md] la première épreuve : 10 mots, cachés dans les premiers combats. Elle donne le point de départ.
export const EPREUVE = [
  ["les ninjas", "attaquer", "present"], ["tu", "sauter", "present"], ["elle", "être", "present"], ["nous", "trouver", "present"], ["ils", "avoir", "present"],
  ["je", "jouer", "futur"], ["nous", "gagner", "futur"], ["le dragon", "crier", "imparfait"], ["ils", "marcher", "imparfait"], ["elle", "trouver", "passe"]
].map(([sujet, inf, tps]) => ({ sujet, inf, tps, marche: 2 }));

// les ordres magiques, à écrire pour lancer la magie : [sujet, verbe, suite]
export const ORDRES = {
  feu: [["les flammes", "brûler", "le boss"], ["je", "lancer", "le feu"], ["nous", "allumer", "le feu"]],
  glace: [["les glaçons", "tomber", "du ciel"], ["la glace", "bloquer", "le boss"]],
  foudre: [["les éclairs", "frapper", "le boss"], ["la foudre", "tomber", "du ciel"], ["nous", "lancer", "la foudre"]],
  vent: [["le vent", "souffler", "très fort"], ["les nuages", "tourner", "très vite"], ["vous", "pousser", "le boss"]]
};
export const ORDRES_AMIS = [["attaquer", "le boss"], ["foncer", "sur le boss"], ["sauter", "sur le boss"], ["pousser", "le boss"], ["frapper", "très fort"], ["aider", "le ninja"]];
