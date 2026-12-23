// Salle « Lecture des mots » : les mots piégés (homophones). Phrases écrites par l'IA, à relire (RELECTURE.md).
// [Arnaud 2026-12-15, PLAN-DOJO.md étape 4] a/à, son/sont, et/est…
import { question, tirer, MAJ } from "./commun.js";

export const PAIRES = {
  "a/à": { regle: "On peut dire « avait » ? Alors c'est « a ». Sinon, c'est « à ».", phrases: [
    ["Tom … un vélo rouge.", "a"], ["Elle … faim ce matin.", "a"], ["Mon chien … une balle bleue.", "a"], ["Il … gagné la course.", "a"], ["Papa … une grande voiture.", "a"],
    ["Je vais … la piscine.", "à"], ["Il joue … la balle.", "à"], ["Nous rentrons … la maison.", "à"], ["C'est … toi de jouer.", "à"], ["Elle habite … Paris.", "à"]] },
  "et/est": { regle: "On peut dire « était » ? Alors c'est « est ». On peut dire « et puis » ? Alors c'est « et ».", phrases: [
    ["Le ciel … tout bleu.", "est"], ["Ma sœur … malade.", "est"], ["Le gâteau … dans le four.", "est"], ["Il … très tard.", "est"], ["Ce ninja … très rapide.", "est"],
    ["J'ai un chat … un chien.", "et"], ["Il mange du pain … du fromage.", "et"], ["Elle court … elle saute.", "et"], ["Paul … Lina jouent ensemble.", "et"], ["Il fait gris … froid.", "et"]] },
  "son/sont": { regle: "On peut dire « étaient » ? Alors c'est « sont ». Sinon, c'est « son » : le sien.", phrases: [
    ["Les enfants … dans la cour.", "sont"], ["Mes amis … très gentils.", "sont"], ["Ils … partis à l'école.", "sont"], ["Les pommes … mûres.", "sont"], ["Où … mes chaussures ?", "sont"],
    ["Il range … cartable.", "son"], ["Elle cherche … chat.", "son"], ["Léo prend … vélo.", "son"], ["Le roi met … manteau.", "son"], ["Il a perdu … sabre.", "son"]] },
  "on/ont": { regle: "On peut dire « avaient » ? Alors c'est « ont ». On peut dire « il » ? Alors c'est « on ».", phrases: [
    ["Mes parents … une maison.", "ont"], ["Les ninjas … un secret.", "ont"], ["Ils … fini leurs devoirs.", "ont"], ["Les chats … faim.", "ont"], ["Elles … beaucoup ri.", "ont"],
    ["… va au parc ce soir.", "on"], ["Demain, … part en vacances.", "on"], ["Ici, … parle doucement.", "on"], ["… mange à midi.", "on"], ["Quand … a froid, il faut un pull.", "on"]] },
  "ou/où": { regle: "On peut dire « ou bien » ? Alors c'est « ou ». Pour un lieu, c'est « où ».", phrases: [
    ["… est ton sac ?", "où"], ["Je sais … il habite.", "où"], ["… vas-tu ?", "où"], ["La ville … je suis né est petite.", "où"], ["Dis-moi … est le trésor.", "où"],
    ["Tu veux du lait … du jus ?", "ou"], ["Viens lundi … mardi.", "ou"], ["Rouge … bleu, choisis vite.", "ou"], ["Il joue dehors … il lit.", "ou"], ["Un chat … un chien ?", "ou"]] },
  "ce/se": { regle: "Devant un verbe, c'est « se » : il se lave. Devant un nom, c'est « ce » : ce chien.", phrases: [
    ["Il … lave les mains.", "se"], ["Elle … cache derrière l'arbre.", "se"], ["Le chat … roule dans l'herbe.", "se"], ["Ils … lèvent tôt.", "se"], ["Le ninja … prépare au combat.", "se"],
    ["… chien aboie fort.", "ce"], ["J'aime … livre.", "ce"], ["… matin, il pleut.", "ce"], ["Regarde … bateau !", "ce"], ["… gâteau est délicieux.", "ce"]] },
  "ces/ses": { regle: "« ses » veut dire « les siens ». « ces » montre quelque chose : ces fleurs-là.", phrases: [
    ["Il range … jouets (les siens).", "ses"], ["Elle met … bottes (les siennes).", "ses"], ["Le ninja aiguise … sabres (les siens).", "ses"], ["Léa appelle … amies (les siennes).", "ses"], ["Il lave … mains (les siennes).", "ses"],
    ["Regarde … oiseaux-là !", "ces"], ["… fleurs-là sentent bon.", "ces"], ["Tu vois … nuages-là ?", "ces"], ["J'aime … chaussures-là.", "ces"], ["… gâteaux-là sont pour la fête.", "ces"]] },
  "mais/mes": { regle: "On peut dire « pourtant » ? Alors c'est « mais ». « mes » veut dire « les miens ».", phrases: [
    ["Je cherche … clés.", "mes"], ["… amis viennent jouer.", "mes"], ["J'ai rangé … crayons.", "mes"], ["… parents sont au travail.", "mes"], ["Où sont … chaussons ?", "mes"],
    ["Il pleut, … je sors quand même.", "mais"], ["Je voulais venir, … je suis malade.", "mais"], ["C'est petit … très lourd.", "mais"], ["Il court vite, … il tombe.", "mais"], ["J'aime les pommes, … pas les poires.", "mais"]] },
  "peu/peut": { regle: "On peut dire « pouvait » ? Alors c'est « peut ». Sinon, c'est « peu » : pas beaucoup.", phrases: [
    ["Il … sauter très haut.", "peut"], ["Elle … venir demain.", "peut"], ["Le ninja … grimper au mur.", "peut"], ["On … jouer dehors.", "peut"], ["Ce chat … dormir longtemps.", "peut"],
    ["Il reste un … de soupe.", "peu"], ["J'ai … de temps.", "peu"], ["Mets un … de sel.", "peu"], ["Elle mange … le soir.", "peu"], ["Attends un … !", "peu"]] },
  "la/là": { regle: "On peut dire « ici » ? Alors c'est « là », avec un accent.", phrases: [
    ["Je suis … !", "là"], ["Reste …, ne bouge pas.", "là"], ["Il est …, derrière la porte.", "là"], ["Qui est … ?", "là"], ["Pose ton sac …, sur la chaise.", "là"],
    ["… porte est ouverte.", "la"], ["Ferme … fenêtre.", "la"], ["Je vois … mer.", "la"], ["… lune brille.", "la"], ["Il prend … clé.", "la"]] },
  "c'est/s'est": { regle: "On peut dire « cela est » ? Alors c'est « c'est ». Avec il ou elle devant un verbe, c'est « s'est ».", phrases: [
    ["Il … caché sous le lit.", "s'est"], ["Elle … levée tôt.", "s'est"], ["Le chat … sauvé.", "s'est"], ["Le ninja … entraîné.", "s'est"], ["Il … fait mal au genou.", "s'est"],
    ["… mon meilleur ami.", "c'est"], ["… l'heure de manger.", "c'est"], ["… très joli !", "c'est"], ["Regarde, … un renard.", "c'est"], ["… à toi de jouer.", "c'est"]] }
};

// paires ouvertes à chaque niveau ; au niveau 8 et plus, ces/ses/c'est/s'est se mélangent (4 choix)
const ORDRE = ["a/à", "et/est", "son/sont", "on/ont", "ou/où", "ce/se", "ces/ses", "mais/mes", "peu/peut", "la/là", "c'est/s'est"];
const OUVERTES = [2, 3, 5, 7, 9, 11, 11, 11, 11, 11];
const QUATRE = ["ces", "ses", "c'est", "s'est"];
// au niveau 8 et plus, un piège de plus (faux dans toutes les phrases de la paire) : tu as, tu es, je peux, il met, il l'a
const PLUS = { "a/à": ["a", "à", "as"], "et/est": ["et", "est", "es"], "peu/peut": ["peu", "peut", "peux"], "mais/mes": ["mais", "mes", "met"],
  "la/là": ["la", "là", "l'a"], "ces/ses": QUATRE, "c'est/s'est": QUATRE };

// [v36] dès le niveau 3, un troisième mot (faux) : avec 2 choix, on réussit une fois sur deux au hasard
const TROIS = { "son/sont": ["son", "sont", "sons"], "ce/se": ["ce", "se", "ceux"] };
function motsProposes(paire, bonne, niveau) {
  if (niveau >= 8 && PLUS[paire]) return PLUS[paire];
  if (niveau < 3) return paire.split("/");
  if (PLUS[paire] && PLUS[paire] !== QUATRE) return PLUS[paire];
  if (TROIS[paire]) return TROIS[paire];
  if (paire === "on/ont") return ["on", "ont", bonne === "ont" ? "sont" : "son"]; // on, ont, son, sont se confondent
  return paire.split("/");
}

export default function pieges(niveau) {
  const ouvertes = ORDRE.slice(0, OUVERTES[niveau - 1]);
  const aTrois = p => motsProposes(p, "", niveau).length >= 3 || p === "on/ont";
  const paire = tirer(niveau >= 3 && Math.random() < 0.85 ? ouvertes.filter(aTrois) : ouvertes);
  const { regle, phrases } = PAIRES[paire], [phrase, bonne] = tirer(phrases);
  const mots = motsProposes(paire, bonne, niveau);
  const debut = phrase.startsWith("…"), ecrire = m => (debut ? MAJ(m) : m);
  return question(`Quel mot va dans le trou ? « ${phrase} »`, ecrire(bonne), mots.map(ecrire), regle, { nb: mots.length });
}
