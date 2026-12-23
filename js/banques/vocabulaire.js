// Salle « Le vocabulaire » : contraires, mots de la même catégorie, synonymes, familles de mots, expressions.
// Listes écrites par l'IA, à relire (RELECTURE.md). Le jeu « Paires mot et définition » reste dans la salle.
import { question, tirer, sorteDu } from "./commun.js";
import { melanger } from "../outils.js";

// [mot, contraire, sorte] ; sorte : a adjectif, v verbe, n nom, m petit mot
const CONTRAIRES = [["grand", "petit", "a"], ["chaud", "froid", "a"], ["rapide", "lent", "a"], ["plein", "vide", "a"], ["lourd", "léger", "a"],
  ["propre", "sale", "a"], ["facile", "difficile", "a"], ["joyeux", "triste", "a"], ["fort", "faible", "a"], ["haut", "bas", "a"],
  ["vieux", "jeune", "a"], ["dur", "mou", "a"], ["long", "court", "a"], ["ouvrir", "fermer", "v"], ["monter", "descendre", "v"],
  ["gagner", "perdre", "v"], ["allumer", "éteindre", "v"], ["entrer", "sortir", "v"], ["acheter", "vendre", "v"], ["rire", "pleurer", "v"],
  ["commencer", "finir", "v"], ["le jour", "la nuit", "n"], ["la guerre", "la paix", "n"], ["le début", "la fin", "n"],
  ["toujours", "jamais", "m"], ["devant", "derrière", "m"], ["dedans", "dehors", "m"], ["avant", "après", "m"]];
const SYNONYMES = [["content", "joyeux", "a"], ["malin", "rusé", "a"], ["joli", "beau", "a"], ["calme", "tranquille", "a"], ["énorme", "gigantesque", "a"],
  ["crier", "hurler", "v"], ["regarder", "observer", "v"], ["commencer", "débuter", "v"], ["finir", "terminer", "v"], ["bâtir", "construire", "v"],
  ["se dépêcher", "se presser", "v"], ["la peur", "la frayeur", "n"], ["un bateau", "un navire", "n"], ["une voiture", "une automobile", "n"],
  ["un cadeau", "un présent", "n"], ["un docteur", "un médecin", "n"], ["un ami", "un copain", "n"]];
// [mot, mot de la même famille, 3 mots qui lui ressemblent sans être de la famille]
const FAMILLES = [["dent", "dentiste", ["danse", "dinde", "dans"]], ["jardin", "jardinier", ["jambe", "jaune", "janvier"]],
  ["fleur", "fleuriste", ["flèche", "flûte", "fleuve"]], ["chant", "chanteur", ["chameau", "champ", "chance"]],
  ["nage", "nageur", ["nappe", "neige", "nuage"]], ["lait", "laitier", ["laine", "lacet", "laid"]],
  ["poisson", "poissonnier", ["poison", "poireau", "poivre"]], ["peur", "peureux", ["peuple", "pleurer", "peu"]],
  ["neige", "enneigé", ["nager", "nuage", "neuf"]], ["terre", "terrain", ["tarte", "tirer", "tortue"]],
  ["dessin", "dessiner", ["dessert", "dessous", "désert"]], ["jour", "journée", ["jouer", "joue", "jouet"]],
  ["école", "écolier", ["écorce", "écureuil", "échelle"]], ["bois", "boisé", ["boisson", "boîte", "boire"]]];
const CATEGORIES = {
  "un fruit": ["pomme", "poire", "banane", "cerise", "fraise", "abricot"],
  "un légume": ["carotte", "poireau", "salade", "haricot", "courgette", "radis"],
  "un animal de la ferme": ["vache", "cochon", "poule", "mouton", "chèvre", "canard"],
  "un outil": ["marteau", "scie", "tournevis", "pince", "pelle"],
  "un vêtement": ["pantalon", "chemise", "manteau", "jupe", "chaussette", "pull"],
  "un instrument de musique": ["piano", "guitare", "violon", "flûte", "tambour", "trompette"],
  "un meuble": ["table", "chaise", "armoire", "lit", "canapé", "commode"]
};
// [expression, sens, 3 mauvais sens]
const EXPRESSIONS = [
  ["Il a la tête dans les nuages.", "Il rêve, il n'écoute pas.", ["Il vole en avion.", "Il a mal à la tête.", "Il fait beau."]],
  ["Elle a un chat dans la gorge.", "Elle a du mal à parler.", ["Elle a avalé un chat.", "Elle a faim.", "Elle chante bien."]],
  ["Il pleut des cordes.", "Il pleut très fort.", ["Des cordes tombent du ciel.", "Il ne pleut pas.", "Il fait chaud."]],
  ["Il a un poil dans la main.", "Il est paresseux.", ["Il a une main poilue.", "Il est très fort.", "Il s'est coupé."]],
  ["Elle donne sa langue au chat.", "Elle ne trouve pas la réponse.", ["Elle nourrit son chat.", "Elle tire la langue.", "Elle parle beaucoup."]],
  ["Il a les yeux plus gros que le ventre.", "Il se sert trop à manger.", ["Il a de gros yeux.", "Il a mal au ventre.", "Il voit très bien."]],
  ["C'est du gâteau !", "C'est très facile.", ["C'est un dessert.", "C'est la fête.", "C'est très difficile."]],
  ["Il fait un froid de canard.", "Il fait très froid.", ["Les canards ont froid.", "Il fait très chaud.", "Il neige des plumes."]],
  ["Il marche sur des œufs.", "Il fait très attention.", ["Il casse des œufs.", "Il marche vite.", "Il fait une omelette."]],
  ["Elle a la main verte.", "Elle sait bien faire pousser les plantes.", ["Elle a peint sa main.", "Elle est malade.", "Elle a froid aux mains."]]];

const PAR_NIVEAU = [["contraire"], ["contraire", "intrus"], ["contraire", "intrus", "synonyme"], ["intrus", "synonyme", "famille"],
  ["synonyme", "famille", "contraire"], ["famille", "intrus", "synonyme"], ["expression", "famille", "synonyme"],
  ["expression", "famille", "contraire", "synonyme"], ["expression", "famille", "synonyme", "intrus"], ["expression", "famille", "synonyme", "contraire"]];

// [v43] mots de sens trop proches : jamais proposés ensemble (le contraire de « facile » peut être « difficile » ou « dur »)
const PROCHES = [["dur", "mou", "facile", "difficile", "fort", "faible"], ["grand", "petit", "haut", "bas", "long", "court"],
  ["ouvrir", "fermer", "allumer", "éteindre"], ["devant", "derrière", "avant", "après"], ["rapide", "lent", "vif"]];
const tropProche = (a, b) => PROCHES.some(g => g.includes(a) && g.includes(b));

function paire(liste, titre, explication) {
  const [a, b, sorte] = tirer(liste), sens = Math.random() < 0.5, mot = sens ? a : b, bon = sens ? b : a;
  const autres = liste.filter(x => x[2] === sorte && x[0] !== a && !tropProche(x[0], a)).flatMap(x => [x[0], x[1]]);
  return question(`${titre} « ${mot} » ?`, bon, melanger(autres), explication(mot, bon), { cle: titre.split(" ").slice(-2, -1)[0] });
}

export default function vocabulaire(niveau) {
  const sorte = sorteDu(PAR_NIVEAU, niveau);
  if (sorte === "contraire") return paire(CONTRAIRES, "Quel est le contraire de", (m, b) => `Le contraire de « ${m} », c'est « ${b} ».`);
  if (sorte === "synonyme") return paire(SYNONYMES, "Quel mot veut presque dire la même chose que", (m, b) => `« ${m} » et « ${b} » veulent presque dire la même chose.`);
  if (sorte === "famille") {
    const [mot, bon, faux] = tirer(FAMILLES);
    return question(`Quel mot est de la même famille que « ${mot} » ?`, bon, faux, `« ${bon} » est construit avec « ${mot} ». Les autres lui ressemblent seulement.`, { cle: "famille" });
  }
  if (sorte === "intrus") {
    const [nom, mots] = tirer(Object.entries(CATEGORIES)), autre = tirer(Object.keys(CATEGORIES).filter(c => c !== nom));
    const intrus = tirer(CATEGORIES[autre]), bons = melanger(mots).slice(0, 3);
    return question(`Quel mot n'est pas ${nom} ?`, intrus, bons, `${bons.join(", ")} : chacun est ${nom}. Mais « ${intrus} » est ${autre}.`, { cle: "pas" });
  }
  const [expr, sens, faux] = tirer(EXPRESSIONS);
  return question(`« ${expr} » Qu'est-ce que ça veut dire ?`, sens, faux, `« ${expr} » est une expression : ça veut dire « ${sens} »`, { cle: "veut" });
}
