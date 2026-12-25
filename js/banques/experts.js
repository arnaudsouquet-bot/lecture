// [v52, PLAN-CARTE.md étape C5] De vraies questions de niveaux 11 et 12 (environ CM1), pour les boss les plus forts seulement.
// Les jeux du Dojo s'arrêtent toujours au niveau 10. Écrites par l'IA, à relire (RELECTURE.md).
// Vérifiées par : node outils/verifier_banques.mjs
import { question, tirer } from "./commun.js";
import { hasard, melanger } from "../outils.js";

const autour = (r, pas = 10) => [r + pas, r - pas, r + 1, r - 1, r + 2, r + 2 * pas].filter(x => x > 0);
// une liste fixe : [niveau, énoncé, bonne, [fausses], explication]
const liste = faits => niveau => {
  const [, enonce, bonne, fausses, explication] = tirer(faits.filter(f => f[0] === niveau));
  return question(enonce, bonne, fausses, explication);
};
const trou = phrase => `Quel mot va dans le trou ? « ${phrase} »`;

function calcul(niveau) {
  if (niveau === 11) {
    if (Math.random() < 0.5) {
      const n = hasard(4, 8), k = hasard(12, 25), b = hasard(15, 45), r = n * k - b;
      return question(`Le ninja range ${n} boîtes de ${k} pinceaux. Il en donne ${b}. Combien en reste-t-il ?`, r, [n * k, r + 10, r - 10, r + n, n * k + b], `${n} × ${k} = ${n * k}. Puis ${n * k} − ${b} = ${r}.`, { cle: "donne" });
    }
    const n = hasard(4, 9), q = hasard(4, 9), reste = hasard(1, n - 1), t = n * q + reste;
    return question(`${t} galettes sont partagées entre ${n} ninjas. Combien de galettes reste-t-il ?`, reste, [reste + 1, q, reste + 2, Math.max(0, reste - 1), n], `${n} × ${q} = ${n * q}. Il reste ${t} − ${n * q} = ${reste}.`, { cle: "reste-t-il" });
  }
  if (Math.random() < 0.5) {
    const n = hasard(3, 5), p = hasard(15, 38), r = 200 - n * p;
    return question(`Un sabre coûte ${p} pièces. Tu en achètes ${n} avec 200 pièces. Combien te rend-on ?`, r, [n * p, 200 - p, ...autour(r)], `${n} × ${p} = ${n * p}. Puis 200 − ${n * p} = ${r}.`, { cle: "rend-on" });
  }
  const a = hasard(12, 40), f = hasard(2, 4), r = a + a * f;
  return question(`Taro a ${a} cartes. Hiro en a ${f} fois plus. Combien en ont-ils ensemble ?`, r, [a * f, a + f, ...autour(r)], `Hiro en a ${a} × ${f} = ${a * f}. Ensemble : ${a} + ${a * f} = ${r}.`, { cle: "ensemble" });
}

function logique(niveau) {
  if (niveau === 11) {
    const s = [hasard(1, 5)], somme = Math.random() < 0.5;
    if (somme) { s.push(hasard(2, 7)); for (let i = 2; i < 5; i++) s.push(s[i - 1] + s[i - 2]); }
    else for (let i = 1; i < 5; i++) s.push(s[i - 1] * 2 + 1);
    const r = s[4], m = s.slice(0, 4);
    return question(`Quel nombre vient après ? ${m.join(", ")}, …`, r, [r + 1, r - 1, s[3] + (s[3] - s[2]), r + 2, r + 3], somme ? `On ajoute les deux derniers nombres : ${s[2]} + ${s[3]} = ${r}.` : `On double, puis on ajoute 1 : ${s[3]} × 2 + 1 = ${r}.`, { cle: "après" });
  }
  if (Math.random() < 0.5) {
    const x = hasard(6, 25), a = hasard(3, 12), t = 2 * x + a;
    return question(`Je double un nombre, puis j'ajoute ${a}. Je trouve ${t}. Quel est ce nombre ?`, x, [t - a, x + 1, x - 1, x + 2, t], `Je fais à l'envers : ${t} − ${a} = ${t - a}, puis la moitié : ${x}.`, { cle: "double" });
  }
  const h = hasard(6, 12), d = hasard(2, 6);
  return question(`Taro a ${d} ans de plus que Hiro. Ensemble, ils ont ${2 * h + d} ans. Quel âge a Taro ?`, h + d, [h, h + d + 1, h + d - 1, 2 * h, h + d + 2], `Hiro a ${h} ans et Taro ${h + d} ans : ${h} + ${h + d} = ${2 * h + d}.`, { cle: "ensemble" });
}

function mesures(niveau) {
  if (niveau === 11) {
    if (Math.random() < 0.5) { const c = hasard(6, 25), r = 4 * c; return question(`Un jardin carré a des côtés de ${c} m. Quel est son périmètre ?`, `${r} m`, [`${2 * c} m`, `${c * c} m`, `${r + 4} m`, `${r - 4} m`], `Le périmètre, c'est le tour. ${c} × 4 = ${r} m.`, { cle: "périmètre" }); }
    const k = hasard(2, 8), m = hasard(1, 9) * 50, r = k * 1000 + m;
    return question(`${k} km et ${m} m, c'est combien de mètres ?`, `${r} m`, [`${k * 100 + m} m`, `${k + m} m`, `${k * 10000 + m} m`, `${r + 100} m`], `${k} km = ${k * 1000} m. Plus ${m} m : ${r} m.`, { cle: "mètres" });
  }
  if (Math.random() < 0.5) { const a = hasard(8, 30), b = hasard(3, 7), r = 2 * (a + b); return question(`Un terrain rectangle mesure ${a} m sur ${b} m. Quel est son périmètre ?`, `${r} m`, [`${a + b} m`, `${a * b} m`, `${r + 2} m`, `${2 * a + b} m`], `Le tour : ${a} + ${b} + ${a} + ${b} = ${r} m.`, { cle: "périmètre" }); }
  const h = hasard(8, 15), m = tirer([10, 20, 40, 50]), d = tirer([35, 45, 55, 85]), f = h * 60 + m + d;
  const ecrire = t => `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, "0")}`;
  return question(`Le film commence à ${ecrire(h * 60 + m)} et finit à ${ecrire(f)}. Combien de temps dure-t-il ?`, `${d} min`, [`${d + 10} min`, `${d - 10} min`, `${d + 5} min`, `${d + 20} min`], `De ${ecrire(h * 60 + m)} à ${ecrire(f)}, il y a ${d} minutes.`, { cle: "dure-t-il" });
}

const conjugaison = liste([
  [11, "Complète au futur : « Demain, nous … au temple. » Verbe : aller.", "irons", ["allons", "allerons", "iront"], "Demain, nous irons. Le verbe aller devient « ir » au futur."],
  [11, "Complète au futur : « Demain, je … mon sac. » Verbe : prendre.", "prendrai", ["prends", "prendrais", "prendra"], "Demain, je prendrai. Avec « je », le futur finit par « ai »."],
  [11, "Complète au futur : « Demain, vous … le voir. » Verbe : pouvoir.", "pourrez", ["pouvez", "pouvrez", "pourront"], "Demain, vous pourrez."],
  [11, "Complète au présent : « Ils … très loin. » Verbe : voir.", "voient", ["voyent", "voit", "voyons"], "Ils voient. On garde le « i »."],
  [11, "Complète au présent : « Vous … la vérité. » Verbe : dire.", "dites", ["disez", "dit", "disent"], "On dit « vous dites », comme « vous faites »."],
  [11, "Complète au présent : « Nous … une pomme. » Verbe : manger.", "mangeons", ["mangons", "mangez", "mangent"], "On garde un « e » pour dire « je » : nous mangeons."],
  [11, "Complète à l'imparfait : « Autrefois, ils … du riz. » Verbe : manger.", "mangeaient", ["mangaient", "mangeait", "mangeront"], "On garde le « e » : ils mangeaient."],
  [11, "Complète à l'imparfait : « Autrefois, tu … du judo. » Verbe : faire.", "faisais", ["fesais", "faisait", "fais"], "Autrefois, tu faisais. On écrit « ai »."],
  [12, "Complète au passé composé : « Hier, j'… mon sabre. » Verbe : prendre.", "ai pris", ["ai prendu", "ai prit", "prenais"], "Hier, j'ai pris. Le participe de prendre est « pris »."],
  [12, "Complète au passé composé : « Hier, elle … au temple. » Verbe : aller.", "est allée", ["est allé", "a allé", "est aller"], "Avec « être », on accorde : elle est allée."],
  [12, "Complète au passé composé : « Hier, ils … très tôt. » Verbe : partir.", "sont partis", ["sont parti", "ont parti", "sont partit"], "Avec « être », on accorde : ils sont partis."],
  [12, "Complète au passé composé : « Hier, vous … un gâteau. » Verbe : faire.", "avez fait", ["avez faits", "avez faisé", "êtes fait"], "Hier, vous avez fait."],
  [12, "Complète au passé composé : « Hier, tu … la lune. » Verbe : voir.", "as vu", ["as voyé", "as vue", "a vu"], "Hier, tu as vu."],
  [12, "Complète au passé composé : « Hier, nous … peur. » Verbe : avoir.", "avons eu", ["avons eus", "avons avu", "sommes eu"], "Hier, nous avons eu peur."],
  [12, "Complète au passé composé : « Hier, il … malade. » Verbe : être.", "a été", ["a étais", "est été", "a était"], "Hier, il a été malade."],
  [12, "Complète au futur : « Demain, tu … ton ami. » Verbe : voir.", "verras", ["voiras", "verra", "verrais"], "Demain, tu verras. Le verbe voir devient « verr »."]
]);

const mots = liste([
  [11, trou("Donne-… un verre d'eau, ils ont soif."), "leur", ["leurs", "l'heure", "lui"], "« leur » devant ou après un verbe ne prend jamais de « s »."],
  [11, trou("Les enfants rangent … jouets."), "leurs", ["leur", "l'heure", "leures"], "Il y a plusieurs jouets : on écrit « leurs »."],
  [11, trou("Je … parle doucement."), "leur", ["leurs", "leures", "l'heure"], "Devant un verbe, « leur » ne prend jamais de « s »."],
  [11, trou("… va bien, merci !"), "Ça", ["Sa", "Çà", "S'a"], "On peut dire « cela » : on écrit « ça »."],
  [11, trou("Elle a perdu … clé."), "sa", ["ça", "s'a", "çà"], "C'est la sienne : on écrit « sa »."],
  [11, trou("Il … trompé de chemin."), "s'est", ["c'est", "sait", "ses"], "On peut dire « je me suis trompé » : c'est « s'est »."],
  [11, trou("Le maître … la réponse."), "sait", ["s'est", "c'est", "ses"], "On peut dire « savait » : c'est le verbe savoir."],
  [11, trou("… il pleut, je prends un parapluie."), "Quand", ["Quant", "Qu'en", "Camp"], "On peut dire « lorsque » : on écrit « quand »."],
  [12, trou("Ils sont … partis ce matin."), "tous", ["tout", "toute", "toux"], "Tous les garçons sont partis : on écrit « tous »."],
  [12, trou("Elle a … rangé."), "tout", ["tous", "toux", "toute"], "« Toutes les choses » : on écrit « tout »."],
  [12, trou("Je ne sais pas … il dort."), "s'il", ["si il", "cil", "sil"], "« si » + « il » devient « s'il »."],
  [12, trou("Il … a deux dans la boîte."), "y en", ["yen", "i en", "y ans"], "On écrit « il y en a »."],
  [12, trou("Range tes affaires, … rien oublier."), "sans", ["s'en", "sang", "c'en"], "Le contraire de « avec » : on écrit « sans »."],
  [12, trou("Il … va très vite."), "s'en", ["sans", "sang", "cent"], "On peut dire « je m'en vais » : c'est « s'en »."],
  [12, trou("… livre lis-tu ?"), "Quel", ["Quelle", "Qu'elle", "Quels"], "« Livre » est masculin et singulier : « quel »."],
  [12, trou("Je crois … est malade."), "qu'elle", ["quelle", "quel", "quelles"], "On peut dire « qu'il » : on écrit « qu'elle »."]
]);

const orthographe = liste([
  [11, "Écris au pluriel : un travail, des … ?", "travaux", ["travails", "travauxs", "travaus"], "Un travail, des travaux."],
  [11, "Écris au pluriel : un œil, des … ?", "yeux", ["œils", "yeuxs", "œux"], "Un œil, des yeux. Il change complètement."],
  [11, "Écris au pluriel : un feu, des … ?", "feux", ["feus", "feuxs", "feues"], "Un mot en « eu » prend souvent un « x »."],
  [11, "Écris au pluriel : un cheveu, des … ?", "cheveux", ["cheveus", "cheveu", "chevaux"], "Un mot en « eu » prend souvent un « x »."],
  [11, "Comment s'écrit ce mot : celui qui éclaire la nuit ?", "la lampe", ["la lanpe", "la lempe", "la lamppe"], "Devant « p », « b » et « m », on écrit « m »."],
  [11, "Comment s'écrit ce mot : on le met sur une lettre ?", "un timbre", ["un tinbre", "un timbbre", "un tymbre"], "Devant « b », on écrit « m »."],
  [11, "Quel est le féminin de « un acteur » ?", "une actrice", ["une acteure", "une acteuse", "une actrisse"], "Un acteur, une actrice."],
  [11, "Quel est le féminin de « heureux » ?", "heureuse", ["heureuxe", "heureusse", "heureue"], "Un mot en « eux » devient « euse »."],
  [12, trou("Les filles sont … hier."), "arrivées", ["arrivé", "arrivés", "arriver"], "Avec « être », on accorde : féminin et pluriel, « ées »."],
  [12, trou("Mon frère et moi sommes … tôt."), "partis", ["parti", "parties", "partit"], "Avec « être », on accorde : nous sommes plusieurs, « partis »."],
  [12, trou("La porte est …"), "ouverte", ["ouvert", "ouvertes", "ouvrit"], "« Porte » est féminin : la porte est ouverte."],
  [12, trou("Je les … tous les jours."), "vois", ["voit", "voient", "voie"], "Le sujet est « je » : je vois. « les » n'est pas le sujet."],
  [12, trou("Les chiens que je … dorment."), "garde", ["gardent", "gardes", "gardé"], "Qui garde ? C'est « je » : je garde."],
  [12, trou("Tes amis et toi … bien."), "jouez", ["jouent", "joues", "jouer"], "Tes amis et toi, c'est « vous » : vous jouez."],
  [12, "Comment écrit-on ce mot : de façon lente ?", "lentement", ["lentemment", "lentemant", "lanteman"], "« lente » + « ment » : lentement."],
  [12, "Quel mot est bien écrit ?", "beaucoup", ["beaucoups", "baucoup", "beaucou"], "« beaucoup » ne change jamais."]
]);

const vocabulaire = liste([
  [11, "Que veut dire « relire » ?", "lire encore", ["mal lire", "ne pas lire", "lire avant"], "« re » veut dire « encore » : relire, refaire."],
  [11, "Que veut dire « impossible » ?", "pas possible", ["très possible", "possible encore", "un peu possible"], "« im » veut dire « pas » : impossible, imprudent."],
  [11, "Quel mot veut dire « pas heureux » ?", "malheureux", ["reheureux", "heureusement", "bienheureux"], "« mal » devant « heureux » donne le contraire."],
  [11, "Que fait un boulanger ?", "il fait du pain", ["il répare des voitures", "il coupe les cheveux", "il vend des livres"], "Le boulanger fait et vend du pain."],
  [11, "Quel mot est le plus fort ?", "gigantesque", ["grand", "moyen", "assez grand"], "« Gigantesque » veut dire très, très grand."],
  [11, "Quel est le contraire de « courageux » ?", "peureux", ["fort", "brave", "gentil"], "Une personne qui a peur est peureuse."],
  [11, "Où range-t-on des livres pour les prêter ?", "une bibliothèque", ["une boulangerie", "une pharmacie", "une gare"], "Dans une bibliothèque, on emprunte des livres."],
  [11, "Quel mot vient de « terre » ?", "un terrain", ["un tiroir", "une terreur", "un tour"], "« Terrain » est construit avec « terre »."],
  [12, "Que veut dire « avoir le cœur sur la main » ?", "être très généreux", ["avoir mal au cœur", "être malade", "avoir froid aux mains"], "C'est une expression : la personne est généreuse."],
  [12, "Que veut dire « donner sa langue au chat » ?", "ne pas trouver la réponse", ["nourrir un chat", "parler très fort", "tirer la langue"], "On le dit quand on ne sait pas répondre."],
  [12, "Que veut dire « être tête en l'air » ?", "être distrait", ["être grand", "regarder les oiseaux", "être fatigué"], "Une personne distraite oublie des choses."],
  [12, "Que veut dire « rarement » ?", "pas souvent", ["toujours", "très vite", "souvent"], "Rarement veut dire : pas souvent."],
  [12, "Que veut dire « transparent » ?", "on voit à travers", ["très coloré", "très lourd", "très solide"], "Le verre d'une fenêtre est transparent."],
  [12, "Quel mot veut dire « qui dure toujours » ?", "éternel", ["rapide", "ancien", "fragile"], "Éternel veut dire : sans fin."],
  [12, "Quel est le contraire de « augmenter » ?", "diminuer", ["grandir", "ajouter", "monter"], "Augmenter : plus. Diminuer : moins."],
  [12, "Que veut dire « imprudent » ?", "qui ne fait pas attention", ["qui est poli", "qui est très sage", "qui court vite"], "« im » veut dire « pas » : pas prudent."]
]);

function fractions(niveau) {
  if (niveau === 11) {
    if (Math.random() < 0.5) { const n = hasard(3, 8), h = n + hasard(1, 3); return question("Quelle fraction est plus grande que 1 ?", `${h}/${n}`, [`${n - 1}/${n}`, `1/${n}`, `${n}/${h}`, `${n - 1}/${h}`], `Le haut est plus grand que le bas : ${h}/${n} dépasse 1.`, { cle: "plus grande" }); }
    const n = tirer([4, 6, 8, 10]), a = hasard(1, n / 2), k = hasard(1, n / 2 - 1);
    return question(`Combien font ${a + k}/${n} − ${k}/${n} ?`, `${a}/${n}`, [`${a + 2 * k}/${n}`, `${a + 1}/${n}`, `${a}/${2 * n}`, `${k + a + 1}/${n}`], `Les parts ont la même taille : ${a + k} − ${k} = ${a}.`);
  }
  const [t, r] = tirer([["1/2 + 1/4", "3/4"], ["1/2 + 1/8", "5/8"], ["1/4 + 1/8", "3/8"], ["1/3 + 1/6", "3/6"], ["1/2 + 1/6", "4/6"], ["1/5 + 1/10", "3/10"]]);
  if (Math.random() < 0.5) return question(`Combien font ${t} ?`, r, ["2/6", "1/8", "2/4", "2/12", "2/10", "2/15"].filter(x => { const [a, b] = x.split("/"), [c, d] = r.split("/"); return a * d !== b * c; }), `On met les parts à la même taille. Ça fait ${r}.`);
  const n = tirer([4, 5, 10]), k = hasard(2, n - 1), u = hasard(3, 9), total = n * u, reste = total - k * u;
  return question(`Tu as ${total} billes et tu en donnes les ${k}/${n}. Combien t'en reste-t-il ?`, reste, [k * u, reste + 1, reste - 1, reste + u, u + 1], `${total} ÷ ${n} = ${u}. Tu donnes ${k * u} billes. Il en reste ${reste}.`, { cle: "reste-t-il" });
}

const enEuros = c => (c % 100 ? `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €` : `${c / 100} €`);
function monnaie(niveau) {
  if (niveau === 11) {
    if (Math.random() < 0.5) { const s = hasard(2, 6), n = hasard(4, 9), p = s * n; return question(`Tu gagnes ${s} € par semaine. Combien de semaines pour avoir ${p} € ?`, n, [n + 1, n - 1, p - s, n + 2, n * 2], `${s} × ${n} = ${p} : il faut ${n} semaines.`, { cle: "semaines" }); }
    const p = hasard(3, 9) * 50 + 25, n = hasard(2, 4), t = p * n;
    return question(`Un livre coûte ${enEuros(p)}. Combien coûtent ${n} livres ?`, enEuros(t), [enEuros(t + 100), enEuros(t - 50), enEuros(t + 50), enEuros(p + n * 100)], `${n} × ${enEuros(p)} = ${enEuros(t)}.`, { cle: "coûtent" });
  }
  const p = hasard(3, 9) * 10, moitie = Math.random() < 0.5, r = moitie ? p / 2 : p - 5 * hasard(1, 3), baisse = p - r;
  if (moitie) return question(`Un jeu coûte ${p} €. Aujourd'hui, il est à moitié prix. Combien le paies-tu ?`, `${r} €`, [`${r + 5} €`, `${p - 2} €`, `${r - 5} €`, `${p} €`], `La moitié de ${p} € : ${r} €.`, { cle: "moitié" });
  const a = hasard(2, 5);
  return question(`Un jeu à ${p} € baisse de ${baisse} €. Tu en achètes ${a}. Combien paies-tu ?`, `${a * r} €`, [`${a * p} €`, `${r} €`, `${a * r + 5} €`, `${a * p - baisse} €`, `${a * r - 5} €`], `Le nouveau prix : ${r} €. Puis ${a} × ${r} = ${a * r} €.`, { cle: "baisse" });
}

function codage(niveau) {
  if (niveau === 11) {
    const a = hasard(3, 6), b = hasard(1, 2), n = hasard(3, 5), r = n * (a - b);
    return question(`Répète ${n} fois : avance de ${a}, recule de ${b}. De combien de cases as-tu avancé ?`, r, [n * a, n * (a + b), r + n, r + 1, r - 1], `À chaque tour, tu avances de ${a} − ${b} = ${a - b}. ${n} × ${a - b} = ${r}.`, { cle: "Répète" });
  }
  if (Math.random() < 0.5) {
    const d = hasard(1, 3), h = hasard(1, 3), n = hasard(3, 6), droite = Math.random() < 0.5, r = n * (droite ? d : h);
    return question(`Répète ${n} fois : ${"→ ".repeat(d)}${"↑ ".repeat(h).trim()}. De combien de cases vas-tu ${droite ? "à droite" : "en haut"} ?`, r, [n * (d + h), r + 1, r - 1, n * (droite ? h : d), r + n], `${n} fois ${droite ? d : h} : ${r} cases.`, { cle: droite ? "à droite" : "en haut" });
  }
  const s = hasard(8, 20), pair = s % 2 === 0;
  return question(`Si le nombre est pair, prends la moitié. Sinon, ajoute 1. Que donne ${s} ?`, pair ? s / 2 : s + 1, [pair ? s + 1 : Math.floor(s / 2), s, s * 2, s + 2, s - 1], `${s} est ${pair ? `pair : la moitié, c'est ${s / 2}` : `impair : ${s} + 1 = ${s + 1}`}.`, { cle: "Si" });
}

const IMAGES = ["🍎", "🐱", "🚗", "🌙", "⭐", "🐟", "🎈", "🌳", "🔑", "🎁", "🐸", "☂️", "🍌", "⚽", "🦋", "🏠"];
function memoire(niveau) {
  const n = niveau === 11 ? 6 : 7, suite = melanger(IMAGES).slice(0, n), k = hasard(0, n - 2);
  const montrer = `<div class="suite-memo">${suite.map(x => `<span>${x}</span>`).join("")}</div>`;
  return question(`Quelle image était juste après ${suite[k]} ?`, suite[k + 1], suite.filter((_, i) => i !== k && i !== k + 1), `La suite était : ${suite.join(" ")}`, { montrer, duree: 1500 + 900 * n, cle: "après" });
}

const savoir = liste([
  [11, "Quel est le plus grand océan du monde ?", "l'océan Pacifique", ["l'océan Atlantique", "l'océan Indien", "la mer Méditerranée"], "Le Pacifique est le plus grand océan."],
  [11, "Quelle est la capitale de l'Italie ?", "Rome", ["Madrid", "Berlin", "Lisbonne"], "Rome est la capitale de l'Italie."],
  [11, "Quelle est la capitale de l'Espagne ?", "Madrid", ["Rome", "Lisbonne", "Bruxelles"], "Madrid est la capitale de l'Espagne."],
  [11, "Quel fleuve passe à Paris ?", "la Seine", ["la Loire", "le Rhône", "la Garonne"], "La Seine traverse Paris."],
  [11, "Quelle est la plus haute montagne de France ?", "le mont Blanc", ["le Vésuve", "l'Everest", "le puy de Dôme"], "Le mont Blanc est dans les Alpes."],
  [11, "Combien d'années y a-t-il dans un siècle ?", "100", ["10", "50", "1000"], "Un siècle dure 100 ans."],
  [12, "En quelle année a commencé la Révolution française ?", "1789", ["1515", "1914", "1945"], "La Révolution française commence en 1789."],
  [12, "Qui a peint la Joconde ?", "Léonard de Vinci", ["Pablo Picasso", "Claude Monet", "Vincent van Gogh"], "Léonard de Vinci a peint la Joconde."],
  [12, "Sur quel continent se trouve l'Égypte ?", "l'Afrique", ["l'Europe", "l'Océanie", "l'Amérique"], "L'Égypte est en Afrique, avec ses pyramides."],
  [12, "Quel roi a fait construire le grand château de Versailles ?", "Louis XIV", ["Charlemagne", "Napoléon", "Clovis"], "Louis XIV était appelé le Roi-Soleil."],
  [12, "Quel est le plus grand pays du monde ?", "la Russie", ["la France", "le Japon", "le Brésil"], "La Russie est le plus grand pays."],
  [12, "Combien de minutes y a-t-il dans deux heures et demie ?", "150", ["120", "130", "250"], "60 + 60 + 30 = 150 minutes."]
]);
const sciences = liste([
  [11, "Quelle est la plus grande planète du système solaire ?", "Jupiter", ["la Terre", "Mars", "Vénus"], "Jupiter est la plus grande planète."],
  [11, "Que fabriquent les plantes vertes avec la lumière ?", "leur nourriture", ["du plastique", "du sel", "du fer"], "Avec la lumière, l'eau et l'air, elles fabriquent leur nourriture."],
  [11, "Comment s'appelle un animal qui mange des plantes ?", "un herbivore", ["un carnivore", "un insecte", "un reptile"], "La vache est un herbivore."],
  [11, "À quoi servent les poumons ?", "à respirer", ["à digérer", "à penser", "à marcher"], "L'air entre dans les poumons."],
  [11, "Comment s'appelle l'eau à l'état solide ?", "la glace", ["la vapeur", "la pluie", "le brouillard"], "L'eau gèle à 0 degré : elle devient de la glace."],
  [11, "La baleine est-elle un poisson ?", "non, c'est un mammifère", ["oui, un très grand poisson", "non, c'est un reptile", "non, c'est un oiseau"], "La baleine respire de l'air et allaite son petit."],
  [12, "En combien de temps la Terre fait-elle le tour du Soleil ?", "un an", ["un jour", "un mois", "dix ans"], "La Terre tourne autour du Soleil en un an environ."],
  [12, "Quelle partie de la plante boit l'eau du sol ?", "les racines", ["les fleurs", "les fruits", "les feuilles"], "Les racines boivent l'eau et tiennent la plante."],
  [12, "Pourquoi voit-on la Lune briller ?", "le Soleil l'éclaire", ["elle est en feu", "elle a des lampes", "elle est une étoile"], "La Lune renvoie la lumière du Soleil."],
  [12, "Quel objet laisse passer l'électricité ?", "un fil de cuivre", ["une gomme", "un bâton de bois", "un verre"], "Les métaux, comme le cuivre, laissent passer l'électricité."],
  [12, "Comment s'appelle un animal qui a des os dans le dos ?", "un vertébré", ["un insecte", "un mollusque", "un ver"], "Les vertébrés ont une colonne vertébrale."],
  [12, "Quel organe envoie le sang dans tout le corps ?", "le cœur", ["le cerveau", "l'estomac", "le foie"], "Le cœur est un muscle qui pousse le sang."]
]);
const comprendre = liste([
  [11, "Une IA donne une réponse étonnante. Que fais-tu ?", "je vérifie ailleurs", ["je la crois tout de suite", "je la copie", "je l'envoie à tout le monde"], "Une IA peut se tromper : on vérifie dans un livre ou avec un adulte."],
  [11, "Avec quoi une IA apprend-elle ?", "avec beaucoup d'exemples", ["avec un seul livre", "avec de la magie", "en dormant"], "On lui montre énormément d'exemples."],
  [11, "Pourquoi une IA peut-elle inventer une réponse fausse ?", "elle cherche une suite probable", ["elle veut être méchante", "elle est fatiguée", "elle s'ennuie"], "Elle assemble des mots probables. Ils peuvent être faux."],
  [12, "Des exemples montrent seulement des chats noirs. Que risque l'IA ?", "de mal voir les chats blancs", ["de devenir noire", "de miauler", "de s'arrêter"], "Si les exemples ne sont pas variés, l'IA se trompe."],
  [12, "Une photo peut-elle être fabriquée par une IA ?", "oui, et elle peut sembler vraie", ["non, jamais", "oui, mais toujours en noir et blanc", "seulement les dessins"], "Une image peut sembler vraie sans l'être."],
  [12, "Qui est responsable de ce que tu envoies ?", "moi, même si une IA m'a aidé", ["l'IA toute seule", "personne", "mon ordinateur"], "L'IA est un outil. C'est toi qui décides."]
]);
const demander = liste([
  [11, "Quelle demande est la plus claire ?", "Donne 3 idées de jeux pour 2 enfants, dehors.", ["Des jeux.", "Aide-moi.", "Fais un truc bien."], "Elle dit combien, pour qui et où."],
  [11, "La réponse est trop longue. Que demandes-tu ?", "Redis-le en 2 phrases.", ["Tais-toi.", "Encore plus long.", "Pourquoi ?"], "On dit exactement ce qu'on veut."],
  [11, "Que ne faut-il jamais écrire à une IA ?", "son adresse et son nom", ["une question de maths", "le titre d'un livre", "le nom d'un animal"], "On garde ses informations privées pour soi."],
  [12, "Tu veux apprendre, pas copier. Que demandes-tu ?", "Donne-moi un indice, pas la réponse.", ["Fais mon devoir.", "Écris tout pour moi.", "Donne juste la réponse."], "Avec un indice, c'est toi qui cherches."],
  [12, "La réponse n'est pas bonne. Que fais-tu ?", "je précise ma demande", ["je répète pareil", "j'abandonne", "j'écris en majuscules"], "On ajoute ce qui manquait dans la demande."],
  [12, "Comment savoir si une réponse est vraie ?", "Je demande la source et je vérifie.", ["Je regarde si elle est longue.", "Je regarde si elle est polie.", "Je la relis très vite."], "Une source permet de vérifier."]
]);

export const EXPERTS = { calcul, logique, mesures, conjugaison, memoire, mots, orthographe, vocabulaire, fractions, monnaie, codage, savoir, sciences, "ia-comprendre": comprendre, "ia-demander": demander };
