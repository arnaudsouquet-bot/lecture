// Lecture à voix haute.
// 1. D'abord les enregistrements faits avec une voix naturelle (fiches/audio, créés par outils/voix.py),
//    retrouvés d'après le texte à dire.
// 2. Sinon, les voix françaises installées sur l'appareil (speechSynthesis), en secours.
import { lire } from "./store.js";
import { REGLAGES_DEFAUT } from "./config.js";
import { plusTardDurable } from "./outils.js";

const synthese = window.speechSynthesis;
const VITESSE_NORMALE = 0.85; // vitesse réglée par défaut : les enregistrements sont alors joués tels quels

/* ---------- enregistrements ---------- */

const clips = new Map(); // clé du texte → adresse du fichier audio
let voixEnregistree = "";

// même règle que cle() dans outils/voix.py : minuscules, sans emoji, espaces réduits
export const cle = t => String(t).toLowerCase().replace(/’/g, "'").replace(/[\p{So}\p{Sk}️‍]/gu, "").replace(/\s+/g, " ").trim();

export function ajouterEnregistrements(base, index) {
  Object.entries(index.clips || {}).forEach(([c, f]) => clips.set(c, base + f));
  if (index.voix) voixEnregistree = index.voix;
}
// [v44] son d'une lettre enregistré par un parent (espace parent, carte Licorne) : il passe avant la voix de l'app
const sonParent = l => l ? lire("licorne-sons", {})[l] : null;
export const aUnEnregistrement = texte => clips.has(cle(texte));
export const nomVoixEnregistree = () => voixEnregistree.replace(/^fr-FR-/, "").replace(/-/g, " ");

const audio = new Audio();
audio.preload = "auto";

// iOS n'autorise le son qu'après un geste : on « débloque » le lecteur au premier appui avec un court silence
function silenceWav() {
  const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
  const ecrire = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  ecrire(0, "RIFF"); v.setUint32(4, 36 + n, true); ecrire(8, "WAVEfmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  ecrire(36, "data"); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}
// [v47] réessayé à chaque appui tant que ce n'est pas accepté : iOS refuse parfois le tout premier (doigt posé, pas encore levé)
let debloque = false;
function debloquer() {
  if (debloque || arreter) return;
  audio.onended = audio.onerror = audio.ontimeupdate = null;
  audio.src = silenceWav();
  audio.play().then(() => { debloque = true; }, e => { if (e.name !== "NotAllowedError") debloque = true; });
}
["pointerdown", "pointerup", "click"].forEach(t => document.addEventListener(t, debloquer, { capture: true }));

// [v47] consigne refusée par iOS (app rouverte directement sur un jeu) : elle est dite au prochain appui
let refusee = null;
window.addEventListener("click", () => {
  const r = refusee; refusee = null;
  if (r && r.tour === tour) direSuite(r.morceaux, { bouton: r.bouton });
});

/* ---------- voix de l'appareil (secours) ---------- */

// qualité estimée d'une voix d'après son nom : les voix premium / améliorées (iPad) et naturelles (Edge)
// sont bien meilleures que les anciennes voix de bureau de Windows (Hortense, Julie, Paul)
function qualite(v) {
  const n = v.name.toLowerCase();
  let q = 0;
  if (/premium/.test(n)) q = 6;
  else if (/enhanced|amélioré|natural|neural/.test(n)) q = 5;
  else if (/google/.test(n)) q = 3;
  else if (!/microsoft/.test(n)) q = 2; // voix Apple standard (Amélie, Thomas…)
  if (v.lang.replace("_", "-") === "fr-FR") q += 10; // [v35] toujours une voix de France avant une voix du Canada ou de Belgique
  return q;
}

// voix françaises, de la meilleure à la moins bonne
export function voixFrancaises() {
  if (!synthese) return [];
  return synthese.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith("fr")).sort((a, b) => qualite(b) - qualite(a));
}

function voixChoisie() {
  const voix = voixFrancaises(), nom = lire("reglages", REGLAGES_DEFAUT).voix;
  return voix.find(v => v.name === nom) || voix[0] || null;
}
export const nomVoix = () => (voixChoisie() || {}).name || "";

if (synthese) synthese.onvoiceschanged = () => {};

/* ---------- parler ---------- */

const vitesse = () => lire("reglages", REGLAGES_DEFAUT).vitesse || VITESSE_NORMALE;
let tour = 0, arreter = null, boutonActif = null;

function effacerSurlignage(mots) { if (mots) mots.forEach(m => m.el.classList.remove("lu")); }

export function taire() {
  tour++;
  if (arreter) arreter();
  audio.pause();
  if (synthese) synthese.cancel();
  if (boutonActif) { boutonActif.classList.remove("parle"); boutonActif = null; }
}

// joue un enregistrement ; le mot surligné avance au fil de l'audio, en proportion de la longueur des mots
function jouerEnregistrement(url, mots, texte) {
  return new Promise(fini => {
    let suivi = 0;
    const poids = (mots || []).map(m => /\p{L}|\d/u.test(m.el.textContent) ? m.el.textContent.length + 1 : 3);
    const total = poids.reduce((a, b) => a + b, 0);
    let local = null, garde = 0;
    const fin = () => {
      cancelAnimationFrame(suivi); clearInterval(garde); effacerSurlignage(mots);
      if (arreter === fin) arreter = null;
      if (local) plusTardDurable(() => URL.revokeObjectURL(local), 1000);
      fini();
    };
    // [v35] enregistrement introuvable ou illisible : la voix de l'appareil le dit à la place
    const secours = () => {
      if (arreter !== fin) return;
      cancelAnimationFrame(suivi); clearInterval(garde); effacerSurlignage(mots); arreter = null;
      if (local) plusTardDurable(() => URL.revokeObjectURL(local), 1000);
      direAvecAppareil(texte, mots).then(fini);
    };
    arreter = fin;
    // [v47] son bloqué (appel, Siri, iPad verrouillé) : on le relance une fois, puis on passe à la suite.
    // Sans cela le jeu attendait pour toujours la fin d'un son qui ne jouait plus.
    let vu = -1, bloque = 0;
    garde = setInterval(() => {
      if (document.hidden) return;
      const ici = local && audio.src === local ? audio.currentTime : -1;
      if (ici !== vu) { vu = ici; bloque = 0; return; }
      bloque++;
      if (bloque === 2 && local) audio.play().catch(() => {});
      if (bloque >= (local ? 4 : 10)) fin(); // 4 s sans avancer, ou 10 s sans réussir à charger
    }, 1000);
    // fichier récupéré en entier puis joué depuis la mémoire : Safari lit mal l'audio servi par morceaux
    // depuis le cache du service worker (hors ligne)
    fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => {
      if (arreter !== fin) return; // arrêté pendant le chargement
      local = URL.createObjectURL(b);
      audio.onended = fin; audio.onerror = secours;
      audio.src = local;
      audio.defaultPlaybackRate = audio.playbackRate = Math.min(1.6, Math.max(0.5, vitesse() / VITESSE_NORMALE));
      audio.preservesPitch = audio.webkitPreservesPitch = true;
      audio.play().catch(e => {
        if (arreter !== fin) return;
        if (e.name === "NotAllowedError") { fini("refuse"); return fin(); }
        if (e.name === "AbortError") return fin();
        secours();
      });
    }).catch(secours);
    if (!mots || !mots.length) return;
    let courant = -1;
    const maj = () => {
      if (!(audio.duration > 0) || audio.src !== local) return;
      let cible = (audio.currentTime / audio.duration) * total, i = 0;
      while (i < poids.length - 1 && cible > poids[i]) { cible -= poids[i]; i++; }
      if (i !== courant) { if (courant >= 0) mots[courant].el.classList.remove("lu"); mots[i].el.classList.add("lu"); courant = i; }
    };
    // à chaque image pour un surlignage fluide, et à chaque progression de l'audio (qui continue si l'écran n'est pas affiché)
    const suivre = () => { maj(); suivi = requestAnimationFrame(suivre); };
    suivi = requestAnimationFrame(suivre);
    audio.ontimeupdate = maj;
  });
}

// voix de l'appareil ; mots : [{ el, debut }] pour surligner le mot prononcé (quand le navigateur envoie les positions)
function direAvecAppareil(texte, mots) {
  return new Promise(fini => {
    // [v35] les emojis ne sont pas lus (« visage souriant »…)
    const propre = String(texte || "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").trim();
    if (!synthese || !propre) return fini();
    const u = new SpeechSynthesisUtterance(propre);
    u.lang = "fr-FR";
    u.rate = vitesse();
    const v = voixChoisie(); if (v) u.voice = v;
    let garde = 0;
    const fin = () => { clearTimeout(garde); effacerSurlignage(mots); if (arreter === fin) arreter = null; fini(); }; // [v35] n'efface pas l'arrêt de la voix suivante
    garde = setTimeout(fin, 4000 + propre.length * 200 / u.rate); // [v47] la voix de l'appareil oublie parfois de dire qu'elle a fini
    arreter = fin;
    u.onend = fin; u.onerror = fin;
    if (mots) u.onboundary = e => {
      effacerSurlignage(mots);
      let trouve = null;
      for (const m of mots) { if (m.debut <= e.charIndex) trouve = m; else break; }
      if (trouve) trouve.el.classList.add("lu");
    };
    synthese.speak(u);
  });
}

// dit plusieurs morceaux à la suite : [{ texte, mots }] ; chacun avec son enregistrement s'il existe
export async function direSuite(morceaux, { bouton } = {}) {
  taire();
  const moi = tour;
  if (bouton) { bouton.classList.add("parle"); boutonActif = bouton; }
  for (const m of morceaux) {
    if (moi !== tour) return;
    if (!m.texte || !cle(m.texte)) continue;
    const url = sonParent(m.son) || clips.get(cle(m.texte));
    const suite = await (url ? jouerEnregistrement(url, m.mots, m.texte) : direAvecAppareil(m.texte, m.mots));
    if (suite === "refuse" && moi === tour) { refusee = { morceaux, bouton, tour }; break; }
  }
  if (moi === tour && bouton) { bouton.classList.remove("parle"); boutonActif = null; }
}

export const dire = (texte, { bouton, mots } = {}) => direSuite([{ texte, mots }], { bouton });
