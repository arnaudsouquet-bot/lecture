// Salle « Orthographe » : les pluriels, l'accord de l'adjectif, l'accord du verbe avec son sujet, é ou er.
// Listes écrites par l'IA, à relire (RELECTURE.md).
import { question, tirer, sorteDu, MAJ } from "./commun.js";

const NOMS = [["chat", "m"], ["chien", "m"], ["ballon", "m"], ["sac", "m"], ["livre", "m"], ["vélo", "m"],
  ["maison", "f"], ["voiture", "f"], ["fleur", "f"], ["robe", "f"], ["pomme", "f"], ["table", "f"]];
// adjectifs réguliers ; « avant » : placé devant le nom (un petit chat), sinon après (un chat noir)
const ADJECTIFS = [["petit", true], ["grand", true], ["joli", true], ["noir", false], ["vert", false], ["bleu", false]];
// [v36] adjectifs qui changent plus (niveau 8 et plus) : [masculin, féminin, masculin pluriel, féminin pluriel, placé devant]
const ADJECTIFS_DURS = [["beau", "belle", "beaux", "belles", true], ["nouveau", "nouvelle", "nouveaux", "nouvelles", true],
  ["blanc", "blanche", "blancs", "blanches", false], ["gentil", "gentille", "gentils", "gentilles", false], ["gros", "grosse", "gros", "grosses", true]];
// pluriels particuliers : [singulier avec son article, pluriel, règle]
const EAU = ["un bateau", "un gâteau", "un château", "un oiseau", "un chapeau", "un cadeau"];
const AL = ["un cheval", "un journal", "un animal", "un hôpital", "un canal"];
const OUX = ["un bijou", "un caillou", "un chou", "un genou", "un hibou", "un joujou", "un pou"];
const OUS = ["un trou", "un clou", "un kangourou", "un bisou", "un cou"];
const INVARIABLES = ["une souris", "un nez", "un prix", "un bras", "une noix", "un tapis"];

const PRONOMS = ["je", "tu", "il", "nous", "vous", "ils"];
const SUJETS = [["Le chien", 2], ["Les enfants", 5], ["Tu", 1], ["Nous", 3], ["Vous", 4], ["Mes amis", 5], ["Ma sœur", 2], ["Je", 0], ["Les ninjas", 5], ["Le maître", 2]];
const VERBES = [["jouer", "dehors"], ["chanter", "fort"], ["danser", "le soir"], ["sauter", "très haut"], ["parler", "doucement"], ["marcher", "vite"], ["grimper", "à l'arbre"]];
const FINS = ["e", "es", "e", "ons", "ez", "ent"];
// é ou er : [début de phrase, « er » ou « é »]
const AVANT = [["Je vais", "er"], ["Il a", "é"], ["Nous allons", "er"], ["Tu as", "é"], ["Elle veut", "er"], ["Ils ont", "é"], ["Il faut", "er"], ["J'ai", "é"], ["Tu peux", "er"], ["Nous avons", "é"]];
const VERBES_EE = [["manger", "une pomme"], ["jouer", "dehors"], ["chanter", "une chanson"], ["regarder", "la mer"], ["laver", "la voiture"], ["ranger", "le sac"]];

const PAR_NIVEAU = [["pluriel", "adjectif"], ["adjectif", "pluriel"], ["adjectif", "eau", "pluriel"], ["verbe", "adjectif", "eau"],
  ["verbe", "al", "invariable"], ["ee", "verbe", "adjectif"], ["ee", "oux", "al", "verbe"], ["ee", "oux", "invariable", "adjectif", "verbe"],
  ["ee", "oux", "al", "eau", "verbe", "adjectif"], ["ee", "oux", "al", "invariable", "verbe", "adjectif"]];

function pluriel(liste, faire, regle) {
  const avec = tirer(liste), [art, nom] = avec.split(" "), bon = faire(nom);
  return question(`Écris au pluriel : ${avec}, des … ?`, bon, [nom + "s", nom + "x", nom, nom + "es"], regle, { cle: "pluriel" });
}

export default function orthographe(niveau) {
  const sorte = sorteDu(PAR_NIVEAU, niveau);
  if (sorte === "pluriel") {
    const [nom, g] = tirer(NOMS);
    return question(`Écris au pluriel : ${g === "f" ? "une" : "un"} ${nom}, des … ?`, nom + "s", [nom, nom + "x", nom + "es"], "Au pluriel, on ajoute souvent un « s » à la fin du nom.", { cle: "pluriel" });
  }
  if (sorte === "eau") return pluriel(EAU, n => n + "x", "Les mots en « eau » prennent un « x » au pluriel : des bateaux.");
  if (sorte === "al") return pluriel(AL, n => n.slice(0, -2) + "aux", "Les mots en « al » deviennent « aux » au pluriel : un cheval, des chevaux.");
  if (sorte === "oux") return pluriel(Math.random() < 0.6 ? OUX : OUS, n => (OUX.includes("un " + n) ? n + "x" : n + "s"),
    "Sept mots en « ou » prennent un « x » : bijou, caillou, chou, genou, hibou, joujou, pou. Les autres prennent un « s ».");
  if (sorte === "invariable") return pluriel(INVARIABLES, n => n, "Un mot qui finit déjà par s, x ou z ne change pas au pluriel.");
  if (sorte === "adjectif") {
    const dur = niveau >= 8, [nom, g] = tirer(NOMS);
    const [adj, avant] = dur ? (() => { const a = tirer(ADJECTIFS_DURS); return [a[0], a[4], a]; })() : tirer(ADJECTIFS);
    // [v36] niveau 8 et plus : jamais le cas le plus simple (masculin singulier)
    const pl = dur ? g === "m" || Math.random() < 0.6 : niveau >= 2 && Math.random() < 0.6;
    const det = pl ? tirer(["des", "les", "mes"]) : g === "f" ? tirer(["une", "la"]) : tirer(["un", "le"]);
    const formes = dur ? [...new Set(ADJECTIFS_DURS.find(a => a[0] === adj).slice(0, 4))] : [adj, adj + "e", adj + "s", adj + "es"];
    const bon = dur ? ADJECTIFS_DURS.find(a => a[0] === adj)[(g === "f" ? 1 : 0) + (pl ? 2 : 0)] : formes[(g === "f" ? 1 : 0) + (pl ? 2 : 0)];
    const groupe = avant ? `${det} … ${nom}${pl ? "s" : ""}` : `${det} ${nom}${pl ? "s" : ""} …`;
    return question(`Quel mot va dans le trou ? « ${groupe} »`, bon, formes.filter(f => f !== bon),
      `« ${nom} » est ${g === "f" ? "féminin" : "masculin"}${pl ? " et pluriel" : ""} : on écrit « ${bon} ».`);
  }
  if (sorte === "verbe") {
    const [sujet, p] = tirer(SUJETS), [verbe, suite] = tirer(VERBES), rad = verbe.slice(0, -2);
    const formes = FINS.map(f => rad + f), bon = formes[p];
    return question(`Quel mot va dans le trou ? « ${sujet} … ${suite}. »`, bon, formes,
      `Avec « ${sujet.toLowerCase()} » (comme « ${PRONOMS[p]} »), on écrit « ${bon} ».`);
  }
  const [debut, fin] = tirer(AVANT), [verbe, suite] = tirer(VERBES_EE), rad = verbe.slice(0, -2);
  const bon = fin === "er" ? verbe : rad + "é";
  return question(`Quel mot va dans le trou ? « ${debut} … ${suite}. »`, bon, [verbe, rad + "é", rad + "ez", rad + (rad.endsWith("g") ? "eait" : "ait")],
    fin === "er" ? `On peut dire « ${debut} vendre » : c'est « er ».` : `On peut dire « ${debut} vendu » : c'est « é ».`);
}
