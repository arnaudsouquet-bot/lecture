// [v46, PLAN-BOSS.md étape B2] Le Dojo prépare les combats : sceaux des boss, force du ninja et mission du jour.
// Une série réussie compte pour SON domaine. Clé « ile » : « series » (séries réussies par domaine, en tout) et « depart »
// (ce compte au moment où le boss est arrivé sur sa case). Clé « mission » : domaines du jour et coffres à ouvrir.
import { lire, ecrire } from "./store.js";
import { ILE, MISSION, JEU_DE_SPECIALITE, ECHOPPE } from "./config.js";
import { CASES_BOSS } from "./iles.js";
import { etatIle, bossActuel, region, rangBattu, enregistrer, domaineAAider } from "./ile.js";
import { etatMonde } from "./monde.js";
import { etatEchoppe, estDebloque, niveauDe, terminer } from "./jeux.js";
import { choisirSalle, salleDuJeu } from "./salles.js";
import { jour } from "./outils.js";
import { cielDuJour } from "./ciel.js";
import { gagnerMateriau } from "./equipement.js";
import { aller } from "./session.js";

/* ---------- le sceau et la force ---------- */

export const seriesDe = (e, salle) => (e.series || {})[salle] || 0;

// ce que le Dojo a déjà apporté contre ce boss : { requis, faites, ouvert, force, coups }
export function preparation(m, e = etatIle()) {
  const total = Math.max(0, seriesDe(e, region(m.region).salle) - ((e.depart || {})[m.id] || 0));
  const requis = m.conquis ? 0 : ILE.sceaux[m.rang - 1] || 0;
  const force = Math.min(ILE.forceMax, Math.max(0, total - requis), Math.max(0, m.coups - ILE.coupsMin));
  // [v51] jour de boss enragés dans ce domaine : 2 coups de plus, jusqu'à ce qu'une leçon casse le malus
  const c = cielDuJour(), enrage = c.cle === "enrages" && !c.casse && c.salle.cle === region(m.region).salle ? ILE.coupsEnrages : 0;
  return { requis, faites: Math.min(total, requis), ouvert: total >= requis, force, enrage, coups: m.coups - force + enrage };
}

/* ---------- le bon jeu pour s'entraîner ---------- */

// le jeu d'une spécialité (celle des questions ratées), sinon le jeu ouvert de la région où l'enfant est le moins avancé
export function jeuPour(m, specialite = null) {
  const ouverts = region(m.region).specs.map(s => JEU_DE_SPECIALITE[s]).filter(id => id && estDebloque(id));
  const voulu = JEU_DE_SPECIALITE[specialite];
  return ouverts.includes(voulu) ? voulu : ouverts.sort((a, b) => niveauDe(a) - niveauDe(b))[0] || null;
}
let cible = null; // le boss pour lequel l'enfant s'entraîne : l'écran « bravo » propose d'y retourner
export const bossVise = () => cible;
export const oublierBoss = () => { cible = null; };
export function entrainerPour(m, specialite = null) {
  const id = jeuPour(m, specialite);
  cible = m.id;
  choisirSalle(region(m.region).salle);
  aller(id || "salle");
}

/* ---------- la mission du jour ---------- */

// un jour manqué ne fait rien perdre : pas de série de jours, et un coffre gagné attend d'être ouvert
export function etatMission() {
  const m = { jour: jour(), domaines: [], coffres: 0, ...lire("mission", {}) };
  return m.jour === jour() ? m : { ...m, jour: jour(), domaines: [] };
}
// les pouvoirs proposés dans le coffre : l'enfant choisit, rien n'est tiré à sa place
export const pouvoirsDuCoffre = () => ECHOPPE.pouvoirs.filter(p => (etatEchoppe().sac[p.cle] || 0) < ECHOPPE.stockMax);
export async function ouvrirCoffre(cle) {
  const m = etatMission();
  if (!m.coffres) return false;
  const pris = ecrire("mission", { ...m, coffres: m.coffres - 1 });
  if (cle) { const ech = etatEchoppe(); await Promise.all([pris, ecrire("echoppe", { ...ech, sac: { ...ech.sac, [cle]: (ech.sac[cle] || 0) + 1 } })]); }
  else await Promise.all([pris, terminer(MISSION.etoiles, "accueil")]); // sac plein : des étoiles
  return true;
}

/* ---------- une série réussie ---------- */

// rend ce qu'elle a changé, pour l'écran de fin : sceaux ouverts ou avancés, force gagnée, mission
export async function serieReussie(salle) {
  const e = etatIle(), apres = { ...e, series: { ...e.series, [salle]: seriesDe(e, salle) + 1 } };
  const ouverts = etatMonde().ouverts;
  const boss = CASES_BOSS.filter(m => ouverts.includes(m.region) && region(m.region).salle === salle && rangBattu(e, m.id) < ILE.rangs)
    .map(m => { const b = bossActuel(m.id, e); return { b, av: preparation(b, e), ap: preparation(b, apres) }; });
  const nMateriau = domaineAAider() === salle ? 2 : 1; // [v52] deux matériaux dans le domaine le moins travaillé
  const mission = etatMission(), nouveau = mission.domaines.length < MISSION.domaines && !mission.domaines.includes(salle);
  const domaines = nouveau ? [...mission.domaines, salle] : mission.domaines, coffre = nouveau && domaines.length === MISSION.domaines;
  await Promise.all([
    enregistrer({ series: apres.series }),
    gagnerMateriau(salle, nMateriau),
    nouveau ? ecrire("mission", { ...mission, domaines, coffres: mission.coffres + (coffre ? 1 : 0) }) : null
  ]);
  return {
    salle, nMateriau, nouveau, coffre, faits: domaines.length,
    ouverts: boss.filter(x => !x.av.ouvert && x.ap.ouvert).map(x => x.b),
    avances: boss.filter(x => !x.ap.ouvert).map(x => ({ boss: x.b, faites: x.ap.faites, requis: x.ap.requis })),
    force: boss.some(x => x.ap.force > x.av.force)
  };
}
export const serieDuJeu = id => { const s = salleDuJeu(id); return s ? serieReussie(s.cle) : null; };
