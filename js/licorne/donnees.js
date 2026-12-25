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

// les 7 couleurs de l'arc-en-ciel, de l'extérieur vers l'intérieur ; seule la première est jouable en L1
export const COULEURS = [
  { nom: "rouge", teinte: "#ff5d6c", lettres: ["A", "I", "O", "L", "M", "S"] },
  { nom: "orange", teinte: "#ff9f43", lettres: [] },
  { nom: "jaune", teinte: "#ffd43b", lettres: [] },
  { nom: "vert", teinte: "#51cf66", lettres: [] },
  { nom: "bleu", teinte: "#4dabf7", lettres: [] },
  { nom: "indigo", teinte: "#5c7cfa", lettres: [] },
  { nom: "violet", teinte: "#b197fc", lettres: [] }
];

// dit : le son de la lettre (pas son nom) ; exemple : un mot de MOTS
// traits : le geste d'écriture, dans l'ordre, dans un cadre de 200 × 240
// HYPOTHÈSE : ordre et sens des traits des capitales, à comparer avec ceux de l'école
export const LETTRES = {
  A: { dit: "a", exemple: "avion", traits: ["M100 30 L45 210", "M100 30 L155 210", "M66 145 L134 145"] },
  I: { dit: "i", exemple: "île", traits: ["M100 30 L100 210"] },
  O: { dit: "o", exemple: "orange", traits: ["M100 30 C55 30 38 75 38 120 C38 165 55 210 100 210 C145 210 162 165 162 120 C162 75 145 30 100 30"] },
  L: { dit: "lll", exemple: "lapin", traits: ["M60 30 L60 210 L145 210"] },
  M: { dit: "mmm", exemple: "moto", traits: ["M42 30 L42 210", "M42 30 L100 135 L158 30", "M158 30 L158 210"] },
  S: { dit: "sss", exemple: "soleil", traits: ["M146 62 C130 22 58 20 58 74 C58 124 148 114 148 166 C148 222 66 222 50 176"] }
};

// son : premier son entendu (pas la première lettre) ; syll : les syllabes, écrites comme on les entend.
// Pas de syll pour les mots qui finissent par un « e » muet : l'école et l'oral ne les comptent pas pareil.
export const MOTS = [
  { mot: "avion", emoji: "✈️", son: "a", syll: "a, vion" },
  { mot: "ananas", emoji: "🍍", son: "a", syll: "a..., na..., nas" },
  { mot: "abeille", emoji: "🐝", son: "a" },
  { mot: "arbre", emoji: "🌳", son: "a" },
  { mot: "île", emoji: "🏝️", son: "i" },
  { mot: "iguane", emoji: "🦎", son: "i" },
  { mot: "igloo", emoji: "igloo", son: "i", syll: "i..., glou" },
  { mot: "orange", emoji: "🍊", son: "o" },
  { mot: "oreille", emoji: "👂", son: "o" },
  { mot: "os", emoji: "🦴", son: "o" },
  { mot: "lapin", emoji: "🐰", son: "l", syll: "la, pin" },
  { mot: "lune", emoji: "🌙", son: "l" },
  { mot: "loup", emoji: "🐺", son: "l", syll: "loup" },
  { mot: "lit", emoji: "🛏️", son: "l", syll: "lit" },
  { mot: "lunettes", emoji: "👓", son: "l" },
  { mot: "moto", emoji: "🏍️", son: "m", syll: "mo, to" },
  { mot: "maison", emoji: "🏠", son: "m", syll: "mai, zon" },
  { mot: "mouton", emoji: "🐑", son: "m", syll: "mou, ton" },
  { mot: "main", emoji: "✋", son: "m", syll: "main" },
  { mot: "montre", emoji: "⌚", son: "m" },
  { mot: "soleil", emoji: "☀️", son: "s", syll: "so, leille" },
  { mot: "souris", emoji: "🐭", son: "s", syll: "sou, ri" },
  { mot: "serpent", emoji: "🐍", son: "s", syll: "ser, pan" },
  { mot: "sapin", emoji: "🎄", son: "s", syll: "sa..., pin" },
  { mot: "savon", emoji: "🧼", son: "s", syll: "sa, von" },
  { mot: "chat", emoji: "🐱", son: "ch", syll: "chat" },
  { mot: "chocolat", emoji: "🍫", son: "ch", syll: "cho, co, la" },
  { mot: "champignon", emoji: "🍄", son: "ch", syll: "cham, pi, gnon" },
  { mot: "papillon", emoji: "🦋", son: "p", syll: "pa, pi, yon" },
  { mot: "poisson", emoji: "🐟", son: "p", syll: "poi..., son" },
  { mot: "panda", emoji: "🐼", son: "p", syll: "pan, da" },
  { mot: "perroquet", emoji: "🦜", son: "p", syll: "pè, ro, quai" },
  { mot: "robot", emoji: "🤖", son: "r", syll: "ro, bo" },
  { mot: "éléphant", emoji: "🐘", son: "é", syll: "é..., lé..., fan" },
  { mot: "escargot", emoji: "🐌", son: "è", syll: "es, car, go" },
  { mot: "dragon", emoji: "🐉", son: "d", syll: "dra, gon" },
  { mot: "gâteau", emoji: "🎂", son: "g", syll: "gâ, teau" },
  { mot: "kangourou", emoji: "🦘", son: "k", syll: "kan, gou, rou" },
  { mot: "cochon", emoji: "🐷", son: "k", syll: "co..., chon" },
  { mot: "tortue", emoji: "🐢", son: "t", syll: "tor..., tu" },
  { mot: "bateau", emoji: "⛵", son: "b", syll: "ba, to" },
  { mot: "ballon", emoji: "🎈", son: "b", syll: "ba..., lon" },
  { mot: "banane", emoji: "🍌", son: "b" },
  { mot: "fraise", emoji: "🍓", son: "f" },
  { mot: "fleur", emoji: "🌸", son: "f", syll: "fleur" },
  { mot: "vache", emoji: "🐮", son: "v" }
];
// sons trop proches pour être proposés ensemble
export const PROCHES_SONS = { s: ["ch"], i: ["é"], o: [], a: [], l: [], m: [] };

export const PHRASES_LIC = {
  bonjour: "Bonjour ! Je suis ta licorne. À quoi veux-tu jouer ?",
  aQuoi: "À quoi veux-tu jouer ?",
  jeuSyllabes: "Les morceaux de mots.",
  jeuSon: "Le premier son.",
  jeuLettres: "La chasse aux lettres.",
  jeuTrace: "Le tracé magique.",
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
