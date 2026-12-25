// [v50-v52, PLAN-CARTE.md étapes C2 et C5] Ce que l'enfant porte : bonus des accessoires, forge, tenues, matériaux, compagnons.
// Tout est gardé dans la clé « echoppe » (champs ajoutés : materiaux, forge, compagnons, compagnon, souhait, trouves).
// Les étoiles viennent du même solde que le magasin. Aucun bonus ne donne la bonne réponse.
import { ECHOPPE, TENUES, FORGE, COMPAGNONS } from "./config.js";
import { ecrire } from "./store.js";
import { etatEchoppe, equipes, soldeEtoiles, depenser } from "./jeux.js";

export const accessoire = cle => ECHOPPE.accessoires.find(a => a.cle === cle);
export const niveauForge = cle => (etatEchoppe().forge || {})[cle] || 1;
// l'effet écrit d'un accessoire à son niveau de forge
export const effetDe = (a, niveau = niveauForge(a.cle)) => (a.effetN ? a.effetN.replace("{n}", niveau).replace("{s}", niveau > 1 ? "s" : "").replace("{s2}", niveau > 1 ? "nt" : "") : a.effet);

export const tenueComplete = (eq = equipes()) => TENUES.find(t => ECHOPPE.accessoires.filter(a => a.tenue === t.cle).every(a => eq.includes(a.cle))) || null;

// somme des bonus portés : { premier, armure, parade, energie, magie, puissant, esquive, contre, gel, etoiles, lecon }
export function bonusEquipes() {
  const eq = equipes(), total = { premier: 0, armure: 0, parade: 0, energie: 0, magie: 0, puissant: 0, esquive: 0, contre: 0, gel: 0, etoiles: 0, lecon: 0 };
  const ajouter = (b, n = 1) => { for (const [k, v] of Object.entries(b || {})) total[k] += v * n; };
  eq.map(accessoire).filter(Boolean).forEach(a => ajouter(a.bonus, niveauForge(a.cle)));
  const t = tenueComplete(eq);
  if (t) ajouter(t.bonus);
  return total;
}

/* ---------- matériaux, forge et compagnons ---------- */

export const materiaux = () => etatEchoppe().materiaux || {};
export const gagnerMateriau = (salle, n = 1) => { const e = etatEchoppe(); return ecrire("echoppe", { ...e, materiaux: { ...e.materiaux, [salle]: ((e.materiaux || {})[salle] || 0) + n } }); };

// coût de la prochaine amélioration, ou null si l'accessoire est en or (ou ne se forge pas)
export function coutForge(a) {
  const c = a.bonus && FORGE[niveauForge(a.cle) - 1];
  return c ? { ...c, salle: a.salle } : null;
}
const assez = c => soldeEtoiles() >= c.etoiles && (materiaux()[c.salle] || 0) >= c.n;
const payer = (e, c) => ({ ...e, materiaux: { ...e.materiaux, [c.salle]: e.materiaux[c.salle] - c.n } });

// renvoie "ok", "pasAssez" ou "non"
export async function forger(cle) {
  const a = accessoire(cle), c = a && coutForge(a), e = etatEchoppe();
  if (!c || !(e.accessoires || []).includes(cle)) return "non";
  if (!assez(c)) return "pasAssez";
  await Promise.all([ecrire("echoppe", { ...payer(e, c), forge: { ...e.forge, [cle]: niveauForge(cle) + 1 } }), depenser(c.etoiles)]);
  return "ok";
}
export const compagnon = () => COMPAGNONS.find(c => c.cle === etatEchoppe().compagnon) || null;
export async function prendreCompagnon(cle) {
  const c = COMPAGNONS.find(x => x.cle === cle), e = etatEchoppe(), a = e.compagnons || [];
  if (a.includes(cle)) { await ecrire("echoppe", { ...e, compagnon: e.compagnon === cle ? null : cle }); return "ok"; }
  if (!assez(c)) return "pasAssez";
  await Promise.all([ecrire("echoppe", { ...payer(e, c), compagnons: [...a, cle], compagnon: cle }), depenser(c.etoiles)]);
  return "ok";
}

/* ---------- l'objet souhaité, montré à l'accueil ---------- */

export const souhaiter = cle => { const e = etatEchoppe(); return ecrire("echoppe", { ...e, souhait: e.souhait === cle ? null : cle }); };
export function souhait() {
  const e = etatEchoppe(), a = e.souhait && accessoire(e.souhait);
  return a && !(e.accessoires || []).includes(a.cle) ? { ...a, manque: Math.max(0, a.prix - soldeEtoiles()) } : null;
}

/* ---------- objets trouvés sur la carte (temporaires) ---------- */

// un objet trouvé va dans le sac ; lui seul peut être perdu contre un rôdeur, jamais un objet acheté
export async function trouverObjet() {
  const e = etatEchoppe(), libres = ECHOPPE.pouvoirs.filter(p => p.temporaire && (e.sac[p.cle] || 0) < ECHOPPE.stockMax);
  if (!libres.length) return null;
  const p = libres[Math.floor(Math.random() * libres.length)];
  await ecrire("echoppe", { ...e, sac: { ...e.sac, [p.cle]: (e.sac[p.cle] || 0) + 1 }, trouves: { ...e.trouves, [p.cle]: ((e.trouves || {})[p.cle] || 0) + 1 } });
  return p;
}
export async function perdreObjetTrouve() {
  const e = etatEchoppe(), p = ECHOPPE.pouvoirs.find(x => ((e.trouves || {})[x.cle] || 0) > 0 && (e.sac[x.cle] || 0) > 0);
  if (!p) return null;
  await ecrire("echoppe", { ...e, sac: { ...e.sac, [p.cle]: e.sac[p.cle] - 1 }, trouves: { ...e.trouves, [p.cle]: e.trouves[p.cle] - 1 } });
  return p;
}
