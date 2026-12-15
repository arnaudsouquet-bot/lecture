// Salles « Savoir » et « Sciences » : des questions de culture générale. Faits choisis parmi les plus sûrs ;
// les approximations sont listées dans RELECTURE.md. Chaque fait : [palier 1 à 3, question, bonne, [3 fausses], explication].
import { question, tirer } from "./commun.js";

export const SAVOIR = [
  [1, "Quelle est la capitale de la France ?", "Paris", ["Lyon", "Marseille", "Lille"], "Paris est la capitale de la France."],
  [1, "Sur quel continent se trouve la France ?", "l'Europe", ["l'Afrique", "l'Asie", "l'Amérique"], "La France est en Europe."],
  [1, "Quel animal a une trompe ?", "l'éléphant", ["la girafe", "le lion", "le zèbre"], "L'éléphant attrape sa nourriture avec sa trompe."],
  [1, "Combien de pattes a une araignée ?", "8", ["6", "4", "10"], "Une araignée a 8 pattes. Ce n'est pas un insecte."],
  [1, "Combien de pattes a un insecte ?", "6", ["8", "4", "10"], "Les insectes, comme la fourmi, ont 6 pattes."],
  [1, "Quelle tour célèbre se trouve à Paris ?", "la tour Eiffel", ["la tour de Pise", "Big Ben", "la tour de Londres"], "La tour Eiffel est à Paris."],
  [1, "Quelles sont les couleurs du drapeau français ?", "bleu, blanc, rouge", ["vert, blanc, rouge", "noir, rouge, jaune", "bleu, jaune, rouge"], "Le drapeau français est bleu, blanc, rouge."],
  [1, "Combien y a-t-il de jours dans une semaine ?", "7", ["5", "10", "12"], "Une semaine a 7 jours, du lundi au dimanche."],
  [1, "Que mange surtout le panda ?", "du bambou", ["du poisson", "de la viande", "des fourmis"], "Le panda mange surtout du bambou."],
  [1, "Quel animal pond des œufs ?", "la poule", ["la vache", "le chat", "le cheval"], "La poule pond des œufs."],
  [2, "Combien y a-t-il de jours dans une année ?", "365", ["100", "300", "500"], "Une année a 365 jours, et 366 les années bissextiles."],
  [2, "Quelle est la capitale de l'Italie ?", "Rome", ["Madrid", "Berlin", "Venise"], "Rome est la capitale de l'Italie."],
  [2, "Quelle est la capitale de l'Espagne ?", "Madrid", ["Rome", "Lisbonne", "Barcelone"], "Madrid est la capitale de l'Espagne."],
  [2, "Quelle est la capitale du Royaume-Uni ?", "Londres", ["Paris", "Dublin", "Berlin"], "Londres est la capitale du Royaume-Uni."],
  [2, "Quel pays a la forme d'une botte ?", "l'Italie", ["la France", "l'Espagne", "le Japon"], "Sur une carte, l'Italie ressemble à une botte."],
  [2, "Où vit le kangourou à l'état sauvage ?", "en Australie", ["en Afrique", "en Europe", "au Canada"], "Le kangourou vit en Australie."],
  [2, "Dans quel pays sont les grandes pyramides de Gizeh ?", "l'Égypte", ["le Mexique", "la Grèce", "l'Inde"], "Les pyramides de Gizeh sont en Égypte."],
  [2, "Qu'est-ce que le Sahara ?", "un désert", ["une forêt", "une mer", "une montagne"], "Le Sahara est un immense désert d'Afrique."],
  [2, "Quel est le plus grand animal du monde ?", "la baleine bleue", ["l'éléphant", "la girafe", "le requin blanc"], "La baleine bleue est le plus grand animal du monde."],
  [2, "Comment s'appelle l'hymne de la France ?", "La Marseillaise", ["La Parisienne", "Frère Jacques", "Au clair de la lune"], "L'hymne national français est La Marseillaise."],
  [2, "À quelle époque vivaient les chevaliers dans les châteaux forts ?", "au Moyen Âge", ["à la préhistoire", "au temps des dinosaures", "aujourd'hui"], "Les chevaliers vivaient au Moyen Âge."],
  [3, "Quel est le plus grand océan du monde ?", "l'océan Pacifique", ["l'océan Atlantique", "l'océan Indien", "la mer Méditerranée"], "Le Pacifique est le plus grand océan."],
  [3, "Quelle est la plus haute montagne de France ?", "le mont Blanc", ["le mont Ventoux", "le Puy de Dôme", "le Canigou"], "Le mont Blanc, dans les Alpes, est la plus haute montagne de France."],
  [3, "Quel est le plus long fleuve de France ?", "la Loire", ["la Seine", "le Rhône", "la Garonne"], "La Loire est le plus long fleuve de France."],
  [3, "Qui a peint la Joconde ?", "Léonard de Vinci", ["Picasso", "Van Gogh", "Monet"], "La Joconde a été peinte par Léonard de Vinci."],
  [3, "En quelle année des hommes ont-ils marché sur la Lune pour la première fois ?", "1969", ["1789", "1900", "2000"], "Neil Armstrong a marché sur la Lune en 1969."],
  [3, "Les dinosaures ont disparu il y a environ combien d'années ?", "66 millions", ["2 000", "10 000", "1 million"], "Les dinosaures ont disparu il y a environ 66 millions d'années, bien avant les humains."],
  [3, "Quelle langue parle-t-on au Brésil ?", "le portugais", ["l'espagnol", "le brésilien", "l'anglais"], "Au Brésil, on parle portugais."],
  [3, "Quelle est la capitale du Japon ?", "Tokyo", ["Pékin", "Séoul", "Osaka"], "Tokyo est la capitale du Japon."],
  [3, "Le dauphin est-il un poisson ?", "non, un mammifère", ["oui, un poisson", "non, un oiseau", "non, un reptile"], "Le dauphin est un mammifère : il respire de l'air et allaite ses petits."]
];

export const SCIENCES = [
  [1, "Sur quelle planète vivons-nous ?", "la Terre", ["Mars", "la Lune", "le Soleil"], "Nous vivons sur la Terre."],
  [1, "Quel organe fait circuler le sang ?", "le cœur", ["les poumons", "l'estomac", "le cerveau"], "Le cœur est une pompe qui fait circuler le sang."],
  [1, "Avec quoi respirons-nous ?", "les poumons", ["le cœur", "l'estomac", "les os"], "L'air entre dans les poumons."],
  [1, "Que devient une chenille ?", "un papillon", ["une abeille", "une araignée", "un ver"], "La chenille se transforme en papillon."],
  [1, "Que devient un têtard ?", "une grenouille", ["un poisson", "un serpent", "une tortue"], "Le têtard devient une grenouille."],
  [1, "Que devient l'eau quand elle gèle ?", "de la glace", ["de la vapeur", "du sable", "du lait"], "Quand il fait très froid, l'eau gèle et devient de la glace."],
  [1, "Avec quel sens sent-on les odeurs ?", "l'odorat", ["la vue", "l'ouïe", "le toucher"], "On sent les odeurs avec le nez : c'est l'odorat."],
  [1, "Combien avons-nous de sens ?", "5", ["3", "4", "10"], "La vue, l'ouïe, l'odorat, le goût et le toucher : 5 sens."],
  [1, "D'où vient la pluie ?", "des nuages", ["du Soleil", "de la Lune", "du vent"], "Les nuages sont faits de gouttes d'eau qui tombent en pluie."],
  [1, "Qu'est-ce que le Soleil ?", "une étoile", ["une planète", "un satellite", "une comète"], "Le Soleil est une étoile, la plus proche de la Terre."],
  [2, "Combien de planètes tournent autour du Soleil ?", "8", ["7", "9", "12"], "Il y a 8 planètes dans le système solaire."],
  [2, "Quelle planète est la plus proche du Soleil ?", "Mercure", ["la Terre", "Mars", "Jupiter"], "Mercure est la planète la plus proche du Soleil."],
  [2, "Quelle planète appelle-t-on la planète rouge ?", "Mars", ["Vénus", "Jupiter", "Saturne"], "Mars est rouge à cause de la rouille de son sol."],
  [2, "Autour de quoi tourne la Lune ?", "autour de la Terre", ["autour de Mars", "autour d'elle-même seulement", "autour d'une étoile filante"], "La Lune tourne autour de la Terre."],
  [2, "En combien de temps la Terre fait-elle le tour du Soleil ?", "un an", ["un jour", "un mois", "une semaine"], "La Terre fait le tour du Soleil en un an."],
  [2, "En combien de temps la Terre tourne-t-elle sur elle-même ?", "un jour", ["une heure", "un mois", "un an"], "La Terre fait un tour sur elle-même en un jour : c'est le jour et la nuit."],
  [2, "Comment respire un poisson ?", "avec des branchies", ["avec des poumons", "avec son nez", "il ne respire pas"], "Le poisson prend l'air dissous dans l'eau avec ses branchies."],
  [2, "Comment appelle-t-on un animal qui mange seulement des plantes ?", "un herbivore", ["un carnivore", "un omnivore", "un insectivore"], "La vache est herbivore : elle mange des plantes."],
  [2, "Qu'est-ce qu'un aimant attire ?", "le fer", ["le bois", "le plastique", "le verre"], "Un aimant attire le fer et certains métaux."],
  [2, "Quel animal est un insecte ?", "la fourmi", ["l'araignée", "l'escargot", "le ver de terre"], "La fourmi a 6 pattes : c'est un insecte."],
  [2, "Que font les plantes avec la lumière du soleil ?", "leur nourriture", ["de la pluie", "du bruit", "de la neige"], "Avec la lumière, l'eau et l'air, la plante fabrique sa nourriture."],
  [3, "Quelle est la plus grosse planète du système solaire ?", "Jupiter", ["la Terre", "Mars", "Mercure"], "Jupiter est la plus grosse planète."],
  [3, "À quelle température l'eau gèle-t-elle ?", "0 °C", ["10 °C", "100 °C", "50 °C"], "L'eau pure gèle à 0 degré."],
  [3, "À quelle température l'eau bout-elle ?", "100 °C", ["0 °C", "50 °C", "1000 °C"], "Au niveau de la mer, l'eau bout à 100 degrés."],
  [3, "Quand l'eau chauffe très fort, que devient-elle ?", "de la vapeur", ["de la glace", "du sel", "de la neige"], "L'eau qui chauffe s'évapore : elle devient de la vapeur."],
  [3, "De quel gaz avons-nous besoin pour vivre ?", "l'oxygène", ["la fumée", "l'hélium", "le gaz carbonique"], "Nous respirons l'oxygène de l'air."],
  [3, "Combien d'os a un adulte ?", "environ 206", ["environ 20", "environ 50", "environ 1000"], "Un adulte a environ 206 os."],
  [3, "Quel organe commande tout le corps ?", "le cerveau", ["le cœur", "l'estomac", "les poumons"], "Le cerveau commande le corps, à travers les nerfs."],
  [3, "Où va la nourriture après la bouche ?", "dans l'estomac", ["dans les poumons", "dans le cœur", "dans le cerveau"], "La nourriture descend dans l'estomac, où elle est digérée."],
  [3, "Combien un enfant a-t-il de dents de lait ?", "20", ["10", "32", "50"], "Un enfant a 20 dents de lait."]
];

const palier = niveau => (niveau <= 3 ? 1 : niveau <= 6 ? 2 : 3);
// palier du niveau, avec parfois une question d'un palier plus facile
function banque(faits) {
  return niveau => {
    const p = palier(niveau), cible = p > 1 && Math.random() < 0.25 ? p - 1 : p;
    const [, enonce, bonne, fausses, explication] = tirer(faits.filter(f => f[0] === cible));
    return question(enonce, bonne, fausses, explication);
  };
}
export const savoir = banque(SAVOIR);
export const sciences = banque(SCIENCES);
