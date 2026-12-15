// Les textes à lire SEUL (parcours du combattant, Lis et fais) : pas de voix ; un mot touché montre ses syllabes.
import { syllabesDe } from "./dyslexie.js";
import { esc } from "./outils.js";

// énoncé en mots touchables (un mot touché montre ses syllabes) ; « cle » surlignée par l'œil du hibou
export function enonceHTML(texte, cle) {
  const morceaux = texte.split(/(\s+)/), propre = m => m.toLowerCase().replace(/[^\p{L}\d'’-]/gu, "").replace(/^(l|d|n|j|qu)['’]/, "");
  const mots = morceaux.map((m, i) => ({ m, i })).filter(x => !/^\s*$/.test(x.m));
  const voulu = cle ? cle.toLowerCase().split(/\s+/) : [];
  const marques = new Set();
  for (let d = 0; voulu.length && d + voulu.length <= mots.length && !marques.size; d++)
    if (voulu.every((v, j) => { const t = propre(mots[d + j].m), w = propre(v); return t === w || t.startsWith(w + "-"); })) voulu.forEach((_, j) => marques.add(mots[d + j].i));
  return morceaux.map((m, i) => /^\s*$/.test(m) ? m : `<span class="mot-p${marques.has(i) ? " hibou" : ""}">${esc(m)}</span>`).join("");
}
export function syllabes(mot) {
  const propre = mot.replace(/[^\p{L}'’-]/gu, "");
  if (propre.length < 4) return "";
  const longueurs = syllabesDe(propre.toLowerCase());
  if (longueurs.length < 2) return "";
  let k = 0;
  return longueurs.map(n => { const s = propre.slice(k, k + n); k += n; return s; }).join(" · ");
}


// un mot touché dans « zone » : ses syllabes dans « bulle » (aide écrite, sans voix)
export function brancherSyllabes(zone, bulle) {
  zone.addEventListener("click", e => {
    const mot = e.target.closest(".mot-p");
    const s = mot ? syllabes(mot.textContent) : "";
    if (!s) { bulle.classList.remove("visible"); return; }
    bulle.textContent = s;
    const r = mot.getBoundingClientRect();
    bulle.style.left = Math.max(10, Math.min(r.left, innerWidth - 320)) + "px";
    bulle.style.top = Math.max(10, r.top - 64) + "px";
    bulle.classList.add("visible");
  });
}
