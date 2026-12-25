// [v49, PLAN-CARTE.md étape C1] Les mini-leçons du sensei : une règle (3 phrases courtes au plus), un exemple,
// puis 5 questions sur ce même point. Textes écrits par l'IA, à relire (RELECTURE.md).
// Vérifiées par : node outils/verifier_lecons.mjs (chaque question du jeu doit avoir sa leçon).
import { ILE } from "./config.js";
import { lire } from "./store.js";
import { questionDe } from "./parcours-questions.js";
import { PAIRES } from "./banques/pieges.js";
import { melanger, melangerChoix, jour, plusJours } from "./outils.js";

// n(clé, reconnaît la question d'après son énoncé et son explication, titre, règle, exemple)
const n = (cle, motif, titre, regle, exemple) => ({ cle, motif, titre, regle, exemple });

const NOTIONS = {
  calcul: [
    n("plus", /en gagne/, "Il en gagne", "On gagne : on fait une addition. Ajoute les dizaines, puis les unités.", "48 + 23. D'abord 48 + 20 = 68. Puis 68 + 3 = 71."),
    n("moins", /en perd/, "Il en perd", "On perd : on fait une soustraction. Enlève les dizaines, puis les unités.", "75 − 32. D'abord 75 − 30 = 45. Puis 45 − 2 = 43."),
    n("fois", /range \d+ boîtes/, "Des boîtes pareilles", "Plusieurs boîtes pareilles : on multiplie. Si le nombre est grand, coupe-le en deux.", "3 boîtes de 12. 3 × 10 = 30 et 3 × 2 = 6. En tout, 36."),
    n("partage", /sont partagés/, "Partager", "Partager, c'est faire des parts égales. Cherche dans la table du nombre de ninjas.", "40 pour 5 ninjas. 5 × 8 = 40, donc chacun en a 8."),
    n("etapes", /sabres à/, "Deux calculs", "Ici, il y a deux calculs. D'abord, le prix de tous les sabres. Ensuite, ce qui reste.", "J'ai 52 pièces. 4 sabres à 6 pièces : 4 × 6 = 24. Puis 52 − 24 = 28.")
  ],
  logique: [
    n("suite", /vient après/, "Les suites", "Regarde comment on passe d'un nombre au suivant. On ajoute, on enlève ou on multiplie ?", "13, 19, 25, 31. On ajoute 6 chaque fois. Après, c'est 37."),
    n("table", /dans la table/, "L'intrus de la table", "Récite la table dans ta tête. Le nombre que tu ne dis pas est l'intrus.", "Table de 4 : 16, 24 et 32 y sont. 25 n'y est pas."),
    n("taille", /plus grand que/, "Qui est le plus grand ?", "Range les ninjas dans ta tête. Le plus grand à gauche, le plus petit à droite.", "Tom est plus grand que Max. Max est plus grand que Léo. Ça donne : Tom, Max, Léo."),
    n("enigme", /finis par/, "Le nombre mystère", "Regarde entre quelles dizaines il est. Puis regarde son dernier chiffre.", "Entre 40 et 50, il finit par 7. C'est 47.")
  ],
  mesures: [
    n("unite", /Quelle unité/, "Choisir l'unité", "Une longueur : mm, cm, m ou km. Un poids : g ou kg. Un liquide : cL ou L.", "Une fourmi : des mm. Un crayon : des cm. Une route : des km."),
    n("longueurs", /combien de (centimètres|mètres) \?/, "Mètres et centimètres", "1 m = 100 cm. 1 km = 1000 m.", "3 m et 90 cm. 300 + 90 = 390 cm."),
    n("poids", /combien de grammes/, "Kilos et grammes", "1 kg = 1000 g.", "4 kg, c'est 4 fois 1000 g. Ça fait 4000 g."),
    n("liquides", /combien de centilitres/, "Litres et centilitres", "1 L = 100 cL.", "3 L, c'est 3 fois 100 cL. Ça fait 300 cL."),
    n("minutes", /combien de minutes/, "Heures et minutes", "1 heure = 60 minutes. Ce n'est pas 100 !", "2 h : 60 + 60 = 120 min. 1 h et 20 min : 60 + 20 = 80 min."),
    n("compare", /le plus long/, "Comparer des longueurs", "Mets tout dans la même unité. Ensuite, compare les nombres.", "2 m = 200 cm. Un bâton de 247 cm est plus long."),
    n("heure", /quelle heure finit/, "L'heure de fin", "Avance d'abord jusqu'à l'heure juste. Puis ajoute les minutes qui restent.", "10 h 30, et ça dure 45 min. 30 min : il est 11 h. Encore 15 min : 11 h 15."),
    n("somme", /court \d+ m/, "Deux longueurs", "Il court une fois, puis encore une fois. On ajoute les deux longueurs.", "500 m, puis 300 m. 500 + 300 = 800 m.")
  ],
  conjugaison: [
    n("infinitif", /infinitif de/, "Le nom du verbe", "L'infinitif, c'est le nom du verbe. Dis « il faut » devant pour le trouver.", "Vous parlez. Il faut parler. L'infinitif est « parler »."),
    n("etre-avoir", /au présent.*Verbe : (être|avoir)/, "Être et avoir", "Ces deux verbes sont spéciaux. On les apprend par cœur.", "Je suis, tu es, il est, nous sommes, vous êtes, ils sont. J'ai, tu as, il a, nous avons, vous avez, ils ont."),
    n("irreguliers", /au présent.*Verbe : (aller|faire|prendre)/, "Aller, faire, prendre", "Ces verbes changent beaucoup. On les apprend par cœur.", "Je vais, il va, nous allons, ils vont. Je fais, il fait, vous faites, ils font. Je prends, il prend, ils prennent."),
    n("present", /au présent/, "Le présent", "Un verbe en « er » finit comme ça. Je : e. Tu : es. Il : e. Nous : ons. Vous : ez. Ils : ent.", "Je joue, tu joues, il joue, nous jouons, vous jouez, ils jouent."),
    n("futur", /au futur/, "Le futur", "Au futur, on entend un R à la fin. Tu : ras. Il : ra. Nous : rons. Vous : rez. Ils : ront.", "Demain, je jouerai, tu joueras, il jouera, nous jouerons, ils joueront."),
    n("imparfait", /à l'imparfait/, "L'imparfait", "C'est le temps d'autrefois. Tu : ais. Il : ait. Nous : ions. Vous : iez. Ils : aient.", "Autrefois, tu jouais, il jouait, nous jouions, ils jouaient."),
    n("passe", /au passé composé/, "Le passé composé", "Il y a deux mots. D'abord « avoir », puis le verbe qui finit par « é ».", "Hier, tu as joué, il a joué, nous avons joué, ils ont joué.")
  ],
  memoire: [
    n("place", /place \?/, "Retenir l'ordre", "Compte sur tes doigts pendant que tu regardes. Un doigt pour chaque image.", "🐱 un, 🍎 deux, 🏠 trois. La 2e image est 🍎."),
    n("images", /dans la suite/, "Retenir des images", "Dis le nom de chaque image dans ta tête. Puis invente une petite histoire.", "🐱 🍎 🏠. Le chat mange une pomme dans la maison.")
  ],
  // une leçon par paire de mots piégés : la règle du jeu, et une phrase pour chaque mot
  mots: Object.entries(PAIRES).map(([paire, p]) => {
    const mots = [...new Set(p.phrases.map(x => x[1]))];
    const phrase = m => { const [t] = p.phrases.find(x => x[1] === m); return t.replace("…", t.startsWith("…") ? m[0].toUpperCase() + m.slice(1) : m); };
    return { cle: paire, regleExacte: p.regle, titre: mots.map(m => `« ${m} »`).join(" ou "), regle: p.regle, exemple: mots.map(phrase).join(" ") };
  }),
  orthographe: [
    n("pluriel-s", /souvent un « s »/, "Le pluriel", "« Des », « les », « mes » : il y en a plusieurs. Le nom prend souvent un « s ».", "Un chat, des chats. Une fleur, des fleurs."),
    n("pluriel-eau", /mots en « eau »/, "Les mots en « eau »", "Au pluriel, un mot en « eau » prend un « x ».", "Un bateau, des bateaux. Un cadeau, des cadeaux."),
    n("pluriel-al", /mots en « al »/, "Les mots en « al »", "Au pluriel, « al » devient « aux ».", "Un cheval, des chevaux. Un journal, des journaux."),
    n("pluriel-ou", /Sept mots en « ou »/, "Les mots en « ou »", "Au pluriel, un mot en « ou » prend un « s ». Sept mots prennent un « x ».", "Bijou, caillou, chou, genou, hibou, joujou, pou : un « x ». Des trous, des clous : un « s »."),
    n("invariable", /finit déjà par/, "Les mots qui ne changent pas", "Le mot finit déjà par s, x ou z ? Au pluriel, il ne change pas.", "Une souris, des souris. Un nez, des nez."),
    n("verbe", /Avec « .* » \(comme/, "Le verbe et son sujet", "Cherche qui fait l'action. Remplace par je, tu, il, nous, vous ou ils. Puis choisis la fin du verbe.", "Le chien, c'est il : il joue. Les enfants, c'est ils : ils jouent."),
    n("er", /On peut dire « .* vend/, "« é » ou « er » ?", "Remplace par « vendre » ou « vendu ». Avec « vendre », écris « er ». Avec « vendu », écris « é ».", "Je vais vendre, je vais manger. J'ai vendu, j'ai mangé."),
    n("adjectif-dur", /on écrit « (beau|bel|nouve|blanc|gentil|gros)/, "Beau, belle, beaux, belles", "Cet adjectif change beaucoup. Regarde le nom : masculin ou féminin ? Un seul ou plusieurs ?", "Un beau sac, une belle robe, de beaux sacs, de belles robes."),
    n("adjectif", /(féminin|masculin).* : on écrit/, "L'adjectif s'accorde", "L'adjectif suit le nom. Au féminin, ajoute « e ». Au pluriel, ajoute « s ».", "Un petit sac, une petite robe. Des petits sacs, des petites robes.")
  ],
  vocabulaire: [
    n("intrus", /n'est pas/, "Trouver l'intrus", "Cherche le groupe : des fruits, des outils, des animaux. Un seul mot n'y va pas.", "Banane, cerise, abricot : des fruits. Poule, c'est un animal."),
    n("contraire", /le contraire/, "Les contraires", "Le contraire dit l'inverse. Mets « pas » devant le mot.", "Pas grand, c'est petit. Pas lourd, c'est léger."),
    n("synonyme", /même chose/, "Presque pareil", "Deux mots peuvent presque dire la même chose. Change le mot dans une phrase : le sens reste.", "Il est content. Il est joyeux. C'est pareil."),
    n("famille", /même famille/, "Les familles de mots", "Les mots d'une famille partagent un morceau. Ils partagent aussi une idée.", "Dent, dentiste, dentifrice : on parle des dents."),
    n("expression", /ça veut dire/, "Les expressions", "Une expression ne se lit pas mot à mot. Cherche l'idée cachée.", "« Il pleut des cordes » veut dire : il pleut très fort.")
  ],
  fractions: [
    n("colorie", /est coloriée/, "Lire une fraction", "En bas : toutes les parts. En haut : les parts coloriées.", "4 parts en tout, 3 parts coloriées. C'est 3/4."),
    n("nom", /écrit-on|dit-on/, "Demi, tiers, quart", "Un demi, c'est 1/2. Un tiers, c'est 1/3. Un quart, c'est 1/4.", "Trois parts sur quatre, c'est trois quarts : 3/4."),
    n("moitie", /fait (la moitié|le quart|le tiers) de/, "Moitié, tiers, quart", "La moitié : partage en 2. Le tiers : partage en 3. Le quart : partage en 4.", "Le quart de 20. 20 ÷ 4 = 5."),
    n("compare", /part de gâteau est la plus/, "La plus grande part", "Coupe un gâteau en beaucoup de parts : elles sont petites. Un grand nombre en bas, c'est une petite part.", "1/2 est plus grand que 1/4. 1/10 est tout petit."),
    n("reste", /fraction de la pizza/, "Ce qui reste", "Compte les parts qui restent. Mets-les en haut. Toutes les parts restent en bas.", "8 parts, j'en mange 3. Il reste 5 parts sur 8 : 5/8."),
    n("de", /font les \d+\/\d+ de/, "La fraction d'un nombre", "Partage par le nombre du bas. Puis multiplie par le nombre du haut.", "Les 3/4 de 16. 16 ÷ 4 = 4, puis 4 × 3 = 12."),
    n("egale", /est égale à/, "Des fractions égales", "Multiplie le haut et le bas par le même nombre. La fraction reste égale.", "1/2 : multiplie par 4 en haut et en bas. Ça fait 4/8."),
    n("addition", /font \d+\/\d+ \+/, "Ajouter des fractions", "Les parts ont la même taille. Ajoute les nombres du haut. Le bas ne change pas.", "2/8 + 3/8 = 5/8.")
  ],
  monnaie: [
    n("compte", /Combien d'argent/, "Compter l'argent", "Commence par les plus grandes pièces. 100 centimes font 1 euro.", "2 € + 1 € + 50 c. Ça fait 3 € et 50 c."),
    n("ensemble", /: combien en tout/, "Deux achats", "Ajoute les euros. Puis ajoute les centimes. 50 c + 50 c = 1 €.", "2 € 50 c + 1 € 50 c. 3 € et 1 € : ça fait 4 €."),
    n("achats", /Tu achètes/, "Acheter plusieurs objets", "Trouve d'abord le prix de tout. Ensuite, enlève ce prix de ton argent.", "3 cahiers à 2 € : 6 €. Je paie avec 10 € : on me rend 4 €."),
    n("rendre", /avec un billet/, "Rendre la monnaie", "Pars du prix. Avance jusqu'au billet : c'est ce qu'on te rend.", "Prix : 7 €. Billet : 10 €. De 7 à 10, il y a 3 €."),
    n("pieces", /faut-il pour/, "Combien de pièces ?", "Compte de pièce en pièce jusqu'à la somme.", "Des pièces de 20 c pour 1 € : 20, 40, 60, 80, 100. Il en faut 5."),
    n("bonbons", /bonbons/, "Combien de bonbons ?", "Cherche combien de bonbons pour 1 €. Puis multiplie par tes euros.", "Un bonbon à 20 c : 5 bonbons pour 1 €. Avec 2 €, ça fait 10."),
    n("conversion", /c'est combien (de centimes|d'euros)/, "Euros et centimes", "1 euro = 100 centimes.", "340 centimes, c'est 300 et 40. Ça fait 3 € et 40 c.")
  ],
  codage: [
    n("repete", /suit les flèches.*×/, "Répéter une flèche", "« 3 × → » veut dire : avance 3 fois à droite. Fais un pas à la fois.", "2 × ↑, → : monte, monte, puis va à droite."),
    n("fleches", /suit les flèches/, "Suivre les flèches", "Pose ton doigt sur le ninja. Avance d'une case pour chaque flèche.", "→ → ↓ : à droite, à droite, puis en bas."),
    n("chemin", /chemin/, "Trouver le chemin", "Pose ton doigt sur le ninja. Essaie chaque chemin, case par case. Attention aux rochers.", "L'objet est 2 cases à droite et 1 en bas : → → ↓.")
  ]
};
// savoirs : pas de règle ; la leçon apprend 3 faits, et les questions les redemandent (avec 2 autres)
export const DE_FAITS = ["savoir", "sciences", "ia-comprendre", "ia-demander"];
const FAITS = { cle: "faits", titre: "Trois choses à retenir" };

export const notionsDe = spec => DE_FAITS.includes(spec) ? [FAITS] : NOTIONS[spec];
// la notion d'une question ; « nom » : clé gardée avec les erreurs et les leçons réussies
export function notionDe(spec, q) {
  if (DE_FAITS.includes(spec)) return FAITS;
  const texte = `${q.enonce} ${q.explication || ""}`;
  return (NOTIONS[spec] || []).find(x => x.motif ? x.motif.test(texte) : q.explication === x.regleExacte) || null;
}
export const nomNotion = (spec, q) => { const x = notionDe(spec, q); return x ? `${spec}:${x.cle}` : null; };

// les signes dits en mots, pour la voix (mêmes textes dans outils/textes_lecons.mjs)
export const oral = t => t.replace(/(\d+)\/(\d+)/g, "$1 sur $2").replace(/ × /g, " fois ").replace(/ ÷ /g, " divisé par ").replace(/ − /g, " moins ")
  .replace(/ \+ /g, " plus ").replace(/ = /g, " égale ").replace(/→/g, "à droite").replace(/←/g, "à gauche").replace(/↑/g, "en haut").replace(/↓/g, "en bas");

/* ---------- choisir la leçon ---------- */

const TIRAGES = 60; // assez de tirages pour voir les notions du niveau
const quand = r => r.t || new Date(r.jour + "T12:00:00").getTime();

// la leçon d'une région : d'abord ce que l'enfant a raté depuis sa dernière leçon réussie, puis ce qu'il n'a jamais vu
export function choisirLecon(specs, niveau) {
  const reussies = lire("ile", {}).lecons || {}, depuis = plusJours(jour(), -ILE.joursAide);
  const rates = lire("rates", []).filter(r => r.jour >= depuis)
    .map(r => ({ ...r, notion: r.notion || specs.filter(s => !DE_FAITS.includes(s)).map(s => nomNotion(s, r)).find(Boolean) })); // erreurs d'avant la v49
  const possibles = specs.flatMap(spec => {
    const lots = new Map();
    for (let i = 0; i < TIRAGES; i++) { const q = questionDe(spec, niveau), x = notionDe(spec, q); if (x) lots.set(x, (lots.get(x) || 0) + 1); }
    return [...lots.keys()].filter(x => lots.get(x) > 3).map(x => { // pas une notion trop rare à ce niveau
      const nom = `${spec}:${x.cle}`, derniere = reussies[nom] || 0;
      const manques = rates.filter(r => quand(r) > derniere && r.notion === nom).length;
      return { spec, notion: x, nom, manques, derniere };
    });
  });
  return melanger(possibles).sort((a, b) => b.manques - a.manques || a.derniere - b.derniere)[0];
}

// les 5 questions de la leçon, sur la même notion ; s'il n'y en a pas assez de différentes, d'autres de la même spécialité
export function questionsDeLecon({ spec, notion }, niveau, nombre = ILE.questionsLecon) {
  const vues = new Set(), liste = [], autres = [];
  const manquees = new Set(DE_FAITS.includes(spec) ? lire("rates", []).map(r => r.enonce) : []);
  for (let i = 0; i < 1000 && (liste.length < nombre || (manquees.size && i < 120)); i++) {
    const q = questionDe(spec, niveau), id = [q.enonce, q.figure || "", q.montrer || "", q.choix[q.reponse]].join("|");
    if (vues.has(id)) continue;
    vues.add(id);
    (notionDe(spec, q) === notion ? liste : autres).push(q);
  }
  liste.sort((a, b) => manquees.has(b.enonce) - manquees.has(a.enonce));
  return [...liste, ...autres].slice(0, nombre).map(melangerChoix);
}

// ce que dit le sensei : { titre, lignes, exemple }
export function texteDeLecon({ notion }, questions) {
  if (notion !== FAITS) return { titre: notion.titre, lignes: [notion.regle], exemple: notion.exemple };
  return { titre: notion.titre, lignes: questions.slice(0, 3).map(q => q.explication), exemple: null };
}
