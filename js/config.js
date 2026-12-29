// Réglages de l'app. Les valeurs marquées HYPOTHÈSE sont des propositions ; les autres ont été décidées par les parents.

// argent de poche (décidé le 2026-10-25)
export const PLAFOND_EUROS = 5;            // maximum par semaine (lundi → dimanche)
export const EUROS_PAR_POINT = 0.05;       // 1 point = 0,05 €
export const POINTS_PREMIER_ESSAI = 2;     // bonne réponse du 1er coup
export const POINTS_DEUXIEME_ESSAI = 1;    // bonne réponse au 2e essai
// [Arnaud 2026-12-15] lecture courte (5 pages, 5 questions) : +6 points quand elle est finie,
// pour garder le maximum d'avant (5 × 2 + 6 = 16 points = 0,80 € par jour)
export const BONUS_FIN_LECTURE_COURTE = 6;

// [Arnaud 2026-12-22] « les niveaux 1 et 2 sont beaucoup trop faciles, il faut débuter au niveau 3 » :
// les jeux à 10 niveaux et plus (salles à questions, Apprendre, calcul) ne descendent plus sous ce niveau
export const NIVEAU_MIN = 3;

// [Arnaud 2026-12-22] test de placement : 8 questions écrites, sans chrono, 2 par domaine.
// HYPOTHÈSE : les 4 domaines et leurs jeux (en attendant les 8 domaines de la v37), départ au niveau 5,
// résultat de 3 à 6 ; un niveau déjà atteint ne descend jamais ; 10 étoiles ; les niveaux donnés par le test ne rapportent pas d'argent.
export const PLACEMENT = {
  depart: 5, etoiles: 10,
  domaines: [
    { cle: "lecture", nom: "Lecture", questions: ["pieges", "vocabulaire"], jeux: ["pieges", "vocabulaire", "consignes", "alphabet"] },
    { cle: "ecriture", nom: "Écriture", questions: ["orthographe", "conjugaison"], jeux: ["orthographe", "infinitifs"] },
    { cle: "calcul", nom: "Calcul", questions: ["calcul", "fractions"], jeux: ["calcul", "tables", "partages", "fractions"] },
    { cle: "mesures", nom: "Mesures et monnaie", questions: ["monnaie", "mesures"], jeux: ["mesures", "monnaie"] }
  ]
};

// [v35] deux appuis sur le même bouton à moins de ce délai (ms) = un seul appui (double tap involontaire)
export const DELAI_DOUBLE_TAP = 600; // HYPOTHÈSE
export const ESSAIS_PAR_QUESTION = 2;      // ensuite la réponse est montrée et expliquée
export const UN_SEUL_ARTICLE_PAYE_PAR_JOUR = true; // les articles suivants se lisent pour le plaisir
// [Arnaud 2026-12-15] lectures courtes : 5 pages de 25 mots au plus (contrôlé par outils/verifier_fiches.py).
// Dans les fiches plus longues (anciennes), une pause est proposée toutes les PAUSE_TOUTES_LES pages ; la page est gardée.
export const PAUSE_TOUTES_LES = 3;
export const PAGES_FORMAT_COURT = 5;
// cadeaux uniques : chacun est ajouté une seule fois à la cagnotte de la semaine, en plus du plafond
// [Arnaud 2026-11-03] 1 € de la mise à jour ; [Arnaud 2026-11-15] « ajoute aussi 6,3 euros dans la cagnotte »
export const BONUS_MISE_A_JOUR = [
  { id: "maj-2026-11", montant: 1, motif: "Cadeau de la mise à jour" },
  { id: "cadeau-2026-11-15", montant: 6.3, motif: "Cadeau des parents" }
];

// [Arnaud 2026-12-15] « à chaque niveau il puisse gagner de l'argent » ; « le max 5 euros par semaine » (pour tout).
// Un jeu qui atteint pour la première fois un niveau plus haut rapporte EUROS_PAR_NIVEAU, dans le plafond de la semaine.
export const EUROS_PAR_NIVEAU = 0.10;      // HYPOTHÈSE

// L'échoppe du Dojo : vies et pouvoirs payés en étoiles (jamais avec la cagnotte). Ils servent dans le parcours du combattant.
export const ECHOPPE = {                   // HYPOTHÈSE : nombres et prix
  viesParJour: 3, viesMax: 5, prixVie: 20, stockMax: 5,
  pouvoirs: [
    { cle: "verite", nom: "Le parchemin de vérité", emoji: "📜", prix: 30, effet: "effetVerite" },
    { cle: "hibou", nom: "L'œil du hibou", emoji: "🦉", prix: 25, effet: "effetHibou" },
    { cle: "bouclier", nom: "Le bouclier de bambou", emoji: "🛡️", prix: 20, effet: "effetBouclier" },
    { cle: "sabre", nom: "Le sabre de feu", emoji: "🔥", prix: 40, effet: "effetSabre" },
    // [v50] objets temporaires : achetés ici ou trouvés sur la carte. HYPOTHÈSE : noms, prix et effets.
    { cle: "potion", nom: "La potion de vie", emoji: "🧪", prix: 25, effet: "effetPotion", temporaire: true },
    { cle: "fumee", nom: "La bombe de fumée", emoji: "💨", prix: 35, effet: "effetFumee", temporaire: true },
    { cle: "clone", nom: "Le clone de l'ombre", emoji: "👥", prix: 35, effet: "effetClone", temporaire: true },
    { cle: "eclair", nom: "Les bottes d'éclair", emoji: "👟", prix: 30, effet: "effetEclair", temporaire: true }
  ],
  // [v39, maquette Magasin] accessoires gardés pour toujours ; on en équipe au plus equipesMax.
  // [v52] « bonus » : voir equipement.js, multiplié par le niveau de forge ; « salle » : le matériau qui l'améliore ; « tenue » : 3 pièces.
  // HYPOTHÈSE : prix, noms et effets.
  equipesMax: 3,
  accessoires: [
    { cle: "sabre-argent", nom: "Sabre d'argent", emoji: "🗡️", prix: 100, bonus: { premier: 1 }, salle: "calcul", effetN: "Ton 1er coup de chaque combat : −{n} de plus." },
    { cle: "armure", nom: "Armure de bambou", emoji: "🎋", prix: 120, bonus: { armure: 1 }, salle: "lecture", effetN: "Ta défense ratée ne coûte pas de vie, {n} fois par combat." },
    { cle: "longue-vue", nom: "Longue-vue", emoji: "🔭", prix: 90, effet: "Sur la carte, tu vois plus loin dans le brouillard." },
    { cle: "cape", nom: "Cape bleue", emoji: "🧣", prix: 60, effet: "Pour le style. Les pièges font moins de dégâts : tu gagnes 2 étoiles en sortant." },
    { cle: "bottes", nom: "Bottes de vent", emoji: "👢", prix: 150, effet: "Sur la carte, tu marches plus vite." },
    { cle: "lanterne", nom: "Lanterne du sensei", emoji: "🏮", prix: 80, bonus: { lecon: 3 }, salle: "savoir", effet: "Chaque leçon réussie donne 3 étoiles de plus par niveau." },
    { cle: "masque-feu", nom: "Masque de feu", emoji: "👺", prix: 140, tenue: "feu", bonus: { magie: 1 }, salle: "demain", effetN: "Tes magies de feu et d'éclair : −{n} de plus." },
    { cle: "gants-feu", nom: "Gants de braise", emoji: "🧤", prix: 160, tenue: "feu", bonus: { puissant: 1 }, salle: "calcul", effetN: "Ton 1er coup puissant : −{n} de plus." },
    { cle: "cape-feu", nom: "Manteau de flammes", emoji: "🧥", prix: 180, tenue: "feu", bonus: { energie: 1 }, salle: "ecriture", effetN: "Tu commences avec {n} énergie{s}." },
    { cle: "bottes-glace", nom: "Patins de glace", emoji: "⛸️", prix: 140, tenue: "glace", bonus: { esquive: 1 }, salle: "geometrie", effetN: "{n} esquive{s} par combat touche{s2} aussi le boss." },
    { cle: "bouclier-glace", nom: "Bouclier de givre", emoji: "🧊", prix: 200, tenue: "glace", bonus: { parade: 1 }, salle: "logique", effetN: "Tu commences avec {n} bouclier{s}." },
    { cle: "collier-glace", nom: "Collier de neige", emoji: "📿", prix: 160, tenue: "glace", bonus: { armure: 1 }, salle: "memoire", effetN: "Ta défense ratée ne coûte pas de vie, {n} fois par combat." },
    { cle: "etoile-ombre", nom: "Étoile de lancer", emoji: "✴️", prix: 140, tenue: "ombre", bonus: { contre: 1 }, salle: "logique", effetN: "Ton 1er contre : −{n} de plus." },
    { cle: "lunettes-ombre", nom: "Lunettes de nuit", emoji: "🕶️", prix: 120, tenue: "ombre", bonus: { etoiles: 5 }, salle: "savoir", effet: "5 étoiles de plus par niveau, à chaque boss battu." },
    { cle: "ceinture-ombre", nom: "Ceinture d'ombre", emoji: "🎗️", prix: 180, tenue: "ombre", bonus: { premier: 1 }, salle: "ecriture", effetN: "Ton 1er coup de chaque combat : −{n} de plus." },
    { cle: "casque", nom: "Casque du dragon", emoji: "⛑️", prix: 300, tenue: "dragon", bonus: { parade: 1 }, salle: "memoire", effetN: "Tu commences avec {n} bouclier{s}." },
    { cle: "griffes", nom: "Griffes du dragon", emoji: "🐾", prix: 260, tenue: "dragon", bonus: { contre: 1 }, salle: "geometrie", effetN: "Ton 1er contre : −{n} de plus." },
    { cle: "ecailles", nom: "Écailles du dragon", emoji: "🐲", prix: 280, tenue: "dragon", bonus: { energie: 1 }, salle: "demain", effetN: "Tu commences avec {n} énergie{s}." }
  ]
};

// [v52] une tenue = ses 3 pièces portées ensemble. HYPOTHÈSE : bonus.
export const TENUES = [
  { cle: "feu", nom: "Tenue de Feu", emoji: "🔥", bonus: { puissant: 1, magie: 1 }, effet: "1er coup puissant et magies : −1 de plus." },
  { cle: "glace", nom: "Tenue de Glace", emoji: "❄️", bonus: { gel: 1 }, effet: "La 1re attaque du boss est gelée." },
  { cle: "ombre", nom: "Tenue d'Ombre", emoji: "🌑", bonus: { etoiles: 10 }, effet: "10 étoiles de plus à chaque boss battu." },
  { cle: "dragon", nom: "Tenue du Dragon", emoji: "🐉", bonus: { energie: 2 }, effet: "2 énergies de plus au départ." }
];
// [v52] matériaux : un par domaine, gagnés seulement en apprenant (leçon ou série réussie). HYPOTHÈSE : noms et coûts.
export const MATERIAUX = {
  lecture: { nom: "bambou", emoji: "🎋" }, ecriture: { nom: "encre", emoji: "🖋️" }, calcul: { nom: "fer", emoji: "🔩" }, geometrie: { nom: "brique", emoji: "🧱" },
  logique: { nom: "cristal", emoji: "💎" }, memoire: { nom: "perle", emoji: "🔮" }, savoir: { nom: "graine", emoji: "🌰" }, demain: { nom: "puce", emoji: "💾" }
};
export const FORGE = [{ etoiles: 50, n: 3 }, { etoiles: 100, n: 6 }]; // bronze → argent, argent → or
export const METAUX = ["bronze", "argent", "or"];
export const COMPAGNONS = [
  { cle: "chat", nom: "Le chat", emoji: "🐈", etoiles: 80, salle: "lecture", n: 3 }, { cle: "chien", nom: "Le chien", emoji: "🐕", etoiles: 80, salle: "savoir", n: 3 },
  { cle: "lapin", nom: "Le lapin", emoji: "🐇", etoiles: 100, salle: "memoire", n: 4 }, { cle: "hibou", nom: "Le hibou", emoji: "🦉", etoiles: 120, salle: "logique", n: 5 },
  { cle: "renard", nom: "Le renard", emoji: "🦊", etoiles: 150, salle: "ecriture", n: 5 }, { cle: "dragon", nom: "Le bébé dragon", emoji: "🐉", etoiles: 300, salle: "calcul", n: 8 }
];

// Le parcours du combattant [Arnaud 2026-12-15, PLAN-DOJO.md] : 8 maîtres, chacun avec sa spécialité.
// Ordre validé avec le plan : les 4 premiers utilisent des spécialités prêtes ; les autres arrivent avec leurs salles.
// « bandeau » : récompense du maître (les ceintures restent au duel des tables). HYPOTHÈSE : noms, couleurs, emojis.
export const MAITRES = [
  { nom: "Maître Kazé", emoji: "🥋", specialite: "calcul", spe: "les problèmes de calcul", bandeau: ["le bandeau blanc", "#f4f1e8"] },
  { nom: "Le Singe farceur", emoji: "🐒", specialite: "logique", spe: "les énigmes et les suites", bandeau: ["le bandeau jaune", "#f4c430"] },
  { nom: "Le Gardien de pierre", emoji: "🗿", specialite: "mesures", spe: "les mesures et les heures", bandeau: ["le bandeau orange", "#f08a24"] },
  { nom: "Le Serpent de jade", emoji: "🐍", specialite: "conjugaison", spe: "la conjugaison", bandeau: ["le bandeau vert", "#3f9a6b"] },
  { nom: "Le Renard des bambous", emoji: "🦊", specialite: "mots", spe: "les mots piégés", bandeau: ["le bandeau bleu", "#2f6db5"] },
  { nom: "Le Ninja de l'Ombre", emoji: "🥷", specialite: "orthographe", spe: "l'orthographe", bandeau: ["le bandeau violet", "#6a4fb3"] },
  { nom: "La Chouette du temple", emoji: "🦉", specialite: "sciences", spe: "les sciences", bandeau: ["le bandeau rouge", "#c8402a"] },
  { nom: "Le Dragon de la montagne", emoji: "🐉", specialite: "tout", spe: "tout mélangé", bandeau: ["le bandeau noir", "#222222"] }
];
export const PARCOURS = {                  // HYPOTHÈSE : tous ces nombres
  niveauDepart: 4,          // étape 1 = niveau 4 sur 10 (« le premier niveau ne doit pas être trop facile »)
  ninjasParEtape: 3, pvNinja: 4, questionsMaxNinja: 6,
  pvMaitre: 6, pouvoirsParCombat: 2,
  etoilesNinja: 2, etoilesMaitre: 5,
  eurosMaitre: etape => (etape === 8 ? 2 : 0.40 + 0.10 * etape)
};

// [v40, maquette Terrain] L'île des maîtres : carte libre en cases, 8 régions autour du village du Dojo, 3 maîtres par région.
// Chaque région prend ses questions dans les jeux de son domaine du Dojo (« salle »).
// HYPOTHÈSE : taille de la carte, places des régions et des maîtres, noms, emojis, coups spéciaux, couleurs des bandeaux.
export const ILE = {
  colonnes: 16, lignes: 10, depart: [7, 4],
  etoilesMaitre: (n, rang = 1) => 5 * n + 10 * rang,           // maquette : niveau 6 → 40 étoiles ; +10 par boss suivant
  eurosMaitre: (n, rang = 1) => Math.round(5 * (n + rang - 1)) / 100, // maquette : niveau 6 → 0,30 € ; +0,05 € par boss suivant
  // [v45] HYPOTHÈSE : 3 boss par case ; chacun a 2 niveaux et 3 coups de plus que le précédent
  rangs: 3, niveauxParRang: 2, niveauMax: 12,
  // [v55] combats plus courts : environ 7 réponses. HYPOTHÈSE.
  coups: [10, 12, 14], amisMax: 2,
  // [v55, Arnaud 2026-12-29] plus de sceau : la formation se fait chez le boss, juste avant le combat
  sceaux: [0, 0, 0],
  // [v48] HYPOTHÈSE : nouvelles îles, étoiles doublées contre les boss du domaine le moins travaillé depuis 14 jours
  joursAide: 14,
  // [v49] le sensei : 5 questions, 4 justes pour réussir (Arnaud 2026-12-25 : compte comme une série du Dojo)
  objetRodeur: 0.6, etoilesRodeur: 6, etoilesCiel: 5, coupsEnrages: 2,
  questionsLecon: 5, justesLecon: 4, magiesMax: 3, etoilesSansMagie: 10, // HYPOTHÈSE : 3 magies en réserve, étoiles si elle est pleine
  forceMax: 2, coupsMin: 8,  // HYPOTHÈSE : chaque série en plus enlève un coup au boss (2 au plus) ; il en garde toujours 8
  etoilesCoffre: [5, 12], etoilesDefi: 5, etoilesErrant: 3
};
// [v55, PLAN-MONDE.md] le grand monde. HYPOTHÈSE : tous ces nombres (distances en pas ; une case des anciennes îles = 4 pas).
export const MONDE = {
  echelle: 4, bord: 3, vitesse: 4.4, vitesseRodeur: 1.7, vue: 3.4,
  objets: { coffre: 20, defi: 12, errant: 8, piege: 18 }, rodeurs: 18, rodeursMeute: 28,
  etoilesPorte: 5, etoilesPhrase: 10
};
// [v55] le suivi de l'écriture. HYPOTHÈSE : une marche monte à 5 justes sur 6, descend à 1 sur 6.
export const ECRITURE = { journal: 500, fenetre: 6, monte: 5, descend: 1 };
// [v55] ce que fait un ami sur la carte, selon le domaine du boss qu'il était. HYPOTHÈSE.
export const POUVOIRS_AMIS = {
  calcul: { cle: "vite", emoji: "👟", texte: "Tu marches plus vite" }, logique: { cle: "pieges", emoji: "🕸️", texte: "Il sent les pièges" },
  demain: { cle: "coffres", emoji: "🎁", texte: "Il fait briller les coffres" }, lecture: { cle: "vue", emoji: "🔦", texte: "Tu vois plus loin" },
  memoire: { cle: "rodeurs", emoji: "👁️", texte: "Il voit les rôdeurs de loin" }, ecriture: { cle: "calme", emoji: "🪶", texte: "Les rôdeurs sont plus lents" },
  savoir: { cle: "tresor", emoji: "⭐", texte: "3 étoiles de plus par coffre" }, geometrie: { cle: "phares", emoji: "💡", texte: "Tu vois plus de lumières de boss" }
};
// [v51] ennemis qui se promènent, pièges et ciel du jour (PLAN-CARTE.md, étape C3). HYPOTHÈSE : noms, nombres et effets.
export const RODEURS = [["Le raton voleur", "🦝"], ["Le sanglier fou", "🐗"], ["Le petit fantôme", "👻"], ["Le serpent rusé", "🐍"], ["Le masque farceur", "👺"], ["Le gobelin", "👹"]];
export const PIEGES = {
  brouillard: { emoji: "🌫️", titre: "Le brouillard t'a piégé !", sortie: "Tu es sorti du brouillard !", phrase: "piege" },
  toile: { emoji: "🕸️", titre: "Une toile géante !", sortie: "Tu as coupé la toile !", phrase: "piegeToile" },
  sable: { emoji: "⏳", titre: "Des sables mouvants !", sortie: "Tu es sorti du sable !", phrase: "piegeSable" },
  tunnel: { emoji: "🕳️", titre: "Un tunnel secret !", sortie: "Le tunnel t'a emmené ailleurs !", phrase: "piegeTunnel" }
};
export const CIELS = [
  { cle: "etoiles", bonus: true, nom: "Pluie d'étoiles", emoji: "🌠", texte: "Chaque leçon et chaque boss donnent 5 étoiles de plus." },
  { cle: "marchand", bonus: true, nom: "Marchand généreux", emoji: "🧳", texte: "Il t'offre un objet. Choisis !" },
  { cle: "magie", bonus: true, nom: "Vent magique", emoji: "✨", texte: "Une magie est offerte. Choisis !" },
  { cle: "brume", bonus: false, nom: "Brouillard épais", emoji: "🌫️", texte: "Tu vois moins loin." },
  { cle: "enrages", bonus: false, nom: "Boss enragés", emoji: "😡", texte: "Les boss du domaine « {domaine} » ont 2 coups de plus." },
  { cle: "meute", bonus: false, nom: "Meute de rôdeurs", emoji: "🐾", texte: "Il y a plus de rôdeurs sur la carte." }
];
// [v49] magies données par le sensei : une réserve de 3, une par combat, perdue une fois lancée. HYPOTHÈSE : noms et effets.
// Aucune ne donne la bonne réponse.
export const MAGIES = [
  { cle: "feu", nom: "Boule de feu", emoji: "🔥", effet: "−2 coups pour le boss" },
  { cle: "glace", nom: "Mur de glace", emoji: "❄️", effet: "Le boss gèle : sa prochaine attaque est bloquée" },
  { cle: "foudre", nom: "Éclair", emoji: "⚡", effet: "−1 coup, brise son bouclier, +2 énergies" },
  { cle: "vent", nom: "Grand vent", emoji: "🌬️", effet: "Chasse le brouillard. Ton prochain coup compte double" }
];
// [v46] la mission du jour : séries réussies dans des domaines différents ; étoiles si le sac est plein (HYPOTHÈSE)
export const MISSION = { domaines: 3, etoiles: 30 };
// [v46] le jeu du Dojo qui entraîne à chaque spécialité des boss (« M'entraîner pour le battre »)
export const JEU_DE_SPECIALITE = {
  calcul: "calcul", fractions: "fractions", logique: "logique", codage: "codage", "ia-comprendre": "ia-comprendre", "ia-demander": "ia-demander",
  mots: "pieges", vocabulaire: "vocabulaire", memoire: "retiens", orthographe: "orthographe", conjugaison: "infinitifs",
  savoir: "savoir", sciences: "sciences", mesures: "mesures", monnaie: "monnaie"
};
export const REGIONS = [
  { cle: "village", nom: "Village du Dojo", emoji: "🏯", zone: [6, 3, 9, 6], couleur: "#e9dcc0" },
  { cle: "calcul", nom: "Montagne du calcul", emoji: "⛰️", zone: [0, 0, 4, 2], couleur: "#c9b8a0", salle: "calcul", specs: ["calcul", "fractions"], bandeau: ["le bandeau brun", "#7a5230"] },
  { cle: "logique", nom: "Labyrinthe logique", emoji: "🌀", zone: [5, 0, 10, 2], couleur: "#d8c9e6", salle: "logique", specs: ["logique", "codage"], bandeau: ["le bandeau violet", "#6a4fb3"] },
  { cle: "futur", nom: "Ville du futur", emoji: "🏙️", zone: [11, 0, 15, 2], couleur: "#c4dbe8", salle: "demain", specs: ["ia-comprendre", "ia-demander"], bandeau: ["le bandeau argent", "#9aa4ae"] },
  { cle: "lecture", nom: "Forêt de la lecture", emoji: "🌲", zone: [0, 3, 5, 6], couleur: "#b9d6a8", salle: "lecture", specs: ["mots", "vocabulaire"], bandeau: ["le bandeau vert", "#3f9a6b"] },
  { cle: "memoire", nom: "Temple de la mémoire", emoji: "⛩️", zone: [10, 3, 15, 6], couleur: "#f0c9b8", salle: "memoire", specs: ["memoire"], bandeau: ["le bandeau rouge", "#c8402a"] },
  { cle: "ecriture", nom: "Rivière de l'écriture", emoji: "🏞️", zone: [0, 7, 4, 9], couleur: "#b6d3ec", salle: "ecriture", specs: ["orthographe", "conjugaison"], bandeau: ["le bandeau bleu", "#2f6db5"] },
  { cle: "savoirs", nom: "Jardin des savoirs", emoji: "🌻", zone: [5, 7, 10, 9], couleur: "#f2e3a6", salle: "savoir", specs: ["savoir", "sciences"], bandeau: ["le bandeau jaune", "#e0b020"] },
  { cle: "formes", nom: "Ruines des formes", emoji: "🏛️", zone: [11, 7, 15, 9], couleur: "#e2cfa8", salle: "geometrie", specs: ["mesures", "monnaie"], bandeau: ["le bandeau ocre", "#c08a2c"] }
];
// [id, région, niveau, nom, emoji, coup spécial, effet du coup, x, y] ; effets : voir COMBAT.effets
export const MAITRES_ILE = [
  ["m1", "calcul", 4, "Le Bouquetin compteur", "🐐", "la charge des chiffres", "puissant", 1, 1],
  ["m2", "calcul", 7, "Le Yéti des tables", "🦍", "la tempête de multiplications", "brouillard", 3, 0],
  ["m3", "calcul", 11, "L'Aigle des sommets", "🦅", "le piqué des fractions", "puissant", 0, 2],
  ["m4", "logique", 5, "Le Minotaure des suites", "🐂", "le coup de corne logique", "puissant", 6, 1],
  ["m5", "logique", 8, "Le Sphinx aux énigmes", "🦁", "l'énigme foudroyante", "vol", 8, 0],
  ["m6", "logique", 12, "Le Grand Maître du labyrinthe", "🧙", "le mur qui bouge", "bouclier", 10, 2],
  ["m7", "futur", 4, "Le Robot apprenti", "🤖", "le bug surprise", "vol", 12, 1],
  ["m8", "futur", 7, "Le Drone curieux", "🛸", "la pluie de questions", "brouillard", 14, 0],
  ["m9", "futur", 10, "L'Intelligence du néon", "👾", "l'éclair numérique", "puissant", 15, 2],
  ["m10", "lecture", 3, "Le Hibou bibliothécaire", "🦉", "la tornade de pages", "brouillard", 2, 4],
  ["m11", "lecture", 6, "Le Loup des mots piégés", "🐺", "le hurlement des homophones", "vol", 0, 5],
  ["m12", "lecture", 10, "Le Vieux Chêne conteur", "🌳", "la pluie de glands", "puissant", 4, 6],
  ["m13", "memoire", 3, "Le Poisson rouge du bassin", "🐟", "la vague de l'oubli", "vol", 11, 4],
  ["m14", "memoire", 5, "La Grue qui se souvient", "🦢", "le vol des images", "vol", 13, 5],
  ["m15", "memoire", 8, "L'Éléphant du temple", "🐘", "la trompe du souvenir", "puissant", 15, 3],
  ["m16", "ecriture", 5, "La Loutre des accords", "🦦", "le plongeon des accords", "puissant", 1, 8],
  ["m17", "ecriture", 9, "Le Crocodile conjugueur", "🐊", "la mâchoire des temps", "puissant", 3, 9],
  ["m18", "ecriture", 12, "Le Dragon de la rivière", "🐉", "le torrent d'orthographe", "brouillard", 0, 9],
  ["m19", "savoirs", 4, "L'Abeille savante", "🐝", "l'essaim de questions", "brouillard", 6, 8],
  ["m20", "savoirs", 8, "La Tortue centenaire", "🐢", "la carapace du savoir", "bouclier", 8, 9],
  ["m21", "savoirs", 11, "Le Paon des sciences", "🦚", "l'éventail des planètes", "soin", 10, 7],
  ["m22", "formes", 3, "Le Scarabée doré", "🪲", "la roue de monnaie", "bouclier", 12, 8],
  ["m23", "formes", 6, "Le Golem d'équerre", "🗿", "l'avalanche de cubes", "puissant", 14, 7],
  ["m24", "formes", 9, "La Momie des mesures", "🧟", "les bandelettes de mètres", "bouclier", 15, 9]
].map(([id, region, niveau, nom, emoji, special, effet, x, y]) => ({ id, region, niveau, nom, emoji, special, effet, x, y }));

// [v45, Arnaud 2026-12-23] « un nouveau boss encore plus fort le remplace » : le 2e puis le 3e boss de chaque case.
// HYPOTHÈSE : noms, dessins et coups spéciaux. [nom, emoji, coup spécial, effet]
export const BOSS_SUIVANTS = {
  m1: [["Le Buffle des retenues", "🐃", "le souffle des naseaux", "brouillard"], ["L'Ogre des mille nombres", "👹", "le gourdin géant", "bouclier"]],
  m2: [["Le Rhinocéros multiplicateur", "🦏", "la corne des produits", "puissant"], ["Le Géant des neiges", "☃️", "le froid qui répare", "soin"]],
  m3: [["La Chimère des parts", "🐲", "le vol des parts", "vol"], ["Le Phénix des fractions", "🔥", "la renaissance", "soin"]],
  m4: [["Le Cerf aux mille chemins", "🦌", "les bois emmêlés", "brouillard"], ["Le Labyrinthe vivant", "🌀", "le tourbillon des murs", "vol"]],
  m5: [["Le Renard aux devinettes", "🦊", "la cape de fumée", "brouillard"], ["Le Pharaon des énigmes", "🤴", "la potion du Nil", "soin"]],
  m6: [["Le Génie du hasard", "🧞", "le vœu inversé", "vol"], ["Le Roi des échecs", "👑", "l'échec et mat", "puissant"]],
  m7: [["Le Robot gardien", "🦾", "le poing d'acier", "puissant"], ["Le Satellite géant", "🛰️", "le rayon brouilleur", "brouillard"]],
  m8: [["Le Visiteur des étoiles", "👽", "le rayon aspirant", "vol"], ["La Fusée noire", "🚀", "le décollage brûlant", "puissant"]],
  m9: [["Le Cerveau des machines", "🧠", "la mise à jour", "soin"], ["Le Maître des hologrammes", "🎭", "la copie parfaite", "bouclier"]],
  m10: [["La Chauve-souris des contes", "🦇", "le cri de minuit", "vol"], ["Le Vampire des phrases", "🧛", "la morsure des mots", "soin"]],
  m11: [["L'Ours des phrases", "🐻", "la patte d'ours", "puissant"], ["Le Troll des mots piégés", "👺", "le masque de bois", "bouclier"]],
  m12: [["L'Esprit de la forêt", "🧚", "la rosée magique", "soin"], ["Le Champignon géant", "🍄", "le nuage de spores", "brouillard"]],
  m13: [["Le Poisson-globe", "🐡", "les piquants", "bouclier"], ["Le Requin de l'oubli", "🦈", "la grande mâchoire", "puissant"]],
  m14: [["Le Flamant aux cent images", "🦩", "les plumes en éventail", "bouclier"], ["Le Perroquet des échos", "🦜", "l'écho qui soigne", "soin"]],
  m15: [["L'Hippopotame du lac sacré", "🦛", "le bain de boue", "soin"], ["Le Fantôme des souvenirs", "👻", "la brume blanche", "brouillard"]],
  m16: [["Le Castor des mots", "🦫", "le barrage de bois", "bouclier"], ["La Pieuvre des accords", "🐙", "les huit tentacules", "vol"]],
  m17: [["Le Tyrannosaure des verbes", "🦖", "le rugissement", "vol"], ["Le Long-Cou du futur", "🦕", "la queue qui balaie", "brouillard"]],
  m18: [["Le Serpent de mer", "🐍", "l'étreinte du serpent", "vol"], ["Le Roi des tempêtes", "🔱", "la vague géante", "puissant"]],
  m19: [["Le Scorpion curieux", "🦂", "le dard voleur", "vol"], ["L'Araignée du savoir", "🕷️", "le cocon de soie", "bouclier"]],
  m20: [["Le Lézard des siècles", "🦎", "la queue qui repousse", "soin"], ["Le Volcan endormi", "🌋", "la pluie de lave", "puissant"]],
  m21: [["L'Astronaute perdu", "🧑‍🚀", "la poussière de lune", "brouillard"], ["Le Soleil noir", "🌚", "l'éclipse", "vol"]],
  m22: [["Le Crabe aux pièces", "🦀", "la pince voleuse", "vol"], ["Le Pirate au trésor", "🏴‍☠️", "le coup de canon", "puissant"]],
  m23: [["L'Homme de brique", "🧱", "le mur de briques", "bouclier"], ["Le Géant de fer", "⚙️", "l'engrenage voleur", "vol"]],
  m24: [["Le Squelette arpenteur", "💀", "la pluie d'os", "puissant"], ["Le Seigneur du temps", "⏳", "le sablier retourné", "soin"]]
};

// [v41, maquette Combat] coups, énergie et coups spéciaux. HYPOTHÈSE : tous ces nombres.
export const COMBAT = {
  energieMax: 5, energiePerdue: 2,       // [v45] une erreur coûte 2 énergies ; seul le vol d'énergie du boss la vide
  comboBonus: 3,                          // toutes les 3 bonnes réponses d'affilée : un coup de plus
  // [v50] le combat en deux temps. HYPOTHÈSE : tous ces nombres.
  attaquesDeSuite: 2,                     // le boss attaque après 2 coups du ninja, ou tout de suite après un coup raté
  defenses: [
    { cle: "esquive", nom: "Esquiver", emoji: "🌀", niveaux: -2, texte: "question plus facile" },
    { cle: "parer", nom: "Parer", emoji: "🛡️", niveaux: 0, energie: 2, texte: "+2 énergies" },
    { cle: "contre", nom: "Contrer", emoji: "⚔️", niveaux: 2, energie: 1, degats: 1, texte: "écris le mot, tu le touches" }
  ],
  faiblesse: 2,                           // coups de plus quand la magie est le point faible du boss
  clone: 3, eclair: 3,                    // coups réussis où le clone frappe avec lui ; énergies des bottes d'éclair
  specialTous: 2,                         // le boss prépare son coup spécial une attaque sur 2
  viesSpecial: 2,                         // son coup « puissant » coûte 2 vies s'il touche
  specialColere: 1,                       // [v45] 3e boss, à la moitié de sa vie : coup spécial à chaque attaque
  soin: 2,                                // coups regagnés par un boss qui se soigne
  puissant: { energie: 2, degats: 2, niveaux: 2 }, // coup puissant du ninja : question 2 niveaux au-dessus
  effets: {
    puissant: { emoji: "💥", texte: "2 vies en moins" },
    bouclier: { emoji: "🛡️", texte: "il bloque ton prochain coup" },
    soin: { emoji: "💚", texte: "il reprend 2 coups" },
    vol: { emoji: "🧲", texte: "il vole ton énergie" },
    brouillard: { emoji: "🌫️", texte: "pas de pouvoir au tour suivant" }
  },
  pouvoirsParCombat: 3,
  speciaux: [
    { cle: "tornade", nom: "Tornade du sabre", emoji: "🌪️", energie: 3, degats: 2 },
    { cle: "dragon", nom: "Frappe du dragon", emoji: "🐲", energie: 5, degats: 3 }
  ]
};

// Répétition espacée (boîtes de Leitner) : jours avant la prochaine révision, par boîte
export const INTERVALLES_JOURS = [1, 2, 4, 7, 14]; // HYPOTHÈSE
export const REVISIONS_PAR_JOUR = 2;               // HYPOTHÈSE

// Réglages de lecture par défaut (modifiables par l'enfant avec « Aa »)
export const REGLAGES_DEFAUT = {
  syl: true, muet: true, bdpq: false, regle: false, large: false,
  taille: 28, fond: "#f7f1e3", vitesse: 0.85, voix: "",
  prenom: "" // saisi dans l'espace parent, gardé seulement sur l'iPad
};
export const FONDS = ["#f7f1e3", "#fbf3c8", "#e3eef8", "#e6f2e3"];

// Thèmes des articles, et questionnaire « J'ai envie d'autre chose » (étape 1 puis étape 2)
// Thèmes décidés par Arnaud le 2026-10-25 ; HYPOTHÈSE : les 6 sujets de chaque thème, à ajuster avec l'enfant.
export const THEMES = [
  // [Arnaud 2026-11-03] les grandes questions de l'enfant, un article de 7 pages par question (6 pour les empires)
  { cle: "questions", nom: "Grandes questions", emoji: "🤔", sujets: [
    ["La naissance de la Terre", "🌍"], ["La naissance des volcans", "🌋"], ["La naissance de l'Univers", "💥"],
    ["La naissance du Soleil", "☀️"], ["Les galaxies", "🌌"], ["Les atomes", "⚛️"],
    ["Le tableau de Mendeleïev", "🧪"], ["Les grands empires", "👑"], ["La vie sur Terre", "🦠"], ["L'évolution de l'homme", "🦍"]] },
  { cle: "animaux", nom: "Animaux", emoji: "🐾", sujets: [
    ["Les requins", "🦈"], ["Les félins", "🐆"], ["Les insectes", "🐜"],
    ["Les oiseaux", "🦅"], ["Les serpents", "🐍"], ["Les animaux de la ferme", "🐄"]] },
  { cle: "sciences", nom: "Sciences", emoji: "🔬", sujets: [
    ["Les expériences", "🧪"], ["L'électricité", "⚡"], ["Les aimants", "🧲"],
    ["L'eau", "💧"], ["La lumière et les couleurs", "🌈"], ["Les microbes", "🦠"]] },
  { cle: "espace", nom: "Espace", emoji: "🪐", sujets: [
    ["Les planètes", "🪐"], ["Les astronautes", "👩‍🚀"], ["Les étoiles", "⭐"],
    ["Les fusées", "🚀"], ["Les trous noirs", "🕳️"], ["La Lune", "🌙"]] },
  { cle: "nature", nom: "Nature et Terre", emoji: "🌋", sujets: [
    ["Les volcans", "🌋"], ["Les orages", "⛈️"], ["Les océans", "🌊"],
    ["Les forêts", "🌳"], ["Les déserts", "🏜️"], ["Les tremblements de terre", "🌍"]] },
  { cle: "histoire", nom: "Histoire", emoji: "🏰", sujets: [
    ["Les chevaliers", "⚔️"], ["Les pyramides", "🏺"], ["Les pirates", "🏴‍☠️"],
    ["Les Vikings", "🛡️"], ["La préhistoire", "🔥"], ["Les Romains", "🏛️"]] },
  { cle: "geographie", nom: "Géographie", emoji: "🗺️", sujets: [
    ["Les pays du monde", "🌍"], ["Les montagnes", "⛰️"], ["Les fleuves", "🏞️"],
    ["Les capitales", "🏙️"], ["Les drapeaux", "🚩"], ["Les îles", "🏝️"]] },
  { cle: "corps", nom: "Corps humain", emoji: "🫀", sujets: [
    ["Le cœur", "❤️"], ["Le cerveau", "🧠"], ["Le squelette", "🦴"],
    ["Les dents", "🦷"], ["Les muscles", "💪"], ["Le sommeil", "😴"]] },
  { cle: "futur", nom: "Le futur", emoji: "🔮", sujets: [
    ["Les robots", "🤖"], ["Les voitures du futur", "🚗"], ["Vivre sur Mars", "🔴"],
    ["Les villes du futur", "🏙️"], ["Les métiers du futur", "👩‍🔬"], ["L'énergie de demain", "☀️"]] },
  { cle: "inventions", nom: "Les inventions", emoji: "🛠️", sujets: [
    ["La roue", "⚙️"], ["L'avion", "✈️"], ["Le téléphone", "📱"],
    ["L'ordinateur", "💻"], ["Le train", "🚂"], ["Les inventions d'enfants", "🧒"]] },
  // [Arnaud 2026-11-16] « une nouvelle section de lecture sur les échecs : comment battre un niveau de 450, puis 500, etc. »
  { cle: "echecs", nom: "Les échecs", emoji: "♟️", sujets: [
    ["Battre un joueur de 450", "🛡️"], ["Battre un joueur de 500", "👀"], ["Battre un joueur de 550", "🏁"],
    ["Battre un joueur de 600", "🍴"], ["Battre un joueur de 650", "📌"], ["Battre un joueur de 700", "👑"]] },
  // [Arnaud 2026-11-22] feuilleton du monde des ninjas, chapitres de 7 pages au plus ; chaque chapitre annonce un duel du Dojo
  { cle: "ninja", nom: "La Voie du Ninja", emoji: "🥷", sujets: [
    ["Le dojo de Maître Kazé", "🏯"], ["Le singe farceur", "🐒"], ["La forêt de bambous", "🎋"],
    // v33 : un chapitre de plus à chaque maître battu sur le parcours (format court)
    ["Le Serpent de jade", "🐍"], ["Le Gardien de pierre", "🗿"], ["Le Renard des bambous", "🦊"],
    ["Le Ninja de l'Ombre", "🥷"], ["La Chouette du temple", "🦉"], ["Le Dragon de la montagne", "🐉"]] }
];
// anciens noms de thèmes, pour les articles déjà importés
export const ANCIENS_THEMES = { univers: "espace", machines: "inventions" };

/* ---------- Mémoire et Mathématique : des étoiles, pas d'argent de poche [Arnaud] ---------- */
// [Arnaud 2026-10-26] le niveau de chaque jeu suit la réussite ; les étoiles débloquent de nouveaux jeux.

export const ETOILES_PAR_REPONSE = 1;  // HYPOTHÈSE : bonne réponse, mot révisé, paire trouvée, manche réussie

// HYPOTHÈSE : après une série, réussite ≥ 75 % → niveau suivant et une vie [v43 : 80 % avant, une seule règle pour tous les jeux] ; < 50 % deux séries de suite → niveau précédent
export const REGLES_NIVEAU = { monte: 0.75, descend: 0.5, echecsPourDescendre: 2 };

// [Arnaud 2026-12-22, refonte v2, SPEC §15] Le Dojo en 8 domaines (« plus de domaines comme avant ») : ils remplacent les 16 salles.
// « jeux » : ids de JEUX ; « liens » : autres écrans ouverts depuis le domaine (lire un article) ; « duel » : le duel des tables
// y figure ; un domaine sans rien affiche « Bientôt ». HYPOTHÈSE : le classement des jeux dans les domaines.
export const SALLES = [
  { cle: "lecture", nom: "Lecture", emoji: "📚", desc: "Articles, mots piégés, vocabulaire", jeux: ["pieges", "vocabulaire", "definitions", "alphabet", "consignes"],
    liens: [{ route: "envies", emoji: "📖", nom: "Lire un article", desc: "Articles, échecs, feuilleton du ninja" }] },
  { cle: "ecriture", nom: "Écriture", emoji: "✏️", desc: "Orthographe, conjugaison", jeux: ["orthographe", "infinitifs"] },
  { cle: "calcul", nom: "Calcul et algèbre", emoji: "✖️", desc: "Calcul, tables, fractions", jeux: ["calcul", "tables", "partages", "fractions", "problemes", "lire-nombres", "ranger"], duel: true },
  { cle: "geometrie", nom: "Géométrie et mesures", emoji: "📏", desc: "Formes, mesures, monnaie", jeux: ["formes", "mesures", "monnaie"] },
  { cle: "logique", nom: "Logique et codage", emoji: "🧭", desc: "Suites, énigmes, flèches", jeux: ["logique", "codage"] },
  { cle: "memoire", nom: "Mémoire et concentration", emoji: "🃏", desc: "Paires, Simon, retiens", jeux: ["reviser", "paires", "retiens", "ecoute", "change", "simon"] },
  { cle: "savoir", nom: "Savoir et sciences", emoji: "🌍", desc: "Le monde, le corps, les planètes", jeux: ["savoir", "sciences"] },
  { cle: "demain", nom: "Le monde de demain", emoji: "🤖", desc: "Comprendre une IA, bien demander", jeux: ["ia-comprendre", "ia-demander"], assistant: true }
];
// [Arnaud 2026-12-22] l'assistant IA se débloquera avec un niveau en lecture et en écriture, puis l'accord d'un parent (plus tard)
export const ASSISTANT_IA = { lecture: 8, ecriture: 8 }; // HYPOTHÈSE : niveau 8 (maquette)
// niveau le plus haut affiché pour un domaine (les niveaux 11 et 12 arrivent plus tard)
export const NIVEAU_MAX_DOMAINE = 10; // [v43] les jeux s'arrêtent au niveau 10

// [Arnaud 2026-12-22] chaque niveau gagné rapporte des étoiles pour le magasin (une seule fois par niveau et par jeu)
export const ETOILES_PAR_NIVEAU = 5; // HYPOTHÈSE
// [Arnaud 2026-12-22] « s'entraîner pour regagner » : une série réussie au Dojo rend une vie (jusqu'au maximum de vies)
// « réussie » = la réussite qui fait monter le jeu de niveau (REGLES_NIVEAU.monte, 75 % ; 60 % pour les jeux de paires)

// Les jeux. « etoiles » : étoiles qu'il faut avoir gagnées (en tout) pour débloquer le jeu — HYPOTHÈSE.
// « niveaux » : nombre de niveaux (0 = pas de niveau). « regles » : seuils propres au jeu, si besoin.
export const JEUX = [
  { id: "reviser", section: "memoire", titre: "Réviser mes mots", emoji: "🔁", etoiles: 0, niveaux: 0,
    desc: "Les mots de tes articles, juste au moment où tu risques de les oublier." },
  { id: "paires", section: "memoire", titre: "Jeu de paires", emoji: "🃏", etoiles: 0, niveaux: 3, regles: { monte: 0.6, descend: 0.35 },
    desc: "Retourne les cartes et trouve chaque mot avec son image." },
  { id: "retiens", section: "memoire", titre: "Retiens et retrouve", emoji: "🧩", etoiles: 0, niveaux: 5,
    desc: "Regarde bien, puis retrouve tout dans le bon ordre." },
  { id: "ecoute", section: "memoire", titre: "Écoute et retrouve", emoji: "👂", etoiles: 20, niveaux: 5,
    desc: "Écoute sans regarder, puis retrouve dans le bon ordre." },
  { id: "change", section: "memoire", titre: "Qu'est-ce qui a changé ?", emoji: "🔍", etoiles: 50, niveaux: 5,
    desc: "Regarde bien les objets : lequel a disparu ?" },
  { id: "definitions", section: "memoire", titre: "Paires mot et définition", emoji: "📖", etoiles: 90, niveaux: 3, regles: { monte: 0.6, descend: 0.35 },
    desc: "Retrouve chaque mot avec ce qu'il veut dire." },
  { id: "simon", section: "memoire", titre: "Simon des couleurs", emoji: "🌈", etoiles: 140, niveaux: 6,
    desc: "Regarde et écoute la suite de couleurs, puis refais-la." },
  { id: "calcul", section: "maths", titre: "Calcul mental", emoji: "⚡", etoiles: 0, niveaux: 12,
    desc: "Additions, soustractions, tables et divisions." },
  { id: "problemes", section: "maths", titre: "Problèmes de mes articles", emoji: "📰", etoiles: 0, niveaux: 0,
    desc: "Des petits problèmes avec les nombres de tes articles." },
  { id: "lire-nombres", section: "maths", titre: "Lire les nombres", emoji: "🔢", etoiles: 0, niveaux: 4,
    desc: "Écoute ou lis un nombre, et trouve comment il s'écrit." },
  { id: "ranger", section: "maths", titre: "Ranger les nombres", emoji: "📊", etoiles: 30, niveaux: 4,
    desc: "Du plus petit au plus grand, et les suites de nombres." },
  { id: "formes", section: "maths", titre: "Les formes", emoji: "🔷", etoiles: 70, niveaux: 4,
    desc: "Reconnaître les formes, compter leurs côtés et leurs coins." },
  { id: "logique", section: "maths", titre: "Logique", emoji: "🧠", etoiles: 120, niveaux: 6,
    desc: "Suites, intrus, grilles et pyramides de nombres." },
  // [Arnaud 2026-11-11] section Apprendre : infinitifs, divisions, alphabet ; ouverts tout de suite.
  // [Arnaud 2026-11-11] « au moins 10 niveaux » ; on passe au niveau suivant à 75 % (2e essai = ½)
  { id: "infinitifs", section: "apprendre", titre: "Chasse aux infinitifs", emoji: "🎯", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Éclate les bulles des verbes et retrouve leur infinitif." },
  { id: "partages", section: "apprendre", titre: "Atelier des partages", emoji: "🍕", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Partage entre les amis pour comprendre les divisions." },
  { id: "alphabet", section: "apprendre", titre: "Train de l'alphabet", emoji: "🚂", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Les lettres, leur ordre, et ranger les mots." },
  // [Arnaud 2026-11-11] « un module pour apprendre les tables de multiplication de 2 à 9 »
  { id: "tables", section: "apprendre", titre: "La grenouille des tables", emoji: "🐸", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Les tables de 2 à 9 : les paquets, les sauts, puis le calcul." },
  // [Arnaud 2026-11-15] « ajoute un module complémentaire : les grandeurs de mesure et les unités »
  { id: "mesures", section: "apprendre", titre: "L'atelier des mesures", emoji: "📏", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Longueurs, masses, contenances et durées : les unités et les outils." },
  // [Arnaud 2026-12-15, PLAN-DOJO.md étape 4] salle « Lis et fais » : consignes écrites seulement, 10 niveaux
  { id: "consignes", section: "apprendre", titre: "Lis et fais", emoji: "✍️", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Lis la consigne toute seule et fais exactement ce qu'elle dit." },
  // v28+ : les jeux à questions écrites des nouvelles salles (js/banques), 10 niveaux chacun
  { id: "pieges", section: "apprendre", titre: "Les mots piégés", emoji: "🪤", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "a ou à, et ou est, son ou sont : choisis le bon mot." },
  { id: "vocabulaire", section: "apprendre", titre: "Le sens des mots", emoji: "🗝️", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Contraires, synonymes, familles de mots et expressions." },
  { id: "orthographe", section: "apprendre", titre: "L'atelier d'orthographe", emoji: "✏️", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Pluriels, accords et é ou er." },
  { id: "fractions", section: "apprendre", titre: "L'atelier des fractions", emoji: "🍕", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Gâteaux, barres de chocolat et parts : les fractions." },
  { id: "monnaie", section: "apprendre", titre: "La boutique", emoji: "🪙", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Compter les pièces, payer et rendre la monnaie." },
  { id: "codage", section: "apprendre", titre: "Le chemin du ninja", emoji: "🧭", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Suis les flèches, trouve le bon chemin, évite les rochers." },
  { id: "savoir", section: "apprendre", titre: "Le grand quiz du monde", emoji: "🌍", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Pays, capitales, animaux et histoire." },
  { id: "sciences", section: "apprendre", titre: "Le laboratoire", emoji: "🔬", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Le corps, les planètes, l'eau, les plantes et les animaux." },
  // [Arnaud 2026-12-22, v38] le monde de demain : comprendre une IA et bien lui demander
  { id: "ia-comprendre", section: "apprendre", titre: "Comprendre une IA", emoji: "🤖", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Ce qu'une IA sait faire, comment elle a appris, et quand il faut vérifier." },
  { id: "ia-demander", section: "apprendre", titre: "Bien demander", emoji: "💬", etoiles: 0, niveaux: 10, regles: { monte: 0.75 },
    desc: "Choisis la demande la plus claire pour qu'une IA t'aide vraiment." }
];

// Calcul mental : série de 10 calculs ; niveaux (HYPOTHÈSE)
export const CALCULS_PAR_SERIE = 10;
// [Arnaud 2026-11-03] trop facile : on démarre à 20, avec des retenues, des divisions et des calculs en deux étapes
const TOUTES_LES_TABLES = [2, 3, 4, 5, 6, 7, 8, 9];
export const NIVEAUX_CALCUL = [
  { titre: "Additions et soustractions jusqu'à 20", op: "+-", max: 20 },
  { titre: "Additions avec retenue jusqu'à 100", op: "+", max: 100 },
  { titre: "Soustractions avec retenue jusqu'à 100", op: "-", max: 100 },
  { titre: "Doubles et moitiés jusqu'à 100", op: "double", max: 50 },
  { titre: "Tables de 2, 3, 4 et 5", op: "x", tables: [2, 3, 4, 5] },
  { titre: "Toutes les tables", op: "x", tables: TOUTES_LES_TABLES },
  { titre: "Divisions : tables de 2, 5 et 10", op: ":", tables: [2, 5, 10] },
  { titre: "Divisions : toutes les tables", op: ":", tables: TOUTES_LES_TABLES },
  { titre: "Le nombre qui manque", op: "?", tables: TOUTES_LES_TABLES, max: 100 },
  { titre: "Additions et soustractions jusqu'à 1000", op: "+-", max: 1000 },
  { titre: "Multiplier un grand nombre", op: "x2", tables: TOUTES_LES_TABLES },
  { titre: "Calculs en deux étapes", op: "2etapes", tables: TOUTES_LES_TABLES }
];

// Lire et ranger les nombres : plus grand nombre par niveau (HYPOTHÈSE)
export const NOMBRES_PAR_NIVEAU = [20, 100, 1000, 10000];
export const QUESTIONS_PAR_SERIE = 8;

// Paires : nombre de paires par niveau ; paires mot et définition (HYPOTHÈSE)
export const PAIRES_PAR_NIVEAU = [4, 6, 8];
export const DEFINITIONS_PAR_NIVEAU = [3, 4, 5];

// Retiens et retrouve, écoute et retrouve : images (dites à voix haute) ; nombre d'éléments par niveau (HYPOTHÈSE)
export const IMAGES_MEMOIRE = [
  ["caméléon", "🦎"], ["lune", "🌙"], ["cœur", "❤️"], ["fusée", "🚀"], ["serpent", "🐍"],
  ["volcan", "🌋"], ["requin", "🦈"], ["étoile", "⭐"], ["arbre", "🌳"], ["pomme", "🍎"]
];
export const RETIENS_PAR_NIVEAU = [3, 4, 5, 6, 7];
export const ECOUTE_PAR_NIVEAU = [2, 3, 4, 5, 6];
export const MANCHES = 5;

// Qu'est-ce qui a changé ? : objets ; nombre d'objets par niveau ; à partir du niveau 3, les objets changent de place
export const OBJETS = ["🎈", "🧸", "⚽", "📚", "✏️", "🔑", "🎁", "🕰️", "🍎", "🚗", "🐶", "🌻", "🎸", "🧦", "🍪", "🪁"];
export const CHANGE_PAR_NIVEAU = [4, 5, 6, 8, 10];

// Simon des couleurs : longueur de la première suite = niveau + 1 ; vitesse (ms par couleur) par niveau
export const SIMON_COULEURS = [["rouge", "#e74c3c"], ["bleu", "#2f80ed"], ["vert", "#27ae60"], ["jaune", "#f2c94c"]];
export const SIMON_VITESSE = [900, 800, 700, 620, 550, 480];

// Les formes (nom dit à voix haute, nombre de côtés ; 0 = rond)
export const FORMES = [
  ["cercle", "0"], ["carré", "4"], ["triangle", "3"], ["rectangle", "4"],
  ["losange", "4"], ["pentagone", "5"], ["hexagone", "6"], ["ovale", "0"]
];

/* ---------- Apprendre [Arnaud 2026-11-11] ---------- */
// Les mots entre crochets ["mot", "…"] sont enregistrés avec la voix naturelle (outils/voix.py).
// Ce qu'on demande à chaque niveau est décrit dans js/ecrans/apprendre.js (HYPOTHÈSE).

// Chasse aux infinitifs : verbes en -er (leurs formes en -é et -e sont enregistrées aussi), autres verbes,
// mots qui ne sont pas des verbes, et pièges qui finissent comme un infinitif
export const VERBES_ER = [
  ["manger", "🍽️"], ["jouer", "⚽"], ["chanter", "🎤"], ["danser", "💃"], ["sauter", "🦘"], ["nager", "🏊"],
  ["dessiner", "🎨"], ["regarder", "👀"], ["marcher", "🚶"], ["parler", "🗣️"], ["cuisiner", "🍳"], ["grimper", "🧗"]
];
export const VERBES_AUTRES = [
  ["finir", "🏁"], ["dormir", "😴"], ["courir", "🏃"], ["lire", "📖"], ["écrire", "✏️"], ["prendre", "✋"],
  ["voir", "🔭"], ["boire", "🥤"], ["rire", "😂"], ["partir", "🧳"], ["grandir", "🌱"], ["vendre", "🏷️"],
  ["être", "🙂"], ["avoir", "🎒"], ["aller", "➡️"], ["faire", "🛠️"], ["pouvoir", "💪"], ["savoir", "🧠"],
  ["venir", "👋"], ["mettre", "🧦"], ["vouloir", "🙏"]
];
export const PAS_VERBES = [
  ["maison", "🏠"], ["chat", "🐱"], ["vélo", "🚲"], ["joli", "🌸"], ["soleil", "☀️"], ["gâteau", "🎂"],
  ["rapide", "💨"], ["ballon", "🎈"], ["chien", "🐶"], ["grand", "🦒"], ["table", "🪑"], ["fleur", "🌼"]
];
export const PIEGES_VERBES = [
  ["hiver", "❄️"], ["rocher", "🪨"], ["cahier", "📓"], ["soir", "🌙"], ["miroir", "🪞"], ["plaisir", "😊"],
  ["panier", "🧺"], ["noir", "⚫"], ["papier", "📄"], ["fermier", "👨‍🌾"]
];
// [forme conjuguée, infinitif] : verbes en -er, puis en -ir, -re, -oir, puis les plus difficiles
export const CONJUGUES_ER = [
  ["il mange", "manger"], ["tu joues", "jouer"], ["nous chantons", "chanter"], ["elle danse", "danser"],
  ["vous sautez", "sauter"], ["je dessine", "dessiner"], ["ils nagent", "nager"], ["tu regardes", "regarder"]
];
export const CONJUGUES = [
  ["elle finit", "finir"], ["je dors", "dormir"], ["ils courent", "courir"], ["vous lisez", "lire"],
  ["il prend", "prendre"], ["je bois", "boire"], ["tu vois", "voir"], ["elle écrit", "écrire"],
  ["nous grandissons", "grandir"], ["il part", "partir"], ["tu ris", "rire"], ["ils vendent", "vendre"]
];
export const CONJUGUES_DIFFICILES = [
  ["nous allons", "aller"], ["je vais", "aller"], ["ils sont", "être"], ["vous êtes", "être"], ["tu as", "avoir"],
  ["elles ont", "avoir"], ["il fait", "faire"], ["vous faites", "faire"], ["il peut", "pouvoir"], ["je sais", "savoir"],
  ["ils viennent", "venir"], ["il met", "mettre"], ["nous voulons", "vouloir"]
];
// phrases à compléter : -er, -é ou -e (le mot à trouver est dans la phrase)
export const PHRASES_A_TROU = [
  ["Je vais manger une pomme.", "manger"], ["J'ai mangé une pomme.", "mangé"], ["Il mange une pomme.", "mange"],
  ["Tu veux jouer au ballon ?", "jouer"], ["Nous avons joué au ballon.", "joué"], ["Elle aime chanter.", "chanter"],
  ["Hier, j'ai chanté.", "chanté"], ["Il faut sauter très haut.", "sauter"], ["Le chat a sauté sur le lit.", "sauté"],
  ["Je vais nager dans la mer.", "nager"], ["Elle a nagé longtemps.", "nagé"], ["Tu peux dessiner un volcan.", "dessiner"],
  ["Mon frère a dessiné une fusée.", "dessiné"], ["On va danser ce soir.", "danser"], ["Ils ont dansé toute la nuit.", "dansé"],
  ["Je regarde les étoiles.", "regarde"], ["Il faut regarder à gauche.", "regarder"], ["Le bébé marche tout seul.", "marche"]
];

// Atelier des partages : amis et objets à partager ; 10 niveaux (HYPOTHÈSE).
// « partager » : on distribue soi-même (nombre d'amis, part de chacun) ; « diviser » : divisions des tables ;
// « problemes » : petits problèmes et divisions avec reste
export const AMIS = ["🐻", "🐰", "🦊", "🐸", "🐼", "🐯"];
export const A_PARTAGER = ["🍬", "🍓", "🍪", "🌰", "🍒", "🧁"];
const TABLES_PARTAGE = [2, 3, 4, 5, 6, 7, 8, 9];
export const PARTAGES_PAR_NIVEAU = [
  { sorte: "partager", amis: [2, 2], parts: [2, 5] },
  { sorte: "partager", amis: [3, 3], parts: [2, 5] },
  { sorte: "partager", amis: [2, 5], parts: [2, 6] },
  { sorte: "diviser", tables: [2, 5, 10], parts: [2, 10] },
  { sorte: "diviser", tables: [3, 4], parts: [2, 10] },
  { sorte: "diviser", tables: [6, 7, 8, 9], parts: [2, 10] },
  { sorte: "diviser", tables: [...TABLES_PARTAGE, 10], parts: [2, 10] },
  { sorte: "partager", amis: [3, 5], parts: [2, 4], reste: true },
  { sorte: "diviser", tables: TABLES_PARTAGE, parts: [2, 9], reste: true },
  { sorte: "problemes", tables: TABLES_PARTAGE, parts: [2, 9], reste: true }
];
// petits problèmes : « Il y a » + nombre + texte (le nombre du texte est le diviseur)
export const PROBLEMES_PARTAGE = [
  ["roues. Une voiture a 4 roues. Combien de voitures ?", "🚗"],
  ["pattes. Un chat a 4 pattes. Combien de chats ?", "🐱"],
  ["pattes. Une araignée a 8 pattes. Combien d'araignées ?", "🕷️"],
  ["œufs. Une boîte contient 6 œufs. Combien de boîtes ?", "🥚"],
  ["élèves. On fait des équipes de 5. Combien d'équipes ?", "🧒"],
  ["jours. Une semaine a 7 jours. Combien de semaines ?", "📅"],
  ["chaussettes. Une paire, c'est 2 chaussettes. Combien de paires ?", "🧦"],
  ["bonbons, à partager entre 3 amis. Combien pour chacun ?", "🍬"]
];

// La grenouille des tables : la ou les tables de chaque niveau (HYPOTHÈSE) ; au niveau 10, toutes les tables
// et le nombre qui manque. On multiplie par 1 à 10.
export const TABLES_PAR_NIVEAU = [[2], [5], [3], [4], [2, 3, 4, 5], [6], [7], [8], [9], [2, 3, 4, 5, 6, 7, 8, 9]];

// L'atelier des mesures : 10 niveaux (HYPOTHÈSE), décrits dans js/ecrans/apprendre.js.
// Unités : [nom dit à voix haute, symbole] ; pour 1, on dit « un mètre », « une heure »…
export const UNITES = [
  ["millimètres", "mm"], ["centimètres", "cm"], ["mètres", "m"], ["kilomètres", "km"], ["grammes", "g"], ["kilogrammes", "kg"],
  ["millilitres", "mL"], ["centilitres", "cL"], ["litres", "L"], ["secondes", "s"], ["minutes", "min"], ["heures", "h"]
];
export const UNE_UNITE = [
  ["un millimètre", "mm"], ["un centimètre", "cm"], ["un mètre", "m"], ["un kilomètre", "km"], ["un gramme", "g"], ["un kilogramme", "kg"],
  ["un millilitre", "mL"], ["un centilitre", "cL"], ["un litre", "L"], ["une seconde", "s"], ["une minute", "min"], ["une heure", "h"]
];
// la grandeur de chaque unité, et l'outil qui la mesure : [outil, emoji]
export const GRANDEURS = {
  longueur: { unites: ["cm", "m", "km"], outil: ["la règle", "📏"] },
  masse: { unites: ["g", "kg"], outil: ["la balance", "⚖️"] },
  contenance: { unites: ["mL", "cL", "L"], outil: ["le verre doseur", "🥛"] },
  duree: { unites: ["s", "min", "h"], outil: ["la montre", "⌚"] }
};
// [ce qu'on mesure, "unité|emoji"]
export const A_MESURER = [
  ["la longueur d'un crayon", "cm|✏️"], ["la largeur d'un livre", "cm|📕"], ["la hauteur d'un arbre", "m|🌳"],
  ["la longueur de la piscine", "m|🏊"], ["le chemin jusqu'à la ville voisine", "km|🏙️"], ["la longueur d'une course à vélo", "km|🚴"],
  ["la masse d'une pomme", "g|🍎"], ["la masse d'une lettre", "g|✉️"], ["la masse d'un chien", "kg|🐶"], ["la masse d'un sac de pommes de terre", "kg|🥔"],
  ["l'eau d'une cuillère de sirop", "mL|🥄"], ["l'eau d'un verre", "cL|🥤"], ["l'eau du bain", "L|🛁"], ["le lait d'une grande bouteille", "L|🥛"],
  ["le temps pour taper dans les mains", "s|👏"], ["la durée de la récréation", "min|⏰"], ["la durée d'une nuit", "h|🌙"], ["la durée d'un film", "h|🎬"]
];
// est-ce que ça a du sens ? [début de la phrase, "nombre unité|emoji"]
export const MESURES_DU_QUOTIDIEN = [
  ["Une baguette de pain mesure", "70 cm|🥖"], ["Un crayon mesure", "15 cm|✏️"], ["La porte de la classe mesure", "2 m|🚪"],
  ["Un bus mesure", "12 m|🚌"], ["La route jusqu'à la ville voisine mesure", "8 km|🛣️"], ["Une pomme pèse", "150 g|🍎"],
  ["Un chat pèse", "4 kg|🐱"], ["Un papa pèse", "80 kg|🧔"], ["Une bouteille d'eau contient", "1 L|🍶"], ["Un verre contient", "20 cL|🥤"],
  ["Une cuillère contient", "5 mL|🥄"], ["Un seau contient", "10 L|🪣"], ["La récréation dure", "15 min|⏰"], ["Une nuit dure", "10 h|🌙"],
  ["Se brosser les dents dure", "2 min|🪥"], ["Un éternuement dure", "1 s|🤧"]
];
// conversions : [grande unité, petite unité, combien de petites dans une grande]
export const CONVERSIONS = {
  longueur: [["m", "cm", 100], ["km", "m", 1000]],
  masse: [["kg", "g", 1000]],
  contenance: [["L", "cL", 100], ["L", "mL", 1000]],
  duree: [["h", "min", 60], ["min", "s", 60]]
};
// petits problèmes : [énoncé, "bonne réponse|fausse|fausse|fausse"]
export const PROBLEMES_MESURE = [
  ["Une ficelle mesure 1 mètre. On en coupe 30 centimètres. Combien en reste-t-il ?", "70 cm|130 cm|60 cm|7 cm"],
  ["Un sac pèse 2 kilos et un autre pèse 500 grammes. Combien pèsent les deux ensemble ?", "2 500 g|502 g|2 050 g|7 kg"],
  ["Le film commence à 14 heures et dure 2 heures. À quelle heure finit-il ?", "16 h|12 h|15 h|18 h"],
  ["Une bouteille contient 1 litre. On remplit des verres de 25 centilitres. Combien de verres ?", "4|25|10|2"],
  ["La récréation dure 15 minutes. Il y en a 2 par jour. Combien de minutes en tout ?", "30 min|17 min|90 min|15 min"],
  ["Une course fait 3 kilomètres. Combien de mètres ?", "3 000 m|300 m|30 m|3 m"],
  ["Une pomme pèse 100 grammes. Combien pèsent 10 pommes ?", "1 kg|100 g|10 kg|110 g"],
  ["Tom mesure 1 mètre 30. Sa sœur mesure 1 mètre 10. Combien Tom a-t-il de plus ?", "20 cm|40 cm|1 m|2 m"],
  ["On joue une heure, puis on lit 30 minutes. Combien de minutes en tout ?", "90 min|130 min|31 min|60 min"],
  ["Un seau contient 10 litres. On en verse 3 litres. Combien en reste-t-il ?", "7 L|13 L|3 L|70 L"],
  ["Un gâteau cuit 45 minutes. Il est au four depuis 30 minutes. Combien de minutes encore ?", "15 min|75 min|30 min|60 min"],
  ["Un chat pèse 4 kilos. Le chien pèse 3 fois plus. Combien pèse le chien ?", "12 kg|7 kg|43 kg|1 kg"]
];

// Le Dojo [Arnaud 2026-11-22] : duels au sabre des tables de multiplication, ceintures.
// HYPOTHÈSE : points de vie de l'adversaire, combo, part de révision. Décidé : maîtrisé après 3 réussites sur des jours différents.
export const DOJO = { pvAdversaire: 8, combo: 3, reussitesPourMaitriser: 3 };
// [Arnaud 2026-12-23] « il faut toutes les tables et les niveaux aussi » : toutes les tables sont ouvertes, chacune à 3 niveaux.
// HYPOTHÈSE : le contenu des 3 niveaux ; un niveau est réussi avec 75 % de bonnes réponses (REGLES_NIVEAU.monte)
export const NIVEAUX_DUEL = [
  { nom: "Je choisis", exemple: "4 réponses" },
  { nom: "Je calcule", exemple: "7 × 8 = ?" },
  { nom: "Je cherche", exemple: "7 × ? = 56" }
];
// HYPOTHÈSE : ordre des tables et adversaires ; nom : [dit à voix haute, couleur], adversaire : [nom, emoji]
export const CEINTURES = [
  { nom: ["la ceinture blanche", "#fbfbf7"], tables: [2], adversaire: ["le mannequin de bois", "🪵"] },
  { nom: ["la ceinture jaune", "#f7d532"], tables: [5], adversaire: ["le singe farceur", "🐒"] },
  { nom: ["la ceinture orange", "#f29b38"], tables: [3], adversaire: ["le renard des bambous", "🦊"] },
  { nom: ["la ceinture verte", "#4caf50"], tables: [4], adversaire: ["le serpent de jade", "🐍"] },
  { nom: ["la ceinture bleue", "#2f7fd8"], tables: [6], adversaire: ["le ninja de l'Ombre", "🥷"] },
  { nom: ["la ceinture marron", "#8d5a3b"], tables: [7], adversaire: ["le gardien de pierre du pont", "🗿"] },
  { nom: ["la ceinture noire", "#222222"], tables: [8, 9], adversaire: ["le dragon de la montagne", "🐉"] }
];

// Train de l'alphabet : [nom de la lettre dit à voix haute, lettre]
export const LETTRES = [
  ["a", "A"], ["bé", "B"], ["cé", "C"], ["dé", "D"], ["e", "E"], ["effe", "F"], ["gé", "G"], ["ache", "H"], ["i", "I"],
  ["ji", "J"], ["ka", "K"], ["elle", "L"], ["emme", "M"], ["enne", "N"], ["o", "O"], ["pé", "P"], ["ku", "Q"], ["erre", "R"],
  ["esse", "S"], ["té", "T"], ["u", "U"], ["vé", "V"], ["double vé", "W"], ["ixe", "X"], ["i grec", "Y"], ["zède", "Z"]
];
// lettres qui se ressemblent (en minuscules), proposées ensemble à partir du niveau 2
export const LETTRES_JUMELLES = [["b", "d", "p", "q"], ["m", "n", "u", "h"], ["f", "t", "l", "i"], ["a", "o", "e", "c"]];

// HYPOTHÈSE : badges
export const BADGES = [
  { id: "lecteur", emoji: "📚", titre: "Premier article", desc: "Lire un premier article" },
  { id: "calculateur", emoji: "🧮", titre: "Calculateur", desc: "Finir 10 séries de calcul" },
  { id: "elephant", emoji: "🐘", titre: "Mémoire d'éléphant", desc: "Gagner 5 jeux de paires" },
  { id: "hibou", emoji: "🦉", titre: "Hibou savant", desc: "Réviser 50 mots" },
  { id: "fusee", emoji: "🚀", titre: "Fusée du calcul", desc: "Atteindre le niveau 6 de calcul" },
  { id: "champion", emoji: "🏆", titre: "Champion", desc: "Lire 7 jours de suite" },
  { id: "savant", emoji: "🎓", titre: "Tête bien pleine", desc: "Finir 10 séries dans Apprendre" }
];

export const ANIMATIONS =["flotte", "rebond", "tourne", "zoom", "balance", "aucune"];
