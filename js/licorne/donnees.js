// Le pays de la licorne (5 ans) : lettres, mots et phrases. Voir PLAN-LICORNE.md.
// outils/voix.py lit ce fichier (mot, syll, dit et PHRASES_LIC) : garder un mot par ligne et des guillemets doubles.
// Aucun prénom ici : il n'est jamais envoyé au service de voix.

// HYPOTHÈSE : tous ces nombres
export const QUESTIONS_PAR_PARTIE = 5;
export const PARTIES_MONTREES = 2;       // au début du jeu des syllabes, la licorne montre un exemple
export const ETOILES_PAR_SURPRISE = 5;
export const POINTS_LETTRE_CONNUE = 3;   // bonnes réponses du premier coup pour qu'une lettre soit « connue »
export const LETTRES_AU_DEPART = 3;      // A, I, O d'abord ; ensuite une nouvelle lettre par partie
export const TOLERANCE_TRACE = 30;       // écart accepté entre le doigt et le chemin (la lettre mesure 180 de haut)

// les 7 couleurs de l'arc-en-ciel, de l'extérieur vers l'intérieur ; les lettres arrivent dans cet ordre
// [v53] jamais deux sons ou deux formes proches à la suite (b/d, p/q, f/v, ch/j)
export const COULEURS = [
  { nom: "rouge", teinte: "#ff5d6c", lettres: ["A", "I", "O", "L", "M", "S"] },
  { nom: "orange", teinte: "#ff9f43", lettres: ["U", "E", "R", "N"] },
  { nom: "jaune", teinte: "#ffd43b", lettres: ["É", "V", "P", "T"] },
  { nom: "vert", teinte: "#51cf66", lettres: ["C", "D", "F"] },
  { nom: "bleu", teinte: "#4dabf7", lettres: ["J", "G", "B"] },
  { nom: "indigo", teinte: "#5c7cfa", lettres: ["H", "Z", "Q", "X"] },
  { nom: "violet", teinte: "#b197fc", lettres: ["K", "W", "Y", "ou", "on", "an", "ch"] }
];

// dit : le son de la lettre (pas son nom) ; exemple : un mot de MOTS
// [v53] nom : dit à la place du son quand la lettre ne fait pas un son bien à elle (H, K, Q, W, X, Y)
// dans : l'exemple contient la lettre sans commencer par elle ; pas de traits pour ou, on, an, ch
// traits : le geste d'écriture, dans l'ordre, dans un cadre de 200 × 240
// HYPOTHÈSE : ordre et sens des traits des capitales, à comparer avec ceux de l'école
export const LETTRES = {
  A: { dit: "a", exemple: "avion", traits: ["M100 30 L45 210", "M100 30 L155 210", "M66 145 L134 145"] },
  I: { dit: "i", exemple: "île", traits: ["M100 30 L100 210"] },
  O: { dit: "o", exemple: "orange", traits: ["M100 30 C55 30 38 75 38 120 C38 165 55 210 100 210 C145 210 162 165 162 120 C162 75 145 30 100 30"] },
  L: { dit: "lll", exemple: "lapin", traits: ["M60 30 L60 210 L145 210"] },
  M: { dit: "mmm", exemple: "moto", traits: ["M42 30 L42 210", "M42 30 L100 135 L158 30", "M158 30 L158 210"] },
  S: { dit: "sss", exemple: "soleil", traits: ["M146 62 C130 22 58 20 58 74 C58 124 148 114 148 166 C148 222 66 222 50 176"] },
  U: { dit: "u", exemple: "usine", traits: ["M48 30 L48 140 C48 232 152 232 152 140 L152 30"] },
  E: { dit: "eu", exemple: "cheval", dans: true, traits: ["M60 30 L60 210", "M60 30 L145 30", "M60 118 L130 118", "M60 210 L145 210"] },
  R: { dit: "re", exemple: "robot", traits: ["M55 30 L55 210", "M55 30 C170 20 170 125 55 120", "M85 120 L150 210"] },
  N: { dit: "nnn", exemple: "nez", traits: ["M48 30 L48 210", "M48 30 L152 210", "M152 30 L152 210"] },
  "É": { dit: "ééé", exemple: "étoile", traits: ["M60 72 L60 215", "M60 72 L145 72", "M60 143 L130 143", "M60 215 L145 215", "M126 20 L90 42"] },
  V: { dit: "vvv", exemple: "vélo", traits: ["M45 30 L100 210 L155 30"] },
  P: { dit: "peu", exemple: "papillon", traits: ["M55 30 L55 210", "M55 30 C170 20 170 130 55 125"] },
  T: { dit: "te", exemple: "tomate", traits: ["M100 30 L100 210", "M40 30 L160 30"] },
  C: { dit: "que", exemple: "carotte", traits: ["M150 65 C125 20 45 20 42 120 C45 220 125 220 150 175"] },
  D: { dit: "de", exemple: "dauphin", traits: ["M55 30 L55 210", "M55 30 C185 35 185 205 55 210"] },
  F: { dit: "fff", exemple: "feu", traits: ["M60 30 L60 210", "M60 30 L148 30", "M60 115 L130 115"] },
  J: { dit: "jjj", exemple: "jupe", traits: ["M130 30 L130 160 C130 225 55 225 50 165"] },
  G: { dit: "gue", exemple: "guitare", traits: ["M150 65 C125 20 45 20 42 120 C45 225 150 225 152 135 L105 135"] },
  B: { dit: "beu", exemple: "ballon", traits: ["M55 30 L55 210", "M55 30 C150 25 150 118 55 116", "M55 116 C170 116 170 212 55 210"] },
  H: { dit: "hache", nom: true, exemple: "hibou", traits: ["M48 30 L48 210", "M152 30 L152 210", "M48 120 L152 120"] },
  Z: { dit: "zzz", exemple: "zèbre", traits: ["M48 30 L152 30 L48 210 L152 210"] },
  Q: { dit: "cu", nom: true, exemple: "quille", traits: ["M100 30 C55 30 38 75 38 120 C38 165 55 210 100 210 C145 210 162 165 162 120 C162 75 145 30 100 30", "M115 165 L160 215"] },
  X: { dit: "ixe", nom: true, exemple: "taxi", dans: true, traits: ["M48 30 L152 210", "M152 30 L48 210"] },
  K: { dit: "ka", nom: true, exemple: "kangourou", traits: ["M55 30 L55 210", "M145 30 L60 122 L150 210"] },
  W: { dit: "double vé", nom: true, exemple: "wagon", traits: ["M30 30 L65 210 L100 70 L135 210 L170 30"] },
  Y: { dit: "i grec", nom: true, exemple: "yoyo", traits: ["M45 30 L100 120", "M155 30 L100 120 L100 210"] },
  ou: { dit: "où", exemple: "ours" },
  on: { dit: "on", exemple: "ballon", dans: true },
  an: { dit: "an", exemple: "ange" },
  ch: { dit: "chhh", exemple: "chat" }
};

// son : premier son entendu (pas la première lettre) ; syll : les syllabes, écrites comme on les entend.
// [v53] rime : le dernier son entendu, pour le jeu des rimes.
// Pas de syll pour les mots qui finissent par un « e » muet : l'école et l'oral ne les comptent pas pareil.
export const MOTS = [
  { mot: "avion", emoji: "✈️", son: "a", syll: "a, vion", rime: "on" },
  { mot: "ananas", emoji: "🍍", son: "a", syll: "a..., na..., nas", rime: "a" },
  { mot: "abeille", emoji: "🐝", son: "a", rime: "eil" },
  { mot: "arbre", emoji: "🌳", son: "a" },
  { mot: "île", emoji: "🏝️", son: "i" },
  { mot: "iguane", emoji: "🦎", son: "i", rime: "ane" },
  { mot: "igloo", emoji: "igloo", son: "i", syll: "i..., glou", rime: "ou" },
  { mot: "orange", emoji: "🍊", son: "o" },
  { mot: "oreille", emoji: "👂", son: "o", rime: "eil" },
  { mot: "os", emoji: "🦴", son: "o" },
  { mot: "lapin", emoji: "🐰", son: "l", syll: "la, pin", rime: "in" },
  { mot: "lune", emoji: "🌙", son: "l" },
  { mot: "loup", emoji: "🐺", son: "l", syll: "loup", rime: "ou" },
  { mot: "lit", emoji: "🛏️", son: "l", syll: "lit", rime: "i" },
  { mot: "lunettes", emoji: "👓", son: "l" },
  { mot: "moto", emoji: "🏍️", son: "m", syll: "mo, to", rime: "o" },
  { mot: "maison", emoji: "🏠", son: "m", syll: "mai, zon", rime: "on" },
  { mot: "mouton", emoji: "🐑", son: "m", syll: "mou, ton", rime: "on" },
  { mot: "main", emoji: "✋", son: "m", syll: "main", rime: "in" },
  { mot: "montre", emoji: "⌚", son: "m" },
  { mot: "soleil", emoji: "☀️", son: "s", syll: "so, leille", rime: "eil" },
  { mot: "souris", emoji: "🐭", son: "s", syll: "sou, ri", rime: "i" },
  { mot: "serpent", emoji: "🐍", son: "s", syll: "ser, pan", rime: "an" },
  { mot: "sapin", emoji: "🎄", son: "s", syll: "sa..., pin", rime: "in" },
  { mot: "savon", emoji: "🧼", son: "s", syll: "sa, von", rime: "on" },
  { mot: "chat", emoji: "🐱", son: "ch", syll: "chat", rime: "a" },
  { mot: "chocolat", emoji: "🍫", son: "ch", syll: "cho, co, la", rime: "a" },
  { mot: "champignon", emoji: "🍄", son: "ch", syll: "cham, pi, gnon", rime: "on" },
  { mot: "papillon", emoji: "🦋", son: "p", syll: "pa, pi, yon", rime: "on" },
  { mot: "poisson", emoji: "🐟", son: "p", syll: "poi..., son", rime: "on" },
  { mot: "panda", emoji: "🐼", son: "p", syll: "pan, da", rime: "a" },
  { mot: "perroquet", emoji: "🦜", son: "p", syll: "pè, ro, quai" },
  { mot: "robot", emoji: "🤖", son: "r", syll: "ro, bo", rime: "o" },
  { mot: "éléphant", emoji: "🐘", son: "é", syll: "é..., lé..., fan", rime: "an" },
  { mot: "escargot", emoji: "🐌", son: "è", syll: "es, car, go", rime: "o" },
  { mot: "dragon", emoji: "🐉", son: "d", syll: "dra, gon", rime: "on" },
  { mot: "gâteau", emoji: "🎂", son: "g", syll: "gâ, teau", rime: "o" },
  { mot: "kangourou", emoji: "🦘", son: "k", syll: "kan, gou, rou", rime: "ou" },
  { mot: "cochon", emoji: "🐷", son: "k", syll: "co..., chon", rime: "on" },
  { mot: "tortue", emoji: "🐢", son: "t", syll: "tor..., tu" },
  { mot: "bateau", emoji: "⛵", son: "b", syll: "ba, to", rime: "o" },
  { mot: "ballon", emoji: "🎈", son: "b", syll: "ba..., lon", rime: "on" },
  { mot: "banane", emoji: "🍌", son: "b", rime: "ane" },
  { mot: "fraise", emoji: "🍓", son: "f" },
  { mot: "fleur", emoji: "🌸", son: "f", syll: "fleur" },
  { mot: "vache", emoji: "🐮", son: "v" },
  { mot: "usine", emoji: "🏭", son: "u" },
  { mot: "renard", emoji: "🦊", son: "r", syll: "re..., nar" },
  { mot: "roi", emoji: "🤴", son: "r", syll: "roi", rime: "oi" },
  { mot: "nez", emoji: "👃", son: "n", syll: "nez", rime: "é" },
  { mot: "neige", emoji: "❄️", son: "n" },
  { mot: "nuage", emoji: "☁️", son: "n" },
  { mot: "étoile", emoji: "⭐", son: "é" },
  { mot: "école", emoji: "🏫", son: "é" },
  { mot: "vélo", emoji: "🚲", son: "v", syll: "vé..., lo", rime: "o" },
  { mot: "voiture", emoji: "🚗", son: "v" },
  { mot: "tomate", emoji: "🍅", son: "t" },
  { mot: "tigre", emoji: "🐯", son: "t" },
  { mot: "train", emoji: "🚂", son: "t", syll: "train", rime: "in" },
  { mot: "cadeau", emoji: "🎁", son: "k", syll: "ca..., deau", rime: "o" },
  { mot: "carotte", emoji: "🥕", son: "k" },
  { mot: "clé", emoji: "🔑", son: "k", syll: "clé", rime: "é" },
  { mot: "dauphin", emoji: "🐬", son: "d", syll: "dau..., phin", rime: "in" },
  { mot: "dent", emoji: "🦷", son: "d", syll: "dent", rime: "an" },
  { mot: "feu", emoji: "🔥", son: "f", syll: "feu" },
  { mot: "fromage", emoji: "🧀", son: "f" },
  { mot: "jupe", emoji: "jupe", son: "j" },
  { mot: "jambe", emoji: "🦵", son: "j" },
  { mot: "girafe", emoji: "🦒", son: "j" },
  { mot: "guitare", emoji: "🎸", son: "g" },
  { mot: "gants", emoji: "🧤", son: "g", syll: "gant", rime: "an" },
  { mot: "bébé", emoji: "👶", son: "b", syll: "bé..., bé", rime: "é" },
  { mot: "hibou", emoji: "🦉", son: "i", syll: "i..., bou", rime: "ou" },
  { mot: "zèbre", emoji: "🦓", son: "z" },
  { mot: "zéro", emoji: "0", son: "z", syll: "zé..., ro", rime: "o" },
  { mot: "quille", emoji: "🎳", son: "k" },
  { mot: "taxi", emoji: "🚕", son: "t", syll: "ta..., xi", rime: "i" },
  { mot: "wagon", emoji: "🚃", son: "v", syll: "va..., gon", rime: "on" },
  { mot: "yoyo", emoji: "🪀", son: "y", syll: "yo..., yo", rime: "o" },
  { mot: "ours", emoji: "🐻", son: "ou" },
  { mot: "ange", emoji: "👼", son: "an" },
  { mot: "ampoule", emoji: "💡", son: "an" },
  { mot: "cheval", emoji: "🐴", son: "ch", syll: "che..., val" },
  { mot: "chien", emoji: "🐶", son: "ch", syll: "chien" }
];
// sons trop proches pour être proposés ensemble
const GROUPES_SONS = [["s", "z", "ch", "j"], ["i", "é", "è", "y"], ["f", "v"], ["p", "b"], ["t", "d"], ["k", "g"], ["m", "n"], ["o", "on", "ou"], ["a", "an"], ["u", "ou", "eu"]];
const proches = (groupes, s) => groupes.filter(g => g.includes(s)).flat().filter(x => x !== s);
export const sonsProches = s => proches(GROUPES_SONS, s);
export const rimesProches = r => proches([["on", "an", "in"], ["o", "ou", "on"], ["é", "è", "eil", "i"], ["a", "an", "oi"], ["ane", "a"]], r);
// [v53] lettres à ne pas proposer ensemble : même son, ou formes et sons faciles à confondre
const GROUPES_LETTRES = [["B", "D", "P", "Q"], ["F", "V"], ["ch", "J", "G"], ["C", "K", "Q", "G"], ["S", "Z"], ["M", "N"], ["T", "D"], ["I", "Y"], ["E", "É"], ["O", "on", "ou", "Q"], ["A", "an"], ["U", "ou"], ["V", "W"]];
export const lettresProches = l => proches(GROUPES_LETTRES, l);

export const PHRASES_LIC = {
  bonjour: "Bonjour ! Je suis ta licorne. À quoi veux-tu jouer ?",
  jeuChiffres: "Les chiffres.",
  jeuPrenom: "Mon prénom.",
  jeuMariage: "Les lettres se marient.",
  jeuLis: "Je lis.",
  jeuEcris: "J'écris.",
  jeuHistoires: "Les petites histoires.",
  autresJeux: "Touche la flèche pour voir d'autres jeux.",
  petiteLettre: "C'est la petite lettre qui fait",
  petiteNom: "C'est la petite lettre",
  traceChiffre: "Écris le chiffre",
  combien: "Compte. Combien y en a-t-il ?",
  tonPrenom: "Ton prénom.",
  trouvePrenom: "Trouve ton prénom.",
  prenomCommence: "Il commence par",
  rangePrenom: "Remets les lettres de ton prénom dans l'ordre.",
  tracePrenom: "Écris ton prénom.",
  sansPrenom: "Demande à un parent d'écrire ton prénom dans l'espace parent.",
  ensemble: "Ensemble, ça fait quoi ?",
  toucheSyllabe: "Touche",
  lisMot: "Lis le mot, et touche la bonne image.",
  ecrisMot: "Écris le mot",
  ilFaut: "Il faut la lettre",
  lisPhrase: "Lis la phrase. Si c'est dur, touche un mot, ou le haut-parleur. Puis touche la flèche.",
  lisSeule: "Lis la suite.",
  aQuoi: "À quoi veux-tu jouer ?",
  jeuSyllabes: "Les morceaux de mots.",
  jeuSon: "Le premier son.",
  jeuLettres: "La chasse aux lettres.",
  jeuTrace: "Le tracé magique.",
  jeuRimes: "Les rimes.",
  jeuPetites: "Les petites lettres.",
  rime: "Quelle image finit comme",
  finitPareil: "Ça finit pareil !",
  petite: "Trouve la même lettre, en petit.",
  toucheNom: "Touche la lettre",
  estLettre: "C'est la lettre",
  dans: "comme dans",
  couleur: "Bravo ! Une couleur de l'arc-en-ciel est finie !",
  montre: "Regarde, je te montre.",
  pasGrave: "Ce n'est pas grave. On écoute ensemble.",
  ecouteSon: "Écoute bien ce son.",
  poseDoigt: "Pose ton doigt sur la licorne.",
  syllabes: "Tape sur le nuage, une fois pour chaque morceau du mot. Puis touche le bouton vert.",
  syllabesCourt: "Combien de morceaux ?",
  ecouteMorceaux: "Écoute les morceaux.",
  aToi: "À toi !",
  premierSon: "Quelle image commence par ce son ?",
  toucheLettre: "Touche la lettre qui fait",
  comme: "comme",
  trace: "Pose ton doigt sur la licorne, et suis le chemin.",
  traceLettre: "C'est la lettre qui fait",
  encoreTrait: "Continue avec le trait suivant.",
  essaie: "Presque ! Écoute encore.",
  celleLa: "C'est celle qui brille. Touche-la.",
  oui: "Oui !",
  bravoA: "Bravo !",
  bravoB: "Super !",
  bravoC: "C'est bien ça !",
  etoile: "Bravo ! Tu as gagné une étoile.",
  surprise: "Regarde ! Une surprise pour ta licorne !"
};

export const motDe = nom => MOTS.find(m => m.mot === nom);
export const nbSyllabes = m => m.syll.split(",").length;
