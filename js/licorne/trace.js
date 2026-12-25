// Suivre une lettre du doigt. Le doigt peut se lever et reprendre où il s'était arrêté ;
// s'écarter du chemin n'est pas une erreur, l'arc-en-ciel attend simplement.
import { COULEURS, TOLERANCE_TRACE } from "./donnees.js";
import { $, $$ } from "../outils.js";

const NS = "http://www.w3.org/2000/svg";
const PAS = 4;       // distance entre deux points du chemin
const AVANCE = 9;    // points franchissables d'un coup : empêche de sauter à la fin d'une lettre fermée (O)
const FIN = 4;       // HYPOTHÈSE : le trait est fini à 4 points du bout (un enfant s'arrête souvent un peu avant)

export function zoneDeTrace(conteneur, traits, nouveauTrait, loinDuDepart) {
  return new Promise(fini => {
    conteneur.innerHTML = `<svg viewBox="0 0 200 250" class="l-svg">
      ${traits.map(d => `<path d="${d}" class="l-chemin"/>`).join("")}
      ${traits.map(d => `<path d="${d}" class="l-pointille"/>`).join("")}
      <g class="l-encre"></g>
      <g class="l-guide"><circle r="17"/><path class="l-fleche" d="M20 -9 L36 0 L20 9Z"/><text y="8" text-anchor="middle">🦄</text></g>
    </svg>`;
    const svg = $("svg", conteneur), encre = $(".l-encre", svg), guide = $(".l-guide", svg), chemins = $$(".l-chemin", svg);
    const points = chemins.map(c => {
      const L = c.getTotalLength(), n = Math.max(2, Math.round(L / PAS));
      return Array.from({ length: n + 1 }, (_, k) => { const p = c.getPointAtLength(L * k / n); return [p.x, p.y]; });
    });
    let t = 0, k = 0, doigt = null, teinte = 0, loin = 0;

    const placer = () => {
      const p = points[t], a = p[k], b = p[Math.min(p.length - 1, k + 3)];
      guide.setAttribute("transform", `translate(${a[0]} ${a[1]})`);
      $(".l-fleche", guide).setAttribute("transform", `rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI})`);
      chemins.forEach((c, i) => c.classList.toggle("actif", i === t));
    };
    const encrer = (a, b) => {
      const s = document.createElementNS(NS, "line");
      s.setAttribute("x1", a[0]); s.setAttribute("y1", a[1]); s.setAttribute("x2", b[0]); s.setAttribute("y2", b[1]);
      s.setAttribute("stroke", COULEURS[Math.floor(teinte++ / 6) % COULEURS.length].teinte);
      encre.append(s);
    };
    const versDessin = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
    const ecart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

    function suivre(d) {
      const p = points[t];
      // le point le plus proche du doigt, un peu devant l'endroit atteint
      let mieux = -1, dist = TOLERANCE_TRACE;
      for (let j = k; j <= Math.min(p.length - 1, k + AVANCE); j++) { const x = ecart(p[j], d); if (x < dist) { dist = x; mieux = j; } }
      while (k < mieux) { encrer(p[k], p[k + 1]); k++; }
      if (k >= p.length - 1 - FIN) {
        while (k < p.length - 1) { encrer(p[k], p[k + 1]); k++; }
        t++; k = 0; doigt = null; // le trait suivant demande de reposer le doigt
        if (t === points.length) { guide.remove(); svg.onpointerdown = svg.onpointermove = null; return fini(); }
        nouveauTrait();
      }
      placer();
    }
    // tous les points d'un geste rapide, même entre deux images
    const mouvements = e => { const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; return l.length ? l : [e]; };
    svg.onpointerdown = e => {
      if (doigt !== null) return; // la paume ou un deuxième doigt ne comptent pas
      e.preventDefault();
      if (ecart(versDessin(e), points[t][k]) > TOLERANCE_TRACE * 1.5) { // trop loin : la licorne fait signe
        guide.classList.remove("appel"); void guide.getBoundingClientRect(); guide.classList.add("appel");
        if (++loin % 3 === 0) loinDuDepart(); // [v47] au 3e essai loin du départ, la voix redit où poser le doigt
        return;
      }
      doigt = e.pointerId;
      try { svg.setPointerCapture(doigt); } catch { /* geste déjà fini */ }
      suivre(versDessin(e));
    };
    svg.onpointermove = e => { for (const m of mouvements(e)) { if (e.pointerId !== doigt) return; suivre(versDessin(m)); } };
    svg.onpointerup = svg.onpointercancel = e => { if (e.pointerId === doigt) doigt = null; };
    placer();
  });
}
