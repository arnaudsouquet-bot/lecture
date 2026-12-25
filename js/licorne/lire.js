// [v54, PLAN-LICORNE.md étapes L3 à L5] Petites lettres, chiffres, syllabes, premiers mots et histoires.
// outils/textes_lire.mjs donne ces textes à outils/voix.py. Aucun prénom d'enfant ici.
// HYPOTHÈSE : gestes d'écriture (à comparer avec l'école), choix des mots et des histoires.

// gestes des minuscules d'imprimerie, dans le même cadre de 200 × 240 (ligne de base à 182, haut des lettres à 95)
export const PETITES = {
  A: ["M140 118 C120 86 58 88 58 138 C58 190 120 190 140 160", "M140 95 L140 182"],
  B: ["M60 30 L60 182", "M60 125 C75 88 146 88 146 138 C146 190 75 190 60 155"],
  C: ["M140 114 C120 84 58 88 58 138 C58 190 120 192 142 164"],
  D: ["M140 118 C120 86 58 88 58 138 C58 190 120 190 140 160", "M140 30 L140 182"],
  E: ["M62 138 L140 138 C140 80 58 82 58 138 C58 192 120 192 142 166"],
  "É": ["M62 138 L140 138 C140 80 58 82 58 138 C58 192 120 192 142 166", "M124 42 L94 64"],
  F: ["M138 45 C110 20 88 35 88 70 L88 182", "M58 98 L124 98"],
  G: ["M140 116 C120 86 58 88 58 134 C58 180 120 182 140 150", "M140 95 L140 190 C140 236 75 236 62 208"],
  H: ["M60 30 L60 182", "M60 125 C80 84 138 84 138 130 L138 182"],
  I: ["M100 95 L100 182", "M100 52 L100 60"],
  J: ["M115 95 L115 190 C115 234 70 234 58 208", "M115 52 L115 60"],
  K: ["M65 30 L65 182", "M132 98 L68 145 L136 182"],
  L: ["M100 30 L100 182"],
  M: ["M40 95 L40 182", "M40 125 C52 86 98 86 98 125 L98 182", "M98 125 C110 86 158 86 158 125 L158 182"],
  N: ["M62 95 L62 182", "M62 125 C80 84 138 84 138 128 L138 182"],
  O: ["M100 92 C48 92 48 184 100 184 C152 184 152 92 100 92"],
  P: ["M62 95 L62 228", "M62 125 C75 88 146 88 146 138 C146 190 75 190 62 155"],
  Q: ["M140 118 C120 86 58 88 58 138 C58 190 120 190 140 158", "M140 95 L140 228"],
  R: ["M75 95 L75 182", "M75 128 C85 98 110 86 134 100"],
  S: ["M136 110 C120 84 66 86 66 116 C66 142 138 134 138 160 C138 194 76 194 60 166"],
  T: ["M95 45 L95 150 C95 186 120 188 138 174", "M62 95 L132 95"],
  U: ["M62 95 L62 145 C62 194 138 194 138 145", "M138 95 L138 182"],
  V: ["M55 95 L100 182 L145 95"],
  W: ["M32 95 L66 182 L100 105 L134 182 L168 95"],
  X: ["M60 95 L140 182", "M140 95 L60 182"],
  Y: ["M60 95 L102 170", "M145 95 L78 228"],
  Z: ["M62 95 L138 95 L62 182 L140 182"]
};

export const CHIFFRES = [
  ["M100 30 C55 30 45 75 45 120 C45 165 55 210 100 210 C145 210 155 165 155 120 C155 75 145 30 100 30"],
  ["M62 82 L108 30 L108 210"],
  ["M55 75 C60 15 150 20 145 80 C140 120 80 160 52 210 L150 210"],
  ["M58 50 C85 15 145 30 140 75 C138 105 110 115 92 115 C120 115 152 125 148 165 C142 220 75 222 52 180"],
  ["M118 30 L45 150 L158 150", "M118 95 L118 210"],
  ["M140 30 L70 30 L62 110 C95 85 150 100 148 155 C145 215 80 222 52 185"],
  ["M135 38 C80 40 50 100 52 150 C55 225 150 225 150 155 C150 100 75 95 54 140"],
  ["M50 30 L150 30 L85 210"],
  ["M100 118 C40 100 50 30 100 30 C150 30 160 100 100 118 C30 140 40 210 100 210 C160 210 170 140 100 118"],
  ["M145 75 C140 20 55 20 55 78 C55 135 135 135 146 80 L140 210"]
];
export const A_COMPTER = ["🍎", "⭐", "🐟", "🌸", "🎈", "🐞", "🍓", "🦋"];

/* ---------- L4 : les lettres se marient ---------- */

export const CONSONNES = ["L", "M", "S", "R", "N", "V", "P", "T", "D", "F", "J", "B", "Z", "ch"];
export const VOYELLES = ["A", "I", "O", "U", "É", "ou"];
// la voix ne dit pas bien « zu » : jamais proposé
export const seMarient = (c, v) => !(c === "Z" && v === "U");
export const ecrire = l => l.toLowerCase();
export const syllabe = (c, v) => ecrire(c) + ecrire(v);

// premiers mots : tout ce qu'on voit s'entend. « g » : lettres et sons, séparés par des espaces ; « / » entre les syllabes
export const MOTS_LUS = [
  ["lama", "🦙", "l a/m a"], ["os", "🦴", "o s"], ["sac", "🎒", "s a c"], ["mur", "🧱", "m u r"], ["fil", "🧵", "f i l"], ["bol", "🥣", "b o l"],
  ["dé", "🎲", "d é"], ["bus", "🚌", "b u s"], ["moto", "🏍️", "m o/t o"], ["vélo", "🚲", "v é/l o"], ["papa", "👨", "p a/p a"], ["bébé", "👶", "b é/b é"],
  ["judo", "🥋", "j u/d o"], ["chou", "🥬", "ch ou"], ["radio", "📻", "r a/d i o"], ["piano", "🎹", "p i/a/n o"], ["kimono", "👘", "k i/m o/n o"],
  ["bijou", "💍", "b i/j ou"], ["hibou", "🦉", "h i/b ou"], ["savon", "🧼", "s a/v on"], ["melon", "🍈", "m e/l on"], ["bonbon", "🍬", "b on/b on"],
  ["mouton", "🐑", "m ou/t on"], ["cochon", "🐷", "c o/ch on"], ["panda", "🐼", "p an/d a"], ["wagon", "🚃", "w a/g on"]
].map(([mot, emoji, g]) => {
  const syll = g.split("/").map(s => s.split(" "));
  return { mot, emoji, unites: syll.flat(), syllabes: syll.map(s => s.join("")), dit: syll.length > 1 ? syll.map(s => s.join("")).join("..., ") : mot };
});
// la lettre ou le son du pays de la licorne qui correspond à un morceau de mot
export const cleDe = u => (u.length > 1 ? u : u.toUpperCase());

/* ---------- L5 : petites histoires ---------- */

// 3 phrases très courtes, puis une question dite par la licorne ; [texte, images]
export const HISTOIRES = [
  { pages: [["Le lama a un vélo.", "🦙🚲"], ["Il roule, il roule !", "🦙🚲💨"], ["Il va sur la lune.", "🦙🌙"]], question: "Où va le lama ?", choix: ["🌙", "🏠", "🏝️"] },
  { pages: [["Le panda a un ballon.", "🐼⚽"], ["Il tape. Boum !", "🐼💥⚽"], ["Le ballon va sur le mouton.", "⚽🐑"]], question: "Où va le ballon ?", choix: ["🐑", "🌳", "⛵"] },
  { pages: [["Bébé a un savon.", "👶🧼"], ["Le savon file !", "🧼💨"], ["Il va sur le cochon.", "🧼🐷"]], question: "Sur qui va le savon ?", choix: ["🐷", "🐱", "🤖"] },
  { pages: [["Le hibou a un bijou.", "🦉💍"], ["La vache a vu le bijou.", "🐮👀💍"], ["Il le donne à la vache.", "🦉💍🐮"]], question: "Qui a le bijou à la fin ?", choix: ["🐮", "🐺", "🐰"] },
  { pages: [["La tortue a une moto.", "🐢🏍️"], ["Vroum ! Elle va vite.", "🐢🏍️💨"], ["Elle double le lapin.", "🐢🏍️🐰"]], question: "Qui a une moto ?", choix: ["🐢", "🐌", "🐘"] },
  { pages: [["Le loup a vu la lune.", "🐺🌙"], ["Il crie : ouh, ouh !", "🐺🎶"], ["Le mouton se sauve.", "🐑💨"]], question: "Qui se sauve ?", choix: ["🐑", "🐷", "🐻"] },
  { pages: [["Le robot va à l'école.", "🤖🏫"], ["Il lit un mot.", "🤖📖"], ["Bravo, robot !", "🤖⭐"]], question: "Où va le robot ?", choix: ["🏫", "🏭", "🏝️"] },
  { pages: [["Le dragon a un melon.", "🐉🍈"], ["Il avale le melon.", "🐉😋"], ["Il dit : miam !", "🐉❤️"]], question: "Que mange le dragon ?", choix: ["🍈", "🍌", "🎂"] },
  { pages: [["Le pirate a une carte.", "🏴‍☠️🗺️"], ["Il va sur une île.", "⛵🏝️"], ["Il a un sac d'or !", "🏴‍☠️💰"]], question: "Où va le pirate ?", choix: ["🏝️", "🏫", "🌙"] },
  { pages: [["Le kangourou a un kimono.", "🦘🥋"], ["Il saute. Hop, hop !", "🦘⬆️"], ["Il va sur le mur.", "🦘🧱"]], question: "Qui saute ?", choix: ["🦘", "🐢", "🐟"] }
];
export const motsDePhrase = t => t.split(" ").map(m => m.replace(/[.,!:?]/g, "")).filter(Boolean);
