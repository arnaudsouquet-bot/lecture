// Service worker : garde l'app et les articles sur l'iPad pour qu'elle marche sans Internet.
// Changer VERSION à chaque mise à jour de l'app : l'iPad la télécharge au lancement suivant (avec Internet).
const VERSION = "lecture-v55";
// les enregistrements audio ont des noms uniques (calculés d'après leur contenu) : leur cache survit aux mises à jour
const AUDIO = "lecture-audio";

const FICHIERS = [
  "./", "index.html", "manifest.webmanifest", "css/app.css", "css/licorne.css",
  "js/app.js", "js/config.js", "js/store.js", "js/outils.js", "js/voix.js", "js/sons.js", "js/dyslexie.js",
  "js/articles.js", "js/progres.js", "js/session.js", "js/export.js", "js/prompt.js",
  "js/phrases.js", "js/enregistrements.js", "js/jeux.js", "js/echiquier.js", "js/dojo.js", "js/entrainement.js", "js/iles.js", "js/lecons.js", "js/equipement.js", "js/ciel.js", "js/ecrans/rodeur.js", "js/ecrans/sensei.js", "js/ecrans/mission.js",
  "js/ecrans/accueil.js", "js/ecrans/envies.js", "js/ecrans/questionnaire.js", "js/ecrans/lecture.js",
  "js/ecrans/mots.js", "js/ecrans/quiz.js", "js/ecrans/recompense.js", "js/ecrans/parent.js",
  "js/ecrans/memoire.js", "js/ecrans/maths.js", "js/ecrans/apprendre.js", "js/ecrans/bravo.js", "js/ecrans/dojo.js", "js/ecrans/jeux-commun.js", "js/ecrans/salles.js", "js/salles.js", "js/ecrans/echoppe.js", "js/ecrans/ile.js", "js/ecrans/combat.js", "js/ile.js", "js/monde.js", "js/amis.js", "js/conjugue.js", "js/ecriture.js", "js/effets.js", "js/ecrans/clavier.js", "js/ecrans/village.js", "js/parcours.js", "js/parcours-questions.js", "js/ecrit.js", "js/consignes.js", "js/ecrans/consignes.js", "js/ecrans/quiz-ecrit.js", "js/ecrans/placement.js", "js/banques/experts.js", "js/banques/index.js", "js/banques/commun.js", "js/banques/pieges.js", "js/banques/vocabulaire.js", "js/banques/orthographe.js", "js/banques/fractions.js", "js/banques/monnaie.js", "js/banques/codage.js", "js/banques/savoir.js", "js/banques/ia.js",
  "js/licorne/donnees.js", "js/licorne/etat.js", "js/licorne/dessin.js", "js/licorne/ecrans.js", "js/licorne/jeux.js", "js/licorne/jeux2.js", "js/licorne/lire.js", "js/licorne/feuille.js", "js/licorne/trace.js", "js/licorne/parent.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "fiches/index.json"
];

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // « ?v= » et « reload » : toujours la version du serveur, jamais une copie gardée en route
    // (cache du navigateur ou serveurs relais de GitHub) ; rangée sous son adresse normale
    const recharger = urls => Promise.all(urls.map(async u => {
      const r = await fetch(new Request(`${u}${u.includes("?") ? "&" : "?"}v=${VERSION}`, { cache: "reload" }));
      if (!r.ok) throw new Error(`${u} : ${r.status}`);
      await cache.put(u, r);
    }));
    await recharger(FICHIERS);
    // les articles listés dans fiches/index.json
    const index = await (await cache.match("fiches/index.json")).json();
    await recharger(index.fiches.map(f => "fiches/" + f));
    // [v35] listes des enregistrements : sans elles, le premier lancement hors ligne après une mise à jour perd la voix naturelle
    const dossiers = ["commun", "mots", "licorne", "sons", "lecons", ...index.fiches.map(f => f.replace(/\.json$/, ""))];
    await Promise.all(dossiers.map(d => recharger([`fiches/audio/${d}/index.json`]).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const cle of await caches.keys()) if (cle !== VERSION && cle !== AUDIO) await caches.delete(cle);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const audio = url.pathname.includes("/fiches/audio/");

  // listes des articles et des enregistrements : d'abord le réseau (pour voir les nouveaux), le cache si hors ligne
  if (url.pathname.endsWith("/index.json")) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const reponse = await fetch(e.request, { cache: "no-cache" });
        if (reponse.ok) cache.put(e.request, reponse.clone());
        return reponse;
      } catch (err) {
        return (await cache.match(e.request, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // le reste : d'abord le cache (hors ligne), sinon le réseau ; les nouveaux fichiers sont gardés au passage
  e.respondWith((async () => {
    const cache = await caches.open(audio ? AUDIO : VERSION);
    let trouve = await cache.match(e.request, { ignoreSearch: true });
    // [v35] des enregistrements muets (moins de 2 Ko) ont été refaits sous le même nom : la copie gardée est oubliée
    if (trouve && audio && (await trouve.clone().blob()).size < 2000) { await cache.delete(e.request, { ignoreSearch: true }); trouve = null; }
    if (trouve) return trouve;
    try {
      const reponse = await fetch(e.request);
      if (reponse.ok && reponse.status === 200) cache.put(e.request, reponse.clone());
      return reponse;
    } catch (err) {
      if (e.request.mode === "navigate") return (await caches.open(VERSION)).match("index.html");
      throw err;
    }
  })());
});
