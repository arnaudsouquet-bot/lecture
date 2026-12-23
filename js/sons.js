// [v45] Sons du combat, fabriqués par l'iPad (aucun fichier) : sabre, choc, parade, soin, colère.
// Un bouton du combat les coupe (réglage « sonsCombat », gardé sur l'iPad). Sans son possible, le combat continue en silence.
import { lire, ecrire } from "./store.js";
import { REGLAGES_DEFAUT } from "./config.js";

let ctx = null;
export const sonsActifs = () => lire("reglages", REGLAGES_DEFAUT).sonsCombat !== false;
export const basculerSons = () => ecrire("reglages", { ...lire("reglages", REGLAGES_DEFAUT), sonsCombat: !sonsActifs() });

function pret() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C || !sonsActifs()) return null;
  ctx = ctx || new C();
  if (ctx.state !== "running") ctx.resume().catch(() => {});
  return ctx;
}
// une note qui glisse de f0 à f1
function note(c, { f0, f1 = f0, duree, volume = 0.12, forme = "sine", debut = 0 }) {
  const t = c.currentTime + debut, o = c.createOscillator(), g = c.createGain();
  o.type = forme;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
  g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + duree);
}
// un souffle : du bruit filtré dont la hauteur glisse
function souffle(c, { f0, f1, duree, volume = 0.2, debut = 0 }) {
  const t = c.currentTime + debut, n = Math.ceil(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = b; f.type = "bandpass"; f.Q.value = 1.2;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + duree * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}

const SONS = {
  sabre: c => { souffle(c, { f0: 900, f1: 4200, duree: 0.22 }); },
  choc: c => { note(c, { f0: 160, f1: 50, duree: 0.2, volume: 0.3 }); souffle(c, { f0: 1800, f1: 300, duree: 0.12, volume: 0.2 }); },
  fort: c => { note(c, { f0: 200, f1: 38, duree: 0.4, volume: 0.35 }); souffle(c, { f0: 3000, f1: 200, duree: 0.3, volume: 0.3 }); },
  pare: c => { [1900, 2750, 3900].forEach(f => note(c, { f0: f, f1: f * 0.98, duree: 0.45, volume: 0.05, forme: "triangle" })); },
  soin: c => { [523, 659, 784].forEach((f, i) => note(c, { f0: f, duree: 0.25, volume: 0.08, debut: i * 0.09 })); },
  prepare: c => { note(c, { f0: 90, f1: 190, duree: 0.6, volume: 0.1, forme: "sawtooth" }); },
  chute: c => { note(c, { f0: 420, f1: 60, duree: 0.8, volume: 0.15, forme: "triangle" }); note(c, { f0: 110, f1: 40, duree: 0.35, volume: 0.3, debut: 0.7 }); }
};
export function son(nom) {
  try { const c = pret(); if (c) SONS[nom](c); } catch (_) { /* le combat continue sans son */ }
}
