// Mémoire et Mathématique : étoiles, badges, niveau de chaque jeu et jeux débloqués (gardés sur l'iPad, clé « jeux »).
// [Arnaud 2026-10-26] le niveau suit la réussite ; les étoiles débloquent de nouveaux jeux.
import { lire, ecrire } from "./store.js";
import { BADGES, JEUX, REGLES_NIVEAU, ECHOPPE, NIVEAU_MIN, PLACEMENT, ETOILES_PAR_NIVEAU } from "./config.js";
import { serie, gagnerNiveau } from "./progres.js";
import { jour } from "./outils.js";
import { serieDuJeu } from "./entrainement.js";

// etoiles : gagnées en tout (débloquent les jeux) ; depensees : dépensées à l'échoppe (le solde = etoiles − depensees)
// niveauxPayes : plus haut niveau déjà payé par jeu (v25 : part des niveaux atteints, sans rappel du passé)
const DEFAUT = { etoiles: 0, depensees: 0, badges: [], compteurs: {}, niveaux: {}, echecs: {}, toutDebloque: false };

export function etat() {
  const e = { ...DEFAUT, ...lire("jeux", {}) };
  // anciennes versions : niveauCalcul et niveauRetiens (3 à 7 images)
  if (e.niveauCalcul && !e.niveaux.calcul) e.niveaux = { ...e.niveaux, calcul: e.niveauCalcul };
  if (e.niveauRetiens && !e.niveaux.retiens) e.niveaux = { ...e.niveaux, retiens: Math.max(1, e.niveauRetiens - 2) };
  return e;
}
const enregistrer = champs => ecrire("jeux", { ...etat(), ...champs });

export function compter(cle, n = 1) {
  const e = etat();
  return enregistrer({ compteurs: { ...e.compteurs, [cle]: (e.compteurs[cle] || 0) + n } });
}

export const jeu = id => JEUX.find(j => j.id === id);

/* ---------- niveaux ---------- */

// [v36] les jeux à 10 niveaux et plus commencent au niveau 3 (NIVEAU_MIN)
export const niveauMin = id => { const j = jeu(id); return j && j.niveaux >= 10 ? NIVEAU_MIN : 1; };

export function niveauDe(id) {
  const j = jeu(id);
  if (!j || !j.niveaux) return 0;
  return Math.min(j.niveaux, Math.max(niveauMin(id), etat().niveaux[id] || 1));
}

export function changerNiveau(id, n) {
  const e = etat(), j = jeu(id), niveau = Math.min(j.niveaux, Math.max(niveauMin(id), n));
  // [v43] les niveaux donnés par un parent ne rapportent rien, comme ceux du test de placement
  const paye = Math.max(niveauMin(id), (e.niveauxPayes || {})[id] || 1, niveau);
  return enregistrer({ niveaux: { ...e.niveaux, [id]: niveau }, echecs: { ...e.echecs, [id]: 0 }, niveauxPayes: { ...(e.niveauxPayes || {}), [id]: paye } });
}

// test de placement : { domaine: niveau } ; un niveau déjà atteint ne descend pas ; les niveaux donnés ne sont pas payés
export async function appliquerPlacement(resultats) {
  const e = etat(), niveaux = { ...e.niveaux }, payes = { ...(e.niveauxPayes || {}) };
  for (const d of PLACEMENT.domaines) {
    if (!resultats[d.cle]) continue;
    for (const id of d.jeux) {
      const j = jeu(id);
      if (!j || !j.niveaux) continue;
      const n = Math.min(j.niveaux, Math.max(niveauDe(id), resultats[d.cle]));
      niveaux[id] = n; payes[id] = Math.max(payes[id] || 1, n);
    }
  }
  await enregistrer({ niveaux, niveauxPayes: payes, placement: { jour: jour(), resultats } });
}

// après une série : réussite entre 0 et 1 → le niveau monte, reste ou redescend doucement
export async function finDeSerie(id, reussite) {
  const j = jeu(id), r = { ...REGLES_NIVEAU, ...(j.regles || {}) }, e = etat();
  const avant = niveauDe(id);
  let apres = avant, echecs = e.echecs[id] || 0;
  if (reussite >= r.monte) { apres = Math.min(j.niveaux, avant + 1); echecs = 0; }
  else if (reussite < r.descend) {
    echecs++;
    if (echecs >= r.echecsPourDescendre) { apres = Math.max(niveauMin(id), avant - 1); echecs = 0; }
  } else echecs = 0;
  const paye = Math.max(niveauMin(id), (e.niveauxPayes || {})[id] || 1); // [v36] le niveau 3 de départ n'est pas payé
  // [v42] historique des séries (taux de réussite par domaine dans l'espace parent)
  const historique = [...(e.historique || []), { jour: jour(), id, r: Math.round(reussite * 100) / 100 }].slice(-400);
  await enregistrer({ niveaux: { ...e.niveaux, [id]: apres }, echecs: { ...e.echecs, [id]: echecs },
                      niveauxPayes: { ...(e.niveauxPayes || {}), [id]: Math.max(paye, apres) }, historique });
  // [Arnaud 2026-12-15] un niveau jamais atteint rapporte de l'argent (une seule fois)
  const gain = apres > paye ? { euros: await gagnerNiveau(id, apres) } : null;
  // [v37] un niveau jamais atteint rapporte aussi des étoiles (ajoutées par terminer())
  const etoilesNiveau = apres > paye ? ETOILES_PAR_NIVEAU * (apres - paye) : 0;
  // [v37] une série réussie rend une vie, jusqu'au maximum
  const vieGagnee = reussite >= r.monte && await rendreVie();
  // [v46] elle compte aussi pour les sceaux des boss, la force et la mission du jour
  const serie = reussite >= r.monte ? await serieDuJeu(id) : null;
  return { jeu: id, avant, apres, max: j.niveaux, gain, etoilesNiveau, vieGagnee, serie };
}

// rend une vie si l'enfant n'a pas déjà le maximum ; renvoie true si elle est gagnée
export async function rendreVie() {
  const ech = etatEchoppe();
  if (ech.vies >= ECHOPPE.viesMax) return false;
  await ecrire("echoppe", { ...ech, vies: ech.vies + 1 });
  return true;
}

// v25 : les niveaux déjà atteints ne sont pas payés après coup (une seule fois, au premier lancement)
export async function initialiserNiveauxPayes() {
  const e = etat();
  if (e.niveauxPayes) return;
  await enregistrer({ niveauxPayes: Object.fromEntries(JEUX.filter(j => j.niveaux).map(j => [j.id, niveauDe(j.id)])) });
}

// [v42] une question ratée (questions écrites et combats), pour « les questions les plus ratées » de l'espace parent
// [v49] « notion » et « t » (heure) : le sensei choisit sa leçon d'après ces erreurs
export const noterRatee = (id, enonce, notion = null) => ecrire("rates", [...lire("rates", []), { jour: jour(), t: Date.now(), id, enonce: String(enonce).slice(0, 160), ...(notion ? { notion } : {}) }].slice(-300));
// [v49] une leçon réussie sur la carte entre dans l'historique du jeu qui entraîne la même chose, sans changer son niveau
export const noterSerie = (id, r) => enregistrer({ historique: [...(etat().historique || []), { jour: jour(), id, r: Math.round(r * 100) / 100 }].slice(-400) });

/* ---------- étoiles à dépenser et échoppe ---------- */

export const depenser = n => enregistrer({ depensees: (etat().depensees || 0) + n }); // [v52] forge et compagnons

export const soldeEtoiles = () => { const e = etat(); return Math.max(0, e.etoiles - (e.depensees || 0)); };

// vies et sac de pouvoirs (clé « echoppe ») ; les vies remontent à viesParJour chaque matin
export function etatEchoppe() {
  const e = { vies: ECHOPPE.viesParJour, jour: jour(), sac: {}, ...lire("echoppe", {}) };
  if (e.jour !== jour()) { e.vies = Math.max(e.vies, ECHOPPE.viesParJour); e.jour = jour(); }
  return e;
}
// [v39] accessoires achetés (pour toujours) et équipés
export const accessoires = () => etatEchoppe().accessoires || [];
export const equipes = () => etatEchoppe().equipes || [];
export const estEquipe = cle => equipes().includes(cle);
// équipe ou retire un accessoire ; renvoie "ok" ou "plein" (trop d'accessoires équipés)
export async function equiper(cle) {
  const ech = etatEchoppe(), eq = ech.equipes || [];
  if (!(ech.accessoires || []).includes(cle)) return "non";
  if (eq.includes(cle)) ech.equipes = eq.filter(x => x !== cle);
  else if (eq.length >= ECHOPPE.equipesMax) return "plein";
  else ech.equipes = [...eq, cle];
  await ecrire("echoppe", ech);
  return "ok";
}

// achat : « vie », la clé d'un pouvoir ou d'un accessoire ; renvoie "ok", "pasAssez", "plein"
export async function acheter(cle) {
  const ech = etatEchoppe(), pouvoir = ECHOPPE.pouvoirs.find(p => p.cle === cle), acc = ECHOPPE.accessoires.find(a => a.cle === cle);
  const prix = cle === "vie" ? ECHOPPE.prixVie : acc ? acc.prix : pouvoir.prix;
  if (acc ? (ech.accessoires || []).includes(cle) : cle === "vie" ? ech.vies >= ECHOPPE.viesMax : (ech.sac[cle] || 0) >= ECHOPPE.stockMax) return "plein";
  if (soldeEtoiles() < prix) return "pasAssez";
  if (acc) {
    ech.accessoires = [...(ech.accessoires || []), cle];
    // équipé tout de suite s'il reste de la place
    if ((ech.equipes || []).length < ECHOPPE.equipesMax) ech.equipes = [...(ech.equipes || []), cle];
  } else if (cle === "vie") ech.vies++; else ech.sac = { ...ech.sac, [cle]: (ech.sac[cle] || 0) + 1 };
  // [v35] les deux écritures partent ensemble, avant toute attente : un deuxième achat voit déjà le nouveau solde
  await Promise.all([ecrire("echoppe", ech), enregistrer({ depensees: (etat().depensees || 0) + prix })]);
  return "ok";
}

// [Arnaud 2026-11-11] Apprendre passe de 5 à 10 niveaux : le niveau n devient 2n − 1 (une seule fois)
export async function passerApprendreA10() {
  const e = etat();
  if (e.apprendre10) return;
  const niveaux = { ...e.niveaux };
  for (const id of ["infinitifs", "partages", "alphabet"]) if (niveaux[id]) niveaux[id] = Math.min(10, 2 * niveaux[id] - 1);
  await enregistrer({ niveaux, apprendre10: true });
}

/* ---------- jeux débloqués par les étoiles ---------- */

export const estDebloque = (id, etoiles = etat().etoiles) => etat().toutDebloque || jeu(id).etoiles <= etoiles;
export const toutDebloquer = oui => enregistrer({ toutDebloque: oui });

// prochain jeu à débloquer dans une section (ou partout), et combien d'étoiles il manque
export function prochainJeu(section) {
  const e = etat();
  if (e.toutDebloque) return null;
  const j = JEUX.filter(x => (!section || x.section === section) && x.etoiles > e.etoiles).sort((a, b) => a.etoiles - b.etoiles)[0];
  return j ? { ...j, manque: j.etoiles - e.etoiles } : null;
}

/* ---------- badges ---------- */

function merite(id, e) {
  const c = e.compteurs;
  switch (id) {
    case "lecteur": return lire("journal", []).length >= 1;
    case "calculateur": return (c.seriesCalcul || 0) >= 10;
    case "elephant": return (c.pairesGagnees || 0) >= 5;
    case "hibou": return (c.motsRevises || 0) >= 50;
    case "fusee": return (e.niveaux.calcul || 1) >= 6;
    case "champion": return serie() >= 7;
    case "savant": return (c.seriesApprendre || 0) >= 10;
    default: return false;
  }
}
export const badgesGagnes = () => BADGES.filter(b => etat().badges.includes(b.id));

/* ---------- fin d'un jeu ---------- */

// résultat de la dernière activité, affiché sur l'écran « bravo »
let resultat = null;
export const dernierResultat = () => resultat;

// ajoute les étoiles, vérifie badges et jeux débloqués, et prépare l'écran « bravo » ; niveau : retour de finDeSerie
// vie, serie : une vie gagnée et ce que la série apporte, dans un jeu sans niveau (problèmes, duels)
export async function terminer(etoiles, retour, niveau = null, vie = false, serie = null) {
  etoiles += (niveau && niveau.etoilesNiveau) || 0; // [v37] étoiles du nouveau niveau
  const e = etat();
  const total = e.etoiles + etoiles;
  const nouveaux = BADGES.filter(b => !e.badges.includes(b.id) && merite(b.id, { ...e, etoiles: total }));
  const debloques = e.toutDebloque ? [] : JEUX.filter(j => j.etoiles > e.etoiles && j.etoiles <= total);
  await enregistrer({ etoiles: total, badges: [...e.badges, ...nouveaux.map(b => b.id)] });
  resultat = { etoiles, nouveaux, debloques, retour, niveau, vie: vie || !!(niveau && niveau.vieGagnee), serie: serie || (niveau && niveau.serie) || null };
}
