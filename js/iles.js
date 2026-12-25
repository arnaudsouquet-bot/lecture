// [v48, PLAN-CARTE.md étape C4] Les îles : la première (config.js) ne change pas, deux autres s'ajoutent à côté.
// Sur les nouvelles îles, le niveau d'un boss suit celui de l'enfant dans le domaine (voir boss() dans ile.js).
// HYPOTHÈSE : noms, dessins, places, couleurs, coups spéciaux et nombres de boss à battre pour ouvrir une île.
import { ILE, REGIONS, MAITRES_ILE, BOSS_SUIVANTS } from "./config.js";

// domaine → salle du Dojo et spécialités des questions, comme sur la première île
const DOMAINES = Object.fromEntries(REGIONS.filter(r => r.salle).map(r => [r.cle, { salle: r.salle, specs: r.specs }]));
// [domaine, nom, emoji, zone, couleur, bandeau]
const regions = (prefixe, port, liste) => [
  { cle: prefixe + "port", nom: port[0], emoji: port[1], zone: port[2], couleur: port[3] },
  ...liste.map(([domaine, nom, emoji, zone, couleur, bandeau]) => ({ cle: prefixe + domaine, nom, emoji, zone, couleur, ...DOMAINES[domaine], bandeau }))
];

export const ILES = [
  { cle: "maitres", nom: "L'île des maîtres", emoji: "🏝️", requis: 0, depart: ILE.depart, bateau: [9, 6], phrase: "ileTitre", regions: REGIONS },
  { cle: "tempetes", nom: "L'île des tempêtes", emoji: "⛈️", requis: 12, depart: [1, 5], bateau: [0, 6], phrase: "ileTempetes",
    regions: regions("t-", ["Port des tempêtes", "⚓", [0, 4, 2, 6], "#cdbfa6"], [
      ["calcul", "Falaise des éclairs", "⚡", [0, 0, 3, 3], "#b7aecb", ["le bandeau d'éclair", "#f0c419"]],
      ["lecture", "Phare des histoires", "🗼", [4, 0, 8, 3], "#a9c7b5", ["le bandeau du phare", "#d9534f"]],
      ["savoirs", "Lagon des curieux", "🐚", [9, 0, 12, 3], "#e3d3a0", ["le bandeau de nacre", "#e8c9d6"]],
      ["memoire", "Grotte des échos", "🦇", [13, 0, 15, 6], "#d3b3ac", ["le bandeau d'écho", "#8d6e63"]],
      ["logique", "Récif des énigmes", "🐠", [3, 4, 7, 6], "#a8cfd0", ["le bandeau de corail", "#ff7f66"]],
      ["futur", "Port des machines", "⚙️", [8, 4, 12, 6], "#b9c3cd", ["le bandeau d'acier", "#607d8b"]],
      ["ecriture", "Marais de l'encre", "🖋️", [0, 7, 5, 9], "#9fb4d6", ["le bandeau d'encre", "#283593"]],
      ["formes", "Dunes des cristaux", "💎", [6, 7, 15, 9], "#e6cda4", ["le bandeau de cristal", "#4dd0e1"]]
    ]) },
  { cle: "ciel", nom: "L'île du ciel", emoji: "☁️", requis: 40, depart: [7, 9], bateau: [6, 9], phrase: "ileCiel",
    regions: regions("c-", ["Port des nuages", "🎈", [6, 8, 9, 9], "#f3e6c8"], [
      ["futur", "Station des robots", "🛰️", [0, 0, 5, 2], "#c3d4ea", ["le bandeau de comète", "#5c6bc0"]],
      ["savoirs", "Observatoire", "🔭", [6, 0, 9, 3], "#f0dfa8", ["le bandeau de soleil", "#ffb300"]],
      ["logique", "Escalier des énigmes", "🧩", [10, 0, 15, 2], "#dccbee", ["le bandeau de brume", "#b39ddb"]],
      ["memoire", "Lac des souvenirs", "🌙", [0, 3, 5, 5], "#f2cfd6", ["le bandeau de lune", "#cfd8dc"]],
      ["calcul", "Nuages des nombres", "🌩️", [10, 3, 15, 5], "#d6cdbf", ["le bandeau d'orage", "#455a64"]],
      ["lecture", "Bibliothèque des étoiles", "📖", [6, 4, 9, 7], "#c4dfb8", ["le bandeau d'étoile", "#fff176"]],
      ["ecriture", "Arc des mots", "🌈", [0, 6, 5, 9], "#bcdcf2", ["le bandeau arc-en-ciel", "#ec407a"]],
      ["formes", "Palais de cristal", "🏰", [10, 6, 15, 9], "#ead9bd", ["le bandeau d'or", "#ffd54f"]]
    ]) }
];

// une case par ligne : id, région, x, y, puis ses 3 boss [nom, dessin, coup spécial, effet (COMBAT.effets)]
const CASES = {
  tempetes: [
    ["t1", "t-calcul", 0, 2, ["Le Pingouin des sommes", "🐧", "la glissade glacée", "brouillard"], ["Le Bélier des éclairs", "🐏", "la charge d'éclairs", "puissant"], ["Le Titan de l'orage", "🌩️", "le tonnerre qui soigne", "soin"]],
    ["t2", "t-calcul", 3, 2, ["Le Mouflon des moitiés", "🐐", "le coup de cornes", "puissant"], ["Le Faucon des quarts", "🦅", "la serre voleuse", "vol"], ["Le Maître de la foudre", "⚡", "la cage d'éclairs", "bouclier"]],
    ["t3", "t-lecture", 5, 1, ["La Mouette bavarde", "🕊️", "le cri du matin", "vol"], ["Le Gardien du phare", "🧔", "la lampe aveuglante", "brouillard"], ["Le Capitaine des légendes", "🏴‍☠️", "l'abordage", "puissant"]],
    ["t4", "t-lecture", 8, 2, ["Le Homard des homophones", "🦞", "la double pince", "puissant"], ["La Sirène des mots", "🧜", "le chant qui endort", "vol"], ["Le Kraken des histoires", "🦑", "le mur de tentacules", "bouclier"]],
    ["t5", "t-savoirs", 10, 2, ["L'Escargot de mer", "🐌", "la coquille fermée", "bouclier"], ["Le Poisson-lune", "🐡", "le nuage de sable", "brouillard"], ["La Baleine savante", "🐋", "le grand bain", "soin"]],
    ["t6", "t-savoirs", 12, 1, ["La Loutre curieuse", "🦦", "la glissade", "puissant"], ["Le Savant des marées", "🧑‍🔬", "la potion bleue", "soin"], ["Le Roi du lagon", "🔱", "la marée voleuse", "vol"]],
    ["t7", "t-memoire", 14, 1, ["La Chauve-souris de l'écho", "🦇", "l'écho perdu", "vol"], ["Le Crapaud des reflets", "🐸", "la bulle de vase", "bouclier"], ["Le Fantôme de la grotte", "👻", "la brume froide", "brouillard"]],
    ["t8", "t-memoire", 15, 5, ["Le Rat des tunnels", "🐀", "la morsure rapide", "puissant"], ["L'Araignée des échos", "🕷️", "la toile épaisse", "bouclier"], ["Le Monstre des abysses", "👾", "le trou noir", "vol"]],
    ["t9", "t-logique", 4, 5, ["Le Poisson-clown rusé", "🐠", "la cachette", "bouclier"], ["Le Crabe des suites", "🦀", "le pas de côté", "vol"], ["Le Poulpe aux huit pièges", "🐙", "le jet d'encre", "brouillard"]],
    ["t10", "t-logique", 7, 6, ["Le Hérisson de mer", "🦔", "les piquants", "puissant"], ["Le Dauphin des énigmes", "🐬", "le saut qui soigne", "soin"], ["Le Requin stratège", "🦈", "la mâchoire d'acier", "puissant"]],
    ["t11", "t-futur", 9, 5, ["Le Robot soudeur", "🤖", "la gerbe de feu", "puissant"], ["La Grue automatique", "🏗️", "le crochet voleur", "vol"], ["Le Bateau fantôme", "🚢", "la brume du port", "brouillard"]],
    ["t12", "t-futur", 12, 6, ["L'Horloge folle", "⏰", "le retour en arrière", "soin"], ["Le Bras mécanique", "🦾", "le poing géant", "puissant"], ["Le Cyborg des mers", "🦿", "la coque blindée", "bouclier"]],
    ["t13", "t-ecriture", 1, 8, ["Le Héron des virgules", "🦢", "le bec d'encre", "brouillard"], ["Le Castor des accents", "🦫", "le barrage", "bouclier"], ["La Sorcière du marais", "🧙‍♀️", "la potion verte", "soin"]],
    ["t14", "t-ecriture", 4, 9, ["Le Papillon des accords", "🦋", "le vol en zigzag", "vol"], ["L'Alligator des verbes", "🐊", "le claquement", "puissant"], ["Le Monstre d'encre", "🖤", "la tache noire", "brouillard"]],
    ["t15", "t-formes", 8, 8, ["Le Chameau géomètre", "🐫", "la tempête de sable", "brouillard"], ["Le Serpent des angles", "🐍", "l'étreinte", "vol"], ["Le Golem de cristal", "💎", "la peau de cristal", "bouclier"]],
    ["t16", "t-formes", 14, 9, ["Le Scorpion des mesures", "🦂", "le dard", "puissant"], ["Le Marchand des sables", "🧞", "le troc malin", "vol"], ["Le Roi des dunes", "🤴", "l'eau de l'oasis", "soin"]]
  ],
  ciel: [
    ["c1", "c-futur", 1, 1, ["Le Satellite curieux", "🛰️", "le rayon brouillé", "brouillard"], ["Le Robot de l'espace", "🤖", "le bras long", "puissant"], ["L'Ordinateur des étoiles", "💻", "la mise à jour", "soin"]],
    ["c2", "c-futur", 4, 2, ["Le Petit Martien", "👽", "le rayon collant", "vol"], ["La Soucoupe rapide", "🛸", "le bouclier d'énergie", "bouclier"], ["Le Maître des androïdes", "🦾", "le poing de titane", "puissant"]],
    ["c3", "c-savoirs", 7, 1, ["Le Hibou astronome", "🦉", "la nuit soudaine", "brouillard"], ["La Comète filante", "☄️", "la queue de feu", "puissant"], ["Le Professeur Galaxie", "🧑‍🚀", "la leçon qui soigne", "soin"]],
    ["c4", "c-savoirs", 9, 3, ["L'Abeille des astres", "🐝", "le dard doré", "puissant"], ["Le Mage des saisons", "🧙", "le grand hiver", "bouclier"], ["Le Soleil en colère", "🌞", "la lumière voleuse", "vol"]],
    ["c5", "c-logique", 12, 1, ["Le Chat des paradoxes", "🐈", "la disparition", "brouillard"], ["Le Joker des nuages", "🃏", "le tour de cartes", "vol"], ["Le Gardien des marches", "🗿", "le mur de pierre", "bouclier"]],
    ["c6", "c-logique", 15, 2, ["Le Singe des nuages", "🐒", "la farce", "vol"], ["Le Cavalier d'argent", "🐴", "le grand galop", "puissant"], ["L'Empereur des énigmes", "👑", "l'ordre royal", "soin"]],
    ["c7", "c-memoire", 1, 4, ["Le Cygne de lune", "🦢", "le reflet", "bouclier"], ["La Fée des souvenirs", "🧚", "la poudre d'étoile", "soin"], ["Le Marchand de rêves", "🌙", "le sommeil", "vol"]],
    ["c8", "c-memoire", 4, 5, ["Le Lapin de lune", "🐇", "le grand saut", "puissant"], ["Le Renard d'argent", "🦊", "la brume d'argent", "brouillard"], ["L'Éléphant des nuages", "🐘", "la trombe d'eau", "puissant"]],
    ["c9", "c-calcul", 11, 4, ["Le Flamant des paquets", "🦩", "le bec plein", "vol"], ["Le Taureau des nuages", "🐂", "la charge", "puissant"], ["Le Géant des nombres", "👹", "la massue", "bouclier"]],
    ["c10", "c-calcul", 14, 5, ["Le Léopard des calculs", "🐆", "le bond", "puissant"], ["La Tornade des tables", "🌪️", "le tourbillon", "brouillard"], ["Le Dragon d'orage", "🐉", "le souffle bleu", "soin"]],
    ["c11", "c-lecture", 6, 5, ["La Souris de bibliothèque", "🐁", "la page grignotée", "vol"], ["Le Livre vivant", "📕", "la couverture dure", "bouclier"], ["Le Conteur des étoiles", "🧝", "l'histoire sans fin", "brouillard"]],
    ["c12", "c-lecture", 9, 6, ["Le Tigre des pages", "🐅", "la griffe", "puissant"], ["Le Vampire des chapitres", "🧛", "la morsure", "soin"], ["La Reine des légendes", "👸", "le sceptre", "vol"]],
    ["c13", "c-ecriture", 1, 7, ["Le Perroquet des accents", "🦜", "les mille couleurs", "brouillard"], ["Le Paon des majuscules", "🦚", "la roue", "bouclier"], ["Le Peintre du ciel", "🧑‍🎨", "la peinture magique", "soin"]],
    ["c14", "c-ecriture", 3, 9, ["Le Poney des pluriels", "🐎", "la ruade", "puissant"], ["Le Lutin des lettres", "🧝‍♂️", "la lettre volée", "vol"], ["Le Phénix des verbes", "🔥", "la plume de feu", "puissant"]],
    ["c15", "c-formes", 12, 7, ["Le Chevalier de verre", "🤺", "l'épée de verre", "puissant"], ["Le Miroir magique", "🔮", "le reflet parfait", "bouclier"], ["L'Architecte du ciel", "👷", "la réparation", "soin"]],
    ["c16", "c-formes", 14, 9, ["Le Lion de cristal", "🦁", "le rugissement", "vol"], ["Le Garde du palais", "💂", "le grand bouclier", "bouclier"], ["Le Roi du ciel", "🌟", "la pluie d'étoiles", "puissant"]]
  ]
};

const serieDe = ([nom, emoji, special, effet]) => ({ nom, emoji, special, effet });
// toutes les cases de boss, île par île ; « suite » : ses 3 boss ; « suit » : son niveau suit celui de l'enfant
export const CASES_BOSS = [
  ...MAITRES_ILE.map(m => ({ ...m, ile: "maitres", suite: [serieDe([m.nom, m.emoji, m.special, m.effet]), ...BOSS_SUIVANTS[m.id].map(serieDe)] })),
  ...Object.entries(CASES).flatMap(([ile, cases]) => cases.map(([id, region, x, y, ...suite]) => ({ id, region, x, y, ile, suit: true, suite: suite.map(serieDe) })))
];
