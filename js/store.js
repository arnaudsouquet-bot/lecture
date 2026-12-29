// Données de lecture : IndexedDB (base « lecture », un magasin clé → valeur).
// Tout est chargé en mémoire au démarrage ; chaque écriture part aussi dans IndexedDB.

const BASE = "lecture", MAGASIN = "kv";
export const CLES = ["reglages", "statuts", "importes", "journal", "progression", "versements", "bonus", "envies", "jeux", "session", "dojo", "gains", "echoppe", "parcours", "ile", "rates", "licorne", "licorne-sons", "mission", "ecriture"]; // toute nouvelle clé doit être ajoutée ici, sinon elle manque à la sauvegarde

let db = null;
const memoire = {};

function ouvrir() {
  return new Promise((ok, ko) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(MAGASIN);
    r.onsuccess = () => {
      // iOS ferme parfois la base quand l'app passe en arrière-plan : on la rouvrira au besoin
      r.result.onclose = () => { db = null; };
      r.result.onversionchange = () => { r.result.close(); db = null; };
      ok(r.result);
    };
    r.onerror = () => ko(r.error);
  });
}

function requete(mode, action) {
  return new Promise((ok, ko) => {
    const t = db.transaction(MAGASIN, mode), r = action(t.objectStore(MAGASIN));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = () => ko(t.error);
    t.onabort = () => ko(t.error || new Error("écriture annulée")); // [v43] sinon la promesse ne finit jamais
  });
}

// [v35] une écriture qui échoue (base fermée par iOS) est retentée une fois après réouverture
async function requeteSure(mode, action) {
  try {
    if (!db) db = await ouvrir();
    return await requete(mode, action);
  } catch (e) {
    db = await ouvrir();
    return requete(mode, action);
  }
}

// journal des dernières erreurs, gardé sur l'iPad (localStorage : il marche même si la base ne s'ouvre pas)
export function noterErreur(texte, e) {
  try {
    const j = JSON.parse(localStorage.getItem("erreurs") || "[]");
    j.push({ quand: new Date().toISOString(), ecran: location.hash.slice(1), texte: `${texte} : ${e && e.message ? e.message : e}`.slice(0, 300) });
    localStorage.setItem("erreurs", JSON.stringify(j.slice(-50)));
  } catch (_) { /* rien */ }
  console.error(texte, e);
}
export const erreurs = () => { try { return JSON.parse(localStorage.getItem("erreurs") || "[]"); } catch (_) { return []; } };
export const effacerErreurs = () => localStorage.removeItem("erreurs");

export async function charger() {
  db = await ouvrir();
  const cles = await requete("readonly", s => s.getAllKeys());
  const valeurs = await requete("readonly", s => s.getAll());
  cles.forEach((c, i) => { memoire[c] = valeurs[i]; });
  // demande à iOS de ne pas effacer ces données
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

export function lire(cle, defaut) {
  return cle in memoire ? memoire[cle] : structuredClone(defaut);
}

export function ecrire(cle, valeur) {
  memoire[cle] = valeur;
  return requeteSure("readwrite", s => s.put(valeur, cle)).catch(e => noterErreur(`Écriture impossible (${cle})`, e));
}

export function effacer(cle) {
  delete memoire[cle];
  return requeteSure("readwrite", s => s.delete(cle));
}

export function tout() {
  const r = {};
  CLES.forEach(c => { if (c in memoire) r[c] = memoire[c]; });
  return r;
}

// [v44] une sauvegarde d'avant la licorne ne doit pas effacer ses progrès : absents de la sauvegarde, ils sont gardés
export async function remplacerTout(donnees) {
  donnees = { ...donnees };
  for (const c of ["licorne", "licorne-sons"]) if (!(c in donnees) && c in memoire) donnees[c] = memoire[c];
  await requete("readwrite", s => s.clear());
  Object.keys(memoire).forEach(c => delete memoire[c]);
  for (const c of CLES) if (c in donnees) await ecrire(c, donnees[c]);
}
