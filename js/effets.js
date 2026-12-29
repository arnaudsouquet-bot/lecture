// [v55, PLAN-MONDE.md] Les effets du combat : particules, jets de magie, foudre, grands cris écrits. Dessinés sur un canvas posé sur la scène.
// Rien ne bouge ici pendant qu'il lit ou écrit : un effet part après une réponse et dure moins de 2 secondes. Pas de flash plein écran.
const COULEURS = {
  feu: ["#ffdb4d", "#ff7a1a", "#d9341a"], glace: ["#ffffff", "#a8e6f5", "#4fb3d9"], foudre: ["#fffbd0", "#ffe14d", "#b79bff"], vent: ["#ffffff", "#d5efe6", "#9fd0c0"],
  or: ["#fff3b0", "#f4b400", "#ffffff"], coup: ["#ffffff", "#ffd9b0", "#e2502b"], encre: ["#2f3f8f", "#5b74d8", "#a9b8ff"], soin: ["#d8ffe6", "#5fd08a", "#ffffff"]
};
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function creerEffets(scene) {
  const toile = document.createElement("canvas"), cri = document.createElement("div"), g = toile.getContext("2d");
  toile.className = "fx-combat"; cri.className = "cri-combat"; cri.setAttribute("aria-hidden", "true");
  scene.append(toile, cri);
  let parts = [], eclairs = 0, tourne = false, avant = 0;
  const L = () => toile.clientWidth, H = () => toile.clientHeight;

  function image(t) {
    if (!toile.isConnected) return;
    const k = Math.min(3, (t - avant) / 16.7 || 1); avant = t;
    if (toile.width !== L() || toile.height !== H()) { toile.width = L(); toile.height = H(); }
    g.clearRect(0, 0, toile.width, toile.height);
    parts = parts.filter(p => p.v > 0);
    for (const p of parts) {
      if (p.attente > 0) { p.attente -= k; continue; }
      p.x += p.dx * k; p.y += p.dy * k; p.dy += p.g * k; p.v -= 0.018 * k;
      if (p.v <= 0) continue;
      g.globalAlpha = Math.min(1, p.v * 1.6); g.fillStyle = p.c; g.beginPath();
      if (p.losange) { g.moveTo(p.x, p.y - p.r * 2); g.lineTo(p.x + p.r, p.y); g.lineTo(p.x, p.y + p.r * 2); g.lineTo(p.x - p.r, p.y); } else g.arc(p.x, p.y, p.r * (0.4 + p.v), 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    if (eclairs > 0) {
      eclairs -= k; g.lineJoin = "round";
      for (const [epais, c] of [[15, "#b79bff"], [6, "#ffffff"]]) {
        g.strokeStyle = c; g.lineWidth = epais;
        for (let j = 0; j < 3; j++) {
          let s = Math.floor(eclairs / 9) * 7 + j * 31; const hasard = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
          const x = L() * (0.62 + j * 0.12); g.beginPath(); g.moveTo(x, 0);
          for (let i = 1; i < 8; i++) g.lineTo(x + (hasard() - 0.5) * 80, H() * 0.78 * i / 7);
          g.stroke();
        }
      }
    }
    if (parts.length || eclairs > 0) requestAnimationFrame(image); else { tourne = false; g.clearRect(0, 0, toile.width, toile.height); }
  }
  const lancer = () => { if (!tourne) { tourne = true; avant = performance.now(); requestAnimationFrame(image); } };

  return {
    // éclats autour d'un point (x, y : de 0 à 1 dans la scène)
    pluie(sorte, n, x, y, force = 9) {
      for (let i = 0; i < (calme ? n / 5 : n); i++) {
        const a = Math.random() * 6.28, s = Math.random() * force;
        parts.push({ x: L() * x, y: H() * y, dx: Math.cos(a) * s, dy: Math.sin(a) * s - 2, g: sorte === "feu" ? -0.05 : 0.16, r: 3 + Math.random() * 8, v: 0.7 + Math.random() * 0.6, c: COULEURS[sorte][i % 3], losange: sorte === "glace" || sorte === "or" });
      }
      lancer();
    },
    // un jet qui traverse la scène, du ninja vers le boss
    jet(sorte) {
      const n = calme ? 20 : 120;
      for (let i = 0; i < n; i++) parts.push({ attente: i / n * 28, x: L() * 0.2, y: H() * 0.68, dx: L() * 0.02 + Math.random() * 5, dy: -H() * 0.007 + (Math.random() - 0.5) * 6, g: 0, r: 6 + Math.random() * 13, v: 0.78, c: COULEURS[sorte][i % 3], losange: sorte === "glace" });
      lancer();
    },
    // la magie tombe du ciel sur le boss
    averse(sorte) {
      const n = calme ? 16 : 90;
      for (let i = 0; i < n; i++) parts.push({ attente: Math.random() * 30, x: L() * (0.52 + Math.random() * 0.46), y: -20, dx: -1.5 + Math.random() * 2, dy: H() * 0.022 + Math.random() * 4, g: 0.12, r: 5 + Math.random() * 10, v: 1, c: COULEURS[sorte][i % 3], losange: true });
      lancer();
    },
    foudre() { eclairs = calme ? 12 : 48; lancer(); },
    crier(texte) { cri.textContent = texte; cri.classList.remove("visible"); void cri.offsetWidth; cri.classList.add("visible"); },
    secouer() { if (calme) return; scene.classList.remove("secousse"); void scene.offsetWidth; scene.classList.add("secousse"); }
  };
}

/* ---------- le ninja et les boss dessinés ---------- */

export const NINJA_CORPS = '<ellipse cx="80" cy="192" rx="46" ry="8" fill="#0003"/><path d="M36 62q-34 0-34 26 20-14 38-8zM36 66Q6 84 14 110q12-22 30-26z" fill="#c8402a"/><path d="M50 118h60l10 62H40z" fill="#24324f"/><path d="M80 118h30l10 62H84z" fill="#1a2540"/><path d="M42 146h76v13H42z" fill="#c8402a"/><rect x="44" y="172" width="28" height="20" rx="8" fill="#1a2540"/><rect x="88" y="172" width="28" height="20" rx="8" fill="#1a2540"/><path d="M112 122q30 6 30 28" stroke="#24324f" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M136 156L156 84" stroke="#dfe8ea" stroke-width="7" stroke-linecap="round"/><path d="M128 146l20 7" stroke="#f4b400" stroke-width="7" stroke-linecap="round"/><circle cx="80" cy="70" r="52" fill="#24324f"/><path d="M80 18a52 52 0 0 1 0 104q36-50 0-104z" fill="#1a2540"/><path d="M36 58q44-14 88 0v22q-44 14-88 0z" fill="#ffd9b0"/><circle cx="66" cy="69" r="7" fill="#22302f"/><circle cx="98" cy="69" r="7" fill="#22302f"/><circle cx="68" cy="66" r="2.4" fill="#fff"/><circle cx="100" cy="66" r="2.4" fill="#fff"/><path d="M29 50q51-20 102 0l-3 11q-48-17-96 0z" fill="#c8402a"/>';
export const NINJA = `<svg viewBox="0 0 160 200" aria-hidden="true">${NINJA_CORPS}</svg>`;

const dents = (n, x, y, d, h) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * d} ${y}l${d * 0.42} ${h}l${d * 0.42} ${-h}z" fill="#fffbe9"/>`).join("");
const croco = (a, b, c, ventre) => `<svg viewBox="0 0 500 400" aria-hidden="true"><path d="M400 210q100 40 96 150-2 30-50 26l-90-10z" fill="${b}"/><path d="M205 160q100-70 190 10 60 90 20 210H232q-50-110-27-220z" fill="${b}"/><path d="M225 210q54-26 92 10 28 80 4 160h-86q-38-92-10-170z" fill="${ventre}"/><path d="M226 262h100M224 300h108M230 340h96" stroke="#0002" stroke-width="6"/><path d="M330 112l26-34 14 42 34-22 2 46 36-10-10 46 34 6-22 36" fill="${c}"/><path d="M200 172q-92-8-172 14-22 12-8 30 90 36 200 14z" fill="${b}"/><path d="M40 190q80-12 170-6l-6 16q-90-2-160 4z" fill="#a03038"/>${dents(8, 44, 196, 20, -19)}<g class="machoire"><path d="M300 96q-50-34-96-2-30 24-84 28-76 4-108 30-14 22 8 32 110-10 210-8 70-16 70-80z" fill="${a}"/><path d="M20 184q110-10 210-8l-4 9q-100-3-200 6z" fill="#7e1f2b"/>${dents(8, 34, 184, 22, 23)}<ellipse cx="34" cy="146" rx="8" ry="5" fill="#0006"/><path d="M196 96q26-42 62-12 6 28-20 34-34 4-42-22z" fill="${c}"/><ellipse class="oeil-boss" cx="226" cy="98" rx="21" ry="18" fill="#fff6c9"/><ellipse cx="220" cy="99" rx="5" ry="14" fill="#1b1b1b"/><path d="M194 76l62 14" stroke="${c}" stroke-width="11" stroke-linecap="round"/></g><path d="M250 236q-56 10-84 54" stroke="${b}" stroke-width="32" fill="none" stroke-linecap="round"/><path d="M152 290l-16 22 22-6 0 22 16-16 12 18 6-28z" fill="#fffbe9"/><path d="M236 372h72v20h-82zM340 372h74v20h-76z" fill="${c}"/></svg>`;
const dragon = (a, b, c, ventre) => croco(a, b, c, ventre).replace("<path d=\"M400 210", `<path d="M330 190Q360 40 480 6q-14 50 10 78-40 4-44 40-34 0-44 34-40 0-72 32z" fill="${c}"/><path d="M345 180Q380 70 476 14M352 184q50-50 128-96M358 188q30-26 84-62" stroke="${a}" stroke-width="5" fill="none"/><path d="M400 210`).replace("</g>", `<path d="M262 74q34-30 28-66 26 40 0 82z" fill="#f3e3b0"/></g>`);
const golem = (a, b, c, lueur) => `<svg viewBox="0 0 500 400" aria-hidden="true"><path d="M170 150l40-46h150l46 50 14 130-34 60H196l-40-66z" fill="${b}"/><path d="M290 104h70l46 50 14 130-34 60h-70z" fill="${c}"/><path d="M212 200l40-26 30 30-18 44-46-8z" fill="${a}"/><path d="M300 250l44-14 26 34-30 34-40-16z" fill="${b}"/><g class="machoire"><path d="M206 40l44-30h84l34 34-6 62-30 26h-96l-32-32z" fill="${a}"/><path d="M300 10h34l34 34-6 62-30 26h-40z" fill="${b}"/><path d="M220 58l44 12M290 72l44-12" stroke="#2b2b2b" stroke-width="12" stroke-linecap="round"/><ellipse class="oeil-boss" cx="246" cy="80" rx="13" ry="11" fill="${lueur}"/><ellipse class="oeil-boss" cx="312" cy="80" rx="13" ry="11" fill="${lueur}"/><path d="M240 112h74l-8 12h-56z" fill="#2b2b2b"/></g><path d="M158 158l-56 34-30 76 14 60 50 6 16-60 26-40z" fill="${a}"/><path d="M72 268l-22 44 30 40 56-6 6-44z" fill="${b}"/><path d="M412 166l46 40 20 80-20 56-48-6-10-60z" fill="${c}"/><path d="M200 340h70l6 50h-90zM316 340h72l12 50h-84z" fill="${c}"/><path d="M262 176l18 60-22 40 26 66M352 150l-14 56 34 52" stroke="${lueur}" stroke-width="5" fill="none" opacity=".75"/></svg>`;
const VERT = ["#4aa355", "#3f8f4a", "#256238", "#e9dc9c"];
// les boss importants sont dessinés ; les autres gardent leur image, en géant
const DESSINS = {
  "Le Crocodile conjugueur": () => croco(...VERT), "L'Alligator des verbes": () => croco("#7d9a4a", "#68823c", "#45592a", "#e6dcae"), "Le Tyrannosaure des verbes": () => croco("#b8754a", "#9d5f3b", "#6f3f28", "#efd9b4"),
  "Le Dragon de la rivière": () => dragon("#4a90c4", "#3a76a8", "#24527c", "#dfeef2"), "La Chimère des parts": () => dragon("#c4553d", "#a5432f", "#6f2b22", "#f4d9a8"), "Le Roi des tempêtes": () => dragon("#6a62b8", "#544c9c", "#363070", "#dcd8f4"),
  "Le Golem d'équerre": () => golem("#b3a78f", "#978b74", "#766b58", "#ffd24a"), "Le Golem de cristal": () => golem("#a9e0ea", "#7cc0d0", "#5297ac", "#ffffff"), "L'Homme de brique": () => golem("#c97a58", "#ac6144", "#844631", "#ffe08a"), "Le Géant de fer": () => golem("#a4adb8", "#858f9c", "#626c79", "#7fe0ff")
};
export const dessinDe = b => (DESSINS[b.nom] ? DESSINS[b.nom]() : null);
