// [v55, PLAN-MONDE.md] La grande carte : un seul monde, marche libre au doigt, brouillard toujours autour du ninja.
// Seules les lumières des boss traversent le brouillard ; les coffres, les pièges et les rôdeurs restent cachés.
// [Arnaud 2026-12-15] Les énoncés se lisent SEULS : pas de 🔊, un mot touché est découpé en syllabes.
// À 0 vie, la carte est fermée : la place du ninja, ses étoiles et ses accessoires sont gardés.
import { ILE, MONDE, ECHOPPE, COMBAT, MAGIES, PIEGES } from "../config.js";
import { cielDuJour, cielVu, cielPris, actif } from "../ciel.js";
import { trouverObjet, compagnon } from "../equipement.js";
import { combatRodeur } from "./rodeur.js";
import { salle } from "../salles.js";
import { etatEchoppe, soldeEtoiles, terminer, equipes } from "../jeux.js";
import { etatIle, enregistrer, region, bossActuel, totalBattus, TOTAL_BOSS, difficulte, ileOuverte, niveauRegion, faibleConnu, domaineAAider, vautDouble } from "../ile.js";
import { LARGEUR, HAUTEUR, TERRITOIRES, BOSS, SENSEIS, VILLAGE, numeroEn, territoireEn, etatMonde, garderMonde, ouvrirTerritoire, preparerJour, objetPris, tunnel } from "../monde.js";
import { preparation } from "../entrainement.js";
import { equipe, aide, seRepose } from "../amis.js";
import { prochain } from "../ecriture.js";
import { ecrireMot } from "./clavier.js";
import { NINJA_CORPS } from "../effets.js";
import { questionDe } from "../parcours-questions.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { ouvrirMagasin } from "./echoppe.js";
import { choisirMaitre } from "./combat.js";
import { ouvrirLecon, leconVoulue } from "./sensei.js";
import { aller } from "../session.js";
import { ecrire } from "../store.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, euros, hasard, melangerChoix, questionNeuve, confettis } from "../outils.js";

const NIVEAUX = { portee: "À ta portée", fort: "Un peu plus fort que toi", tresfort: "Très fort !" };
let vise = null; // le boss à montrer (« Voir le boss ») : sa lumière est orange
export const voirBoss = id => { vise = id; };

/* ---------- les dessins ---------- */

const image = (corps, l = 80, h = 100) => { const i = new Image(); i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${h}" width="${l * 2}" height="${h * 2}">${corps}</svg>`); return i; };
const ombre = '<ellipse cx="40" cy="92" rx="27" ry="6" fill="#0003"/>';
const DECORS = {
  arbre: image(ombre + '<path d="M34 60h12l4 32H30z" fill="#6e4a2c"/><circle cx="40" cy="38" r="33" fill="#4d7f3a"/><path d="M40 5a33 33 0 0 1 0 66q24-34 0-66z" fill="#3b6630"/><circle cx="29" cy="27" r="11" fill="#6a9c4c"/>'),
  pin: image(ombre + '<path d="M35 74h10v18H35z" fill="#5d402a"/><path d="M40 4l27 38H55l19 34H6l19-34H13z" fill="#2f6b52"/><path d="M40 4l27 38H55l19 34H40z" fill="#235241"/>'),
  roche: image(ombre + '<path d="M8 90l12-36 22-16 20 14 12 38z" fill="#9c9486"/><path d="M42 38l20 14 12 38H46z" fill="#7a7366"/>'),
  jonc: image('<path d="M20 92q2-40-6-62M36 92q0-50 6-76M52 92q0-36 12-52" stroke="#4f7a3a" stroke-width="5" fill="none"/><path d="M13 20v20M43 8v22M66 32v18" stroke="#7a4a2a" stroke-width="9" stroke-linecap="round"/>'),
  cristal: image(ombre + '<path d="M40 12l18 26-8 52H30l-8-52z" fill="#8fd0dc"/><path d="M40 12l18 26-8 52H40z" fill="#5aa7ba"/><path d="M62 50l12 14-6 26H54z" fill="#b9e6ec"/>'),
  temple: image(ombre + '<path d="M20 34h40v58H20z" fill="#e9dcc0"/><path d="M40 34h20v58H40z" fill="#cdbd9c"/><path d="M6 38Q40 30 40 8q0 22 34 30z" fill="#b8492f"/><path d="M33 70h14v22H33z" fill="#6e4a2c"/>'),
  fleur: image('<path d="M40 92V50" stroke="#4f7a3a" stroke-width="6"/><path d="M40 80q18-14 22-4-8 12-22 8" fill="#5d9145"/><g fill="#f2b632"><circle cx="40" cy="26" r="11"/><circle cx="58" cy="38" r="11"/><circle cx="51" cy="57" r="11"/><circle cx="29" cy="57" r="11"/><circle cx="22" cy="38" r="11"/></g><circle cx="40" cy="43" r="11" fill="#7a4a2a"/>'),
  machine: image(ombre + '<path d="M16 40h48v50H16z" fill="#8d9aa8"/><path d="M40 40h24v50H40z" fill="#6d7a88"/><path d="M24 52h12v12H24zM44 52h12v12H44z" fill="#ffe28a"/><path d="M38 40V14h4v26z" fill="#6d7a88"/><circle cx="40" cy="12" r="6" fill="#e2502b"/>'),
  nuage: image('<path d="M14 82q-14-4-8-18 4-10 16-8 4-20 22-18 16 2 18 16 16 0 14 16-2 12-14 12z" fill="#ffffff"/><path d="M14 82q24 6 48 0 12 0 14-12-10 8-30 6-22-2-38-4 0 8 6 10z" fill="#d5dff0"/>')
};
const DECOR_DE = { calcul: "roche", logique: "cristal", futur: "machine", lecture: "arbre", memoire: "temple", ecriture: "jonc", savoirs: "fleur", formes: "roche" };
const decorDe = r => (!r.salle ? "temple" : r.ile === "ciel" ? { lecture: "pin", formes: "cristal", calcul: "nuage", memoire: "nuage" }[r.cle.slice(2)] || DECOR_DE[r.cle.slice(2)] : r.ile === "tempetes" ? { calcul: "cristal", lecture: "pin", memoire: "roche", formes: "cristal", savoirs: "jonc" }[r.cle.slice(2)] || DECOR_DE[r.cle.slice(2)] : DECOR_DE[r.cle]);
const DECOR = TERRITOIRES.map(r => DECORS[decorDe(r)]);
const NINJA = image(NINJA_CORPS, 160, 200);

// un emoji dessiné une fois, puis recopié : bien plus rapide à chaque image
const emojis = new Map();
function emoji(e, taille) {
  const t = Math.max(8, Math.round(taille)), k = e + t;
  if (!emojis.has(k)) {
    if (emojis.size > 300) emojis.clear();
    const c = document.createElement("canvas"); c.width = c.height = Math.ceil(t * 1.35);
    const g = c.getContext("2d"); g.font = `${t}px serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(e, c.width / 2, c.height / 2 + t * 0.06);
    emojis.set(k, c);
  }
  return emojis.get(k);
}
const bruit = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
// le sol, peint une fois : 5 points par pas
let sol = null;
function peindreSol() {
  if (sol) return sol;
  const Q = 5, L = Math.round(LARGEUR * Q), H = Math.round(HAUTEUR * Q), g = (sol = document.createElement("canvas")).getContext("2d");
  sol.width = L; sol.height = H;
  const d = g.createImageData(L, H), couleurs = TERRITOIRES.map(r => [1, 3, 5].map(i => parseInt(r.couleur.slice(i, i + 2), 16) * 0.92));
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const t = numeroEn(x / Q, y / Q), c = t < 0 ? [54, 118, 138] : couleurs[t], n = (bruit(x, y) - 0.5) * 11, o = (y * L + x) * 4;
    d.data[o] = c[0] + n; d.data[o + 1] = c[1] + n; d.data[o + 2] = c[2] + n; d.data[o + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return sol;
}

/* ---------- l'écran ---------- */

export function ile(ecran) {
  if (!ileOuverte()) return repos(ecran);
  preparerJour();
  peindreSol();
  const w0 = etatMonde(), J = { x: w0.x, y: w0.y, sens: 1, marche: 0 };
  let objets = w0.objets, rodeurs = w0.rodeurs.map(r => ({ ...r, a: Math.random() * 6 })), ouverts = new Set(w0.ouverts);
  let bosses = [], pause = false, doigt = null, fini = false, avant = 0, gardeLe = 0, ici = -2;
  let evite = null;          // l'endroit qu'il vient de quitter : il ne se rouvre qu'une fois loin
  let treve = performance.now() + 2500; // les rôdeurs attendent un peu
  const touches = new Set(), eq = equipes(), amisIci = equipe(), petit = compagnon();
  const vue = (MONDE.vue + (eq.includes("longue-vue") ? 0.9 : 0) + (aide("vue") ? 0.7 : 0)) * (actif("brume") ? 0.75 : 1);
  const vitesse = MONDE.vitesse * (eq.includes("bottes") ? 1.25 : 1) * (aide("vite") ? 1.15 : 1);
  const calmes = aide("calme") ? 0.6 : 1, nbLumieres = aide("phares") ? 7 : 4, sentPieges = aide("pieges"), voitCoffres = aide("coffres"), voitRodeurs = aide("rodeurs");

  ecran.innerHTML = `
    <div class="monde" id="monde">
      <canvas id="toile" aria-label="La grande carte. Garde le doigt posé pour marcher."></canvas>
      <div class="monde-haut">
        <span class="puce" id="lieu"></span><span class="puce" id="etat-vies"></span><span class="puce" id="etat-etoiles"></span><span class="puce" title="Boss battus">👹 ${totalBattus(etatIle())} / ${TOTAL_BOSS}</span>
        <div class="monde-boutons">
          <button class="bouton clair petit" id="ciel">${cielDuJour().emoji}</button>
          <button class="bouton clair petit" id="amis">🐾 ${amisIci.map(a => `<span class="${seRepose(a.id) ? "dort" : ""}">${a.emoji}</span>`).join("") || "Amis"}</button>
          <button class="bouton clair petit" id="magasin">🏮</button>
          <button class="bouton clair petit" id="retour">◀ Dojo</button>
        </div>
      </div>
      <div class="monde-dit" id="dit" role="status"></div>
    </div>
    <div class="voile-ile" id="voile"></div>
    <div class="bulle-syl" id="bulle-syl"></div>`;
  const cadre = $("#monde", ecran), toile = $("#toile", ecran), g = toile.getContext("2d"), voile = $("#voile", ecran), bulle = $("#bulle-syl", ecran);

  function majBoss() {
    const e = etatIle();
    bosses = BOSS.map(b => ({ ...b, m: bossActuel(b.id, e) }));
  }
  function majHaut() {
    $("#etat-vies", ecran).textContent = `❤️ ${etatEchoppe().vies}`;
    $("#etat-etoiles", ecran).textContent = `⭐ ${soldeEtoiles()}`;
  }
  let finDit = 0;
  const parler = (t, ms = 3200) => { const d = $("#dit", ecran); d.textContent = t; d.classList.add("visible"); clearTimeout(finDit); finDit = setTimeout(() => d.classList.remove("visible"), ms); };
  const garder = () => garderMonde({ x: J.x, y: J.y });
  const arreter = () => { pause = true; doigt = null; touches.clear(); garder(); };
  // referme la fenêtre et repart ; la carte se ferme s'il n'a plus de vies
  function repartir() {
    voile.classList.remove("visible"); voile.innerHTML = ""; bulle.classList.remove("visible");
    if (!ileOuverte()) { quitter(); ecran.innerHTML = ""; return repos(ecran); }
    const m = etatMonde(); objets = m.objets; ouverts = new Set(m.ouverts);
    const restent = new Set(m.rodeurs.map(r => r.id)); rodeurs = rodeurs.filter(r => restent.has(r.id));
    majHaut(); treve = performance.now() + 2500; pause = false;
  }

  /* ---------- marcher ---------- */

  const place = ev => { const b = toile.getBoundingClientRect(); return [ev.clientX - b.left - b.width / 2, ev.clientY - b.top - b.height / 2]; };
  toile.onpointerdown = ev => { if (pause) return; ev.preventDefault(); try { toile.setPointerCapture(ev.pointerId); } catch (_) { /* rien */ } doigt = place(ev); };
  toile.onpointermove = ev => { if (doigt && !pause) doigt = place(ev); };
  toile.onpointerup = toile.onpointercancel = () => { doigt = null; };
  const FLECHES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const appui = ev => { if (FLECHES[ev.key] && !pause) { ev.preventDefault(); touches.add(ev.key); } }, relache = ev => touches.delete(ev.key);
  const cache = () => { if (document.hidden) { doigt = null; touches.clear(); if (!fini) garder(); } };
  document.addEventListener("keydown", appui); document.addEventListener("keyup", relache); document.addEventListener("visibilitychange", cache);

  function avancer(t, dt) {
    let dx = 0, dy = 0;
    if (doigt && Math.hypot(...doigt) > 18) [dx, dy] = doigt;
    for (const k of touches) { dx += FLECHES[k][0] * 90; dy += FLECHES[k][1] * 90; }
    const l = Math.hypot(dx, dy);
    if (l) {
      const x = J.x + dx / l * vitesse * dt, y = J.y + dy / l * vitesse * dt, libre = (a, b) => { const n = numeroEn(a, b); return n >= 0 && ouverts.has(TERRITOIRES[n].cle); };
      if (Math.abs(dx) > 10) J.sens = dx > 0 ? 1 : -1;
      J.marche += dt * 11;
      const n = numeroEn(x, y);
      if (libre(x, y)) { J.x = x; J.y = y; }
      else if (n >= 0 && evite !== TERRITOIRES[n].cle) return porte(TERRITOIRES[n]);
      else if (libre(x, J.y)) J.x = x; else if (libre(J.x, y)) J.y = y; // il longe la mer ou la porte
      if (t - gardeLe > 4000) { gardeLe = t; garder(); }
    } else J.marche = 0;
    const n = numeroEn(J.x, J.y);
    if (n !== ici) { ici = n; $("#lieu", ecran).textContent = `${TERRITOIRES[n].emoji} ${TERRITOIRES[n].nom}`; }
    if (evite) { // on oublie l'endroit évité dès qu'il en est loin
      const p = typeof evite === "string" ? null : evite;
      if (p ? Math.hypot(p.x - J.x, p.y - J.y) > 2.2 : !l) evite = null;
    }
    for (const r of rodeurs) {
      const d = Math.hypot(r.x - J.x, r.y - J.y);
      if (d < 4 && t > treve) r.a = Math.atan2(J.y - r.y, J.x - r.x); else if (Math.random() < 0.02) r.a += Math.random() * 3 - 1.5;
      const v = MONDE.vitesseRodeur * calmes * dt, x = r.x + Math.cos(r.a) * v, y = r.y + Math.sin(r.a) * v, tr = territoireEn(x, y);
      if (tr && tr.salle) { r.x = x; r.y = y; } else r.a += 2;
      if (d < 0.8 && t > treve) return rencontrer(r);
    }
    const o = objets.find(o => Math.hypot(o.x - J.x, o.y - J.y) < 0.8);
    if (o) { arreter(); return evenement(o); }
    const b = bosses.find(b => b !== evite && Math.hypot(b.x - J.x, b.y - J.y) < 1.35);
    if (b) { evite = b; return fiche(b.m); }
    const s = SENSEIS.find(s => s !== evite && Math.hypot(s.x - J.x, s.y - J.y) < 0.95);
    if (s) { evite = s; return lecon(s.region, null); }
  }

  /* ---------- dessiner ---------- */

  let L = 0, H = 0, dpr = 1;
  const mesurer = () => { dpr = Math.min(2, devicePixelRatio || 1); L = cadre.clientWidth; H = cadre.clientHeight; toile.width = L * dpr; toile.height = H * dpr; };
  const regard = new ResizeObserver(mesurer); regard.observe(cadre); mesurer();

  function dessiner(t) {
    const C = Math.max(50, Math.min(76, L / 13)), ox = L / 2 - J.x * C, oy = H / 2 - J.y * C, X = x => ox + x * C, Y = y => oy + y * C;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#36768a"; g.fillRect(0, 0, L, H);
    g.drawImage(sol, ox, oy, LARGEUR * C, HAUTEUR * C);
    const r1 = vue * C * 1.15, dessus = [], portee = vue + 2, x0 = Math.floor(J.x - portee), x1 = J.x + portee, y0 = Math.floor(J.y - portee), y1 = J.y + portee + 1;
    // ce qui est encore fermé est plus sombre
    g.fillStyle = "rgba(20,38,48,.42)";
    const P = 0.125;
    for (let y = y0; y < y1; y += P) {
      let debut = null;
      for (let x = x0; x <= x1; x += P) {
        const n = numeroEn(x + P / 2, y + P / 2), f = n >= 0 && !ouverts.has(TERRITOIRES[n].cle) && x + P <= x1;
        if (f && debut === null) debut = x;
        if (!f && debut !== null) { g.fillRect(X(debut), Y(y), (x - debut) * C, P * C + 0.4); debut = null; }
      }
    }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const b = bruit(x, y);
      if (b < 0.8) continue;
      const n = numeroEn(x + 0.5, y + 0.6);
      if (n < 0) continue;
      const e = 0.7 + (b - 0.8) * 2.2;
      dessus.push([y + 0.85, () => DECOR[n].complete && g.drawImage(DECOR[n], X(x + 0.5) - C * 0.48 * e, Y(y + 0.9) - C * 1.2 * e, C * 0.96 * e, C * 1.2 * e)]);
    }
    const em = (e, x, y, taille, saut = 0) => { const c = emoji(e, taille); g.drawImage(c, X(x) - c.width / 2, Y(y) - c.height * 0.72 + saut); };
    const pres = p => Math.abs(p.x - J.x) < portee && Math.abs(p.y - J.y) < portee;
    for (const o of objets) if (pres(o) && (o.type !== "piege" || sentPieges)) dessus.push([o.y, () => { if (o.type === "piege") g.globalAlpha = 0.75; em({ coffre: "🎁", defi: "⚡", errant: "🥷", piege: "🕸️" }[o.type], o.x, o.y, C * 0.62); g.globalAlpha = 1; }]);
    for (const s of SENSEIS) if (pres(s)) dessus.push([s.y, () => em("👴", s.x, s.y, C * 0.85)]);
    for (const r of rodeurs) if (pres(r)) dessus.push([r.y, () => em(r.emoji, r.x, r.y, C * 0.75, Math.sin(t / 170 + r.id) * C * 0.04)]);
    for (const b of bosses) if (pres(b)) dessus.push([b.y + 0.2, () => em(b.m.conquis ? "🚩" : b.m.emoji, b.x, b.y, C * (b.m.conquis ? 0.8 : 1.35 + b.m.rang * 0.12), Math.sin(t / 420 + b.x) * C * 0.03)]);
    dessus.push([J.y + 0.25, () => {
      const saut = Math.abs(Math.sin(J.marche)) * C * 0.1, suite = [...(petit ? [petit] : []), ...amisIci];
      suite.forEach((a, i) => em(a.emoji, J.x - J.sens * (0.72 + i * 0.55), J.y + 0.1, C * 0.5, -Math.abs(Math.sin(J.marche + 1 + i)) * C * 0.09));
      g.save(); g.translate(X(J.x), Y(J.y) + C * 0.32 - saut); g.scale(J.sens, 1);
      if (NINJA.complete) g.drawImage(NINJA, -C * 0.44, -C * 1.1, C * 0.88, C * 1.1);
      g.restore();
    }]);
    dessus.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
    // le brouillard
    const br = g.createRadialGradient(L / 2, H / 2, r1 * 0.5, L / 2, H / 2, r1);
    br.addColorStop(0, "rgba(190,212,208,0)"); br.addColorStop(0.55, "rgba(150,180,178,.62)"); br.addColorStop(1, "rgb(90,124,126)");
    g.fillStyle = br; g.fillRect(0, 0, L, H);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * 6.283 + t / 9000 * (i % 2 ? 1 : -1), d = r1 * (1.05 + bruit(i, 3) * 0.9), x = L / 2 + Math.cos(a) * d, y = H / 2 + Math.sin(a) * d, R = C * (1 + bruit(i, 7) * 1.5), f = g.createRadialGradient(x, y, 0, x, y, R);
      f.addColorStop(0, "rgba(202,222,217,.32)"); f.addColorStop(1, "rgba(202,222,217,0)"); g.fillStyle = f; g.fillRect(x - R, y - R, 2 * R, 2 * R);
    }
    // des yeux brillent juste avant l'attaque
    for (const r of rodeurs) {
      const d = Math.hypot(r.x - J.x, r.y - J.y);
      if (d < vue * 0.95 || d > vue + (voitRodeurs ? 8 : 2.4)) continue;
      g.fillStyle = "#fff3b0";
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(r.x) + s * C * 0.13, Y(r.y) - C * 0.2, C * 0.075, C * 0.05 * (Math.sin(t / 900 + r.id) > 0.95 ? 0.1 : 1), 0, 0, 7); g.fill(); }
    }
    if (voitCoffres) for (const o of objets) { const d = Math.hypot(o.x - J.x, o.y - J.y); if (o.type === "coffre" && d >= vue * 0.95 && d < 11) lueur(X(o.x), Y(o.y), "255,250,190", C * 0.5); }
    // les lumières des boss, au bord de l'écran ou en colonne ; le but est orange, le village est rouge
    const but = vise ? bosses.find(b => b.id === vise) : null, dist = b => Math.hypot(b.x - J.x, b.y - J.y);
    const proches = bosses.filter(b => !b.m.conquis && b !== but).sort((a, b) => dist(a) - dist(b)).slice(0, nbLumieres), but2 = but || proches.find(b => ouverts.has(b.region));
    for (const b of but ? [...proches, but] : proches) phare(b, b === but2 ? "255,140,50" : "255,236,170", b === but2 ? 44 : 26);
    if (Math.hypot(VILLAGE.x - J.x, VILLAGE.y - J.y) > vue) phare(VILLAGE, "240,90,80", 20);

    function lueur(x, y, c, R) { const f = g.createRadialGradient(x, y, 2, x, y, R); f.addColorStop(0, `rgba(${c},1)`); f.addColorStop(0.35, `rgba(${c},.6)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    function phare(p, c, R) {
      const x = X(p.x), y = Y(p.y);
      if (x > -30 && x < L + 30 && y > 20 && y < H + C * 3) {
        const f = g.createLinearGradient(0, y, 0, y - C * 6); f.addColorStop(0, `rgba(${c},.7)`); f.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = f; g.beginPath(); g.moveTo(x - C * 0.15, y); g.lineTo(x - C * 0.6, y - C * 6); g.lineTo(x + C * 0.6, y - C * 6); g.lineTo(x + C * 0.15, y); g.fill();
      } else {
        const a = Math.atan2(p.y - J.y, p.x - J.x), k = Math.min((L / 2 - 30) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 30) / Math.abs(Math.sin(a) || 1e-6));
        lueur(L / 2 + Math.cos(a) * k, Math.max(92, H / 2 + Math.sin(a) * k), c, R); // jamais sous la barre du haut
      }
    }
  }
  function boucle(t) {
    if (fini) return;
    const dt = Math.min(0.05, (t - avant) / 1000); avant = t;
    if (!pause) avancer(t, dt);
    if (!fini && !(pause && voile.classList.contains("visible"))) dessiner(t);
    requestAnimationFrame(boucle);
  }
  function quitter() {
    if (fini) return;
    fini = true; garder(); regard.disconnect();
    document.removeEventListener("keydown", appui); document.removeEventListener("keyup", relache); document.removeEventListener("visibilitychange", cache);
  }

  /* ---------- les rencontres ---------- */

  function porte(r) {
    arreter(); dire(PHRASES.porteMots);
    voile.innerHTML = `<div class="carte boite-evt ecrit"><div id="ecrire-evt"></div><button class="bouton clair petit" id="plus-tard">Plus tard</button></div>`;
    voile.classList.add("visible");
    let quitte = false;
    $("#plus-tard", voile).onclick = () => { quitte = true; evite = r.cle; repartir(); };
    ecrireMot($("#ecrire-evt", voile), prochain(), { titre: `🚪 Une porte à mots ! Écris pour entrer : ${r.emoji} ${esc(r.nom)}` }).then(async () => {
      if (quitte || !voile.isConnected) return;
      await ouvrirTerritoire(r.cle);
      await terminer(MONDE.etoilesPorte, "ile");
      if (!voile.isConnected) return;
      dire(PHRASES.porteOuverte); repartir();
      parler(`${r.emoji} ${r.nom} : la porte est ouverte pour toujours ! ⭐ +${MONDE.etoilesPorte}`, 4500);
    });
  }

  function rencontrer(rodeur) {
    arreter();
    const t = territoireEn(J.x, J.y), r = t && t.salle ? t : territoireEn(rodeur.x, rodeur.y);
    combatRodeur(voile, bulle, rodeur, r, Math.min(10, niveauRegion(r)), repartir);
  }

  // la fiche du boss rencontré
  function fiche(m) {
    arreter();
    const r = region(m.region), p = preparation(m), d = difficulte(m), connu = MAGIES.find(x => x.cle === faibleConnu(m.id));
    voile.innerHTML = `<div class="carte boite-evt fiche-boss">
      <div class="tete-evt"><span class="emo-boss">${m.emoji}</span><div><h2>${esc(m.nom)}</h2><div class="petit-gris">${esc(r.nom)} · ${esc(salle(r.salle).nom)} · niveau ${m.niveau}</div>
        <div class="rangs-boss">${Array.from({ length: ILE.rangs }, (_, i) => `<i class="${i < m.rang - 1 || m.conquis ? "ok" : i === m.rang - 1 ? "ici" : ""}"></i>`).join("")} Boss ${m.rang} sur ${ILE.rangs}</div></div></div>
      <p class="lisible petit">${m.conquis ? "Tu as gagné cette place. Il veut bien s'entraîner avec toi." : "Ce boss t'apprend une chose, puis vous vous battez. Battu, il devient ton ami."}</p>
      <ul class="coups-boss"><li>🎯 Point faible : ${connu ? `${connu.emoji} <b>${esc(connu.nom)}</b>` : "❓ essaie une magie"}</li>${m.specials.map(s => `<li>${COMBAT.effets[s.effet].emoji} <b>${esc(s.nom)}</b> : ${COMBAT.effets[s.effet].texte}</li>`).join("")}</ul>
      <div class="petit-gris">${m.conquis ? "🚩 Case conquise" : `<span class="niveau-maitre ${d}">${NIVEAUX[d]}</span>`} · ${p.coups} coups${p.force ? ` (💪 −${p.force})` : ""} · ⭐ +${m.conquis ? Math.round(ILE.etoilesMaitre(m.niveau, m.rang) / 4) : `${ILE.etoilesMaitre(m.niveau, m.rang) * (vautDouble(m) ? 2 : 1)}${vautDouble(m) ? " (double)" : ""} · ${euros(ILE.eurosMaitre(m.niveau, m.rang))}`}</div>
      <div class="suite-combat"><button class="bouton rouge" id="y-aller">⚔️ ${m.conquis ? "S'entraîner" : "Combattre"}</button><button class="bouton clair" id="fermer">Plus tard</button></div></div>`;
    voile.classList.add("visible");
    if (vise === m.id) vise = null;
    $("#y-aller", voile).onclick = () => { choisirMaitre(m.id); aller("combat"); };
    $("#fermer", voile).onclick = repartir;
  }

  // [v49] la leçon s'ouvre par-dessus la carte
  function lecon(r, boss) {
    if (!r.salle) return;
    if (!pause) arreter();
    ouvrirLecon(voile, bulle, r, boss, vers => { if (vers) vise = vers.id; repartir(); });
  }

  /* ---------- [v51] le ciel du jour ---------- */

  async function montrerCiel() {
    arreter();
    const c = cielDuJour();
    const cadeaux = c.cle === "marchand" && !c.pris ? ECHOPPE.pouvoirs.filter(p => p.temporaire && (etatEchoppe().sac[p.cle] || 0) < ECHOPPE.stockMax) : [];
    const magies = c.cle === "magie" && !c.pris && (etatIle().magies || []).length < ILE.magiesMax ? MAGIES : [];
    const cartes = [...cadeaux.map(p => [p.cle, p.emoji, p.nom, PHRASES[p.effet]]), ...magies.map(x => [x.cle, x.emoji, x.nom, x.effet])];
    const rien = (c.cle === "marchand" || c.cle === "magie") && !cartes.length;
    voile.innerHTML = `<div class="carte boite-evt ciel-boite"><div class="petit-gris">Le ciel du jour</div><div class="emo-evt">${c.emoji}</div><h2>${esc(c.nom)}</h2>
      <p class="lisible">${rien ? (c.pris ? "Tu as déjà pris ton cadeau aujourd'hui." : "Ton sac est plein. Reviens plus tard !") : c.casse ? "Tu as cassé ce malus. Bravo !" : esc(c.texte)}</p>
      ${cartes.length ? `<div class="choix-magies">${cartes.map(([cle, emo, nom, effet]) => `<button class="carte une-magie" data-cadeau="${cle}"><span class="emo-evt">${emo}</span><b>${esc(nom)}</b><span>${esc(effet)}</span></button>`).join("")}</div>` : ""}
      ${!c.bonus && !c.casse ? `<p class="lisible petit">Une leçon réussie du sensei casse le malus. 👴</p><button class="bouton vert" id="casser">👴 Leçon du sensei</button>` : ""}
      <button class="bouton ${!c.bonus && !c.casse ? "clair" : "vert"}" id="fermer">${cartes.length ? "Plus tard" : "Continuer ▶"}</button></div>`;
    voile.classList.add("visible");
    if (!c.vu) { dire(c.bonus ? PHRASES.cielBonus : PHRASES.cielMalus); await cielVu(); }
    if (!voile.isConnected) return;
    $("#fermer", voile).onclick = repartir;
    if ($("#casser", voile)) $("#casser", voile).onclick = () => { const t = territoireEn(J.x, J.y); lecon(t && t.salle ? t : TERRITOIRES.find(r => r.salle === domaineAAider()), null); };
    let pris = false;
    $$("[data-cadeau]", voile).forEach(b => b.onclick = async () => {
      if (pris) return; pris = true;
      await cielPris();
      if (c.cle === "magie") await enregistrer({ magies: [...(etatIle().magies || []), b.dataset.cadeau] });
      else { const ech = etatEchoppe(); await ecrire("echoppe", { ...ech, sac: { ...ech.sac, [b.dataset.cadeau]: (ech.sac[b.dataset.cadeau] || 0) + 1 } }); }
      dire(PHRASES.achete);
      if (ecran.isConnected) repartir();
    });
  }

  /* ---------- événements en chemin ---------- */

  async function evenement(evt) {
    const r = territoireEn(evt.x, evt.y), niveau = Math.min(10, Math.max(3, niveauRegion(r))), specs = r.specs || ["calcul"];
    const boite = (emo, titre, detail) => { voile.innerHTML = `<div class="carte boite-evt"><div class="emo-evt">${emo}</div><h2>${titre}</h2>${detail ? `<div class="gros">${detail}</div>` : ""}<button class="bouton vert" id="fermer">Continuer ▶</button></div>`; $("#fermer", voile).onclick = repartir; };
    voile.classList.add("visible"); voile.innerHTML = "";
    if (evt.type === "coffre") {
      // [v42] un coffre donne des étoiles, un pouvoir ou une vie (HYPOTHÈSE : 60 %, 25 %, 15 %)
      await objetPris(evt.id);
      const tirage = Math.random(), plus = aide("tresor") ? 3 : 0;
      const objet = tirage <= 0.85 && tirage > 0.45 ? await trouverObjet() : null; // [v51] objet temporaire trouvé
      const ech = etatEchoppe(), libres = ECHOPPE.pouvoirs.filter(p => (ech.sac[p.cle] || 0) < ECHOPPE.stockMax);
      let gain;
      if (tirage > 0.85 && ech.vies < ECHOPPE.viesMax) { await ecrire("echoppe", { ...ech, vies: ech.vies + 1 }); gain = "❤️ +1 vie"; }
      else if (objet) gain = `${objet.emoji} ${esc(objet.nom)}`;
      else if (tirage > 0.6 && libres.length) { const p = libres[Math.floor(Math.random() * libres.length)]; await ecrire("echoppe", { ...ech, sac: { ...ech.sac, [p.cle]: (ech.sac[p.cle] || 0) + 1 } }); gain = `${p.emoji} ${esc(p.nom)}`; }
      else { const n = hasard(...ILE.etoilesCoffre) + plus; await terminer(n, "ile"); gain = `⭐ +${n}`; }
      if (plus && !gain.startsWith("⭐")) { await terminer(plus, "ile"); gain += ` · ⭐ +${plus}`; }
      if (!voile.isConnected) return;
      dire(PHRASES.coffre); boite("🎁", "Un coffre !", gain); confettis(voile, 40);
      return;
    }
    if (evt.type === "piege") { // [v55] on en sort en écrivant
      const piege = PIEGES[evt.sorte] || PIEGES.brouillard;
      dire(PHRASES[piege.phrase]);
      voile.innerHTML = `<div class="carte boite-evt ecrit"><div id="ecrire-evt"></div></div>`;
      const { force } = await ecrireMot($("#ecrire-evt", voile), prochain(), { titre: `${piege.emoji} ${piege.titre} Écris pour sortir.` });
      if (!voile.isConnected) return;
      await objetPris(evt.id);
      const n = (force === 2 ? 2 : 1) + (eq.includes("cape") ? 2 : 0);
      await terminer(n, "ile");
      if (evt.sorte === "tunnel") { await tunnel(); const m = etatMonde(); J.x = m.x; J.y = m.y; }
      if (!voile.isConnected) return;
      boite("☀️", piege.sortie, `⭐ +${n}`);
      return;
    }
    const defi = evt.type === "defi", [emo, titre, phrase] = defi ? ["⚡", "Défi éclair !", PHRASES.defiEclair] : ["🥷", "Un ninja errant te défie !", PHRASES.ninjaErrant];
    const total = defi ? 1 : 3, vues = new Set();
    let n = 0, justes = 0;
    dire(phrase);
    function poser() {
      const q = questionNeuve(() => melangerChoix(questionDe(specs[n % specs.length], niveau)), vues);
      voile.innerHTML = `<div class="carte boite-evt">
        <div class="tete-evt"><span class="emo-evt">${emo}</span><div><h2>${titre}</h2><div class="petit-gris">${defi ? "Une question" : "Trois questions"}. Pas de vie en jeu.</div></div></div>
        <div class="enonce-p lisible" id="enonce-evt"></div><div class="figure-q">${q.figure || ""}</div>
        <div class="choix-p" id="choix-evt" style="grid-template-columns:repeat(${colonnes(q.choix)},1fr)"></div><div id="retour-evt"></div></div>`;
      let repondu = false;
      const montrer = () => {
        $("#enonce-evt", voile).innerHTML = enonceHTML(q.enonce);
        $("#choix-evt", voile).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
        $$("#choix-evt button", voile).forEach(b => b.onclick = () => { if (repondu) return; repondu = true; repondre(+b.dataset.k, b, q); });
      };
      if (q.montrer) { $("#enonce-evt", voile).innerHTML = `<div class="lisible petit">Regarde bien…</div>${q.montrer}`; setTimeout(montrer, q.duree); } else montrer();
      brancherSyllabes($("#enonce-evt", voile), bulle);
    }
    function repondre(k, bouton, q) {
      const juste = k === q.reponse;
      $$("#choix-evt button", voile).forEach(b => { b.disabled = true; });
      bouton.classList.add(juste ? "juste" : "faux");
      if (juste) justes++; else $(`#choix-evt [data-k="${q.reponse}"]`, voile).classList.add("juste");
      n++;
      $("#retour-evt", voile).innerHTML = `<div class="message-jeu ${juste ? "ok" : "non"}">${juste ? "Juste !" : "Pas cette fois."}</div>${juste ? "" : `<div class="explication-p lisible">${esc(q.explication || "")}</div>`}
        <div style="text-align:center;margin-top:10px"><button class="bouton" id="suite-evt">${n >= total ? "Continuer ▶" : "Question suivante ▶"}</button></div>`;
      $("#suite-evt", voile).scrollIntoView({ block: "nearest" });
      let suite = false;
      $("#suite-evt", voile).onclick = async () => {
        if (suite) return; suite = true; bulle.classList.remove("visible");
        if (n < total) return poser();
        const etoiles = defi ? justes * ILE.etoilesDefi : justes * ILE.etoilesErrant + (justes === total ? 4 : 0); // les trois justes : bonus
        await objetPris(evt.id);
        if (etoiles) await terminer(etoiles, "ile");
        if (voile.isConnected) boite(etoiles ? "🎉" : "💨", etoiles ? "Bien joué !" : "Le défi est passé.", etoiles ? `⭐ +${etoiles}` : "");
      };
    }
    poser();
  }

  /* ---------- l'arrivée ---------- */

  $("#retour", ecran).onclick = () => aller("accueil");
  $("#amis", ecran).onclick = () => aller("village");
  $("#magasin", ecran).onclick = () => ouvrirMagasin("accessoires", "ile");
  $("#ciel", ecran).onclick = () => { if (!pause) montrerCiel(); };
  majBoss(); majHaut();
  // il revient d'un combat : le boss tout proche ne se rouvre pas aussitôt
  evite = bosses.find(b => Math.hypot(b.x - J.x, b.y - J.y) < 2.2) || SENSEIS.find(s => Math.hypot(s.x - J.x, s.y - J.y) < 2.2) || null;
  requestAnimationFrame(t => { avant = t; boucle(t); });

  function bienvenue() { // une seule fois
    arreter(); dire(PHRASES.mondeTitre);
    const n = totalBattus(etatIle());
    voile.innerHTML = `<div class="carte boite-evt"><div class="emo-evt">🗺️</div><h2>Un seul grand monde !</h2>
      <p class="lisible">Garde ton doigt sur la carte : ton ninja marche. Les lumières montrent les boss.</p>
      ${n ? `<p class="lisible">🐾 Les ${n > 1 ? `${n} boss que tu as battus sont devenus tes amis` : "boss que tu as battu est devenu ton ami"} !</p>`.replace("Les boss que", "Le boss que") : ""}
      <button class="bouton vert" id="fermer">Explorer ▶</button></div>`;
    voile.classList.add("visible");
    $("#fermer", voile).onclick = async () => { await garderMonde({ bienvenue: true }); if (!cielDuJour().vu) montrerCiel(); else repartir(); };
  }
  const voulue = leconVoulue();
  if (voulue) lecon(region(voulue.region), voulue);
  else if (!w0.bienvenue) bienvenue();
  else if (!cielDuJour().vu) montrerCiel(); // [v51] annoncé une fois par jour, en arrivant
  return quitter;
}

// [v40, maquette Repos] plus de vies : la carte est fermée
function repos(ecran) {
  const solde = soldeEtoiles();
  ecran.innerHTML = `
    <div class="entete"><h1>💤 Plus de vies</h1><div class="droite"><button class="bouton clair petit" id="retour">◀ Dojo</button></div></div>
    <div class="repos carte">
      <div style="font-size:72px">🌙</div>
      <h2>Plus de vies pour l'instant</h2>
      <p class="lisible">La carte est fermée. Une leçon du sensei réussie te rend une vie. Une série au Dojo aussi.</p>
      <div class="carte prochaine-vie"><b>Ta prochaine vie</b><span>Réussis une série du Dojo (75 % de bonnes réponses ou plus), ou gagne un duel des tables. Demain matin, tu retrouves aussi ${ECHOPPE.viesParJour} vies.</span></div>
      <div style="display:flex;gap:14px;justify-content:center;flex-wrap:wrap">
        <button class="bouton vert" id="lecon">👴 Leçon du sensei</button>
        <button class="bouton clair" id="dojo">🥋 Aller au Dojo</button>
        <button class="bouton rouge ${solde < ECHOPPE.prixVie ? "terne" : ""}" id="vie">Acheter une vie · ⭐ ${ECHOPPE.prixVie}</button>
      </div>
      <p class="petit-gris">Ta place sur la carte, tes étoiles et tes accessoires sont gardés.</p>
    </div><div class="voile-ile" id="voile"></div><div class="bulle-syl" id="bulle-syl"></div>`;
  // [v49] la leçon marche aussi sans vie : du territoire du ninja, sinon du domaine le moins travaillé
  const boss = leconVoulue() || (vise && bossActuel(vise)), m = etatMonde(), t = territoireEn(m.x, m.y);
  const r = boss ? region(boss.region) : t && t.salle ? t : TERRITOIRES.find(x => x.salle === domaineAAider());
  $("#lecon", ecran).onclick = () => ouvrirLecon($("#voile", ecran), $("#bulle-syl", ecran), r, boss || null, () => {
    if (!ileOuverte()) { $("#voile", ecran).classList.remove("visible"); return; }
    fermer = ouvrir(ecran);
  });
  dire(PHRASES.ileFermee);
  $("#retour", ecran).onclick = () => aller("accueil");
  $("#dojo", ecran).onclick = () => aller("accueil");
  $("#vie", ecran).onclick = () => ouvrirMagasin("vies", "ile");
  // la carte rouverte depuis cet écran doit aussi s'arrêter quand on le quitte
  let fermer = null;
  const ouvrir = e => { e.innerHTML = ""; return ile(e); };
  return () => { if (fermer) fermer(); };
}
