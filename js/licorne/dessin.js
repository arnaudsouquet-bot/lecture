// Dessins du pays de la licorne, en SVG (aucune image à télécharger).
import { COULEURS } from "./donnees.js";

const T = COULEURS.map(c => c.teinte);

// la licorne et ses surprises (liste de SURPRISES dans etat.js)
export function licorne(surprises = []) {
  const a = s => surprises.includes(s);
  const c = a("criniere") ? [T[0], T[1], T[2], T[3], T[4], T[6]] : ["#f7a8d0", "#f9b9da", "#f7a8d0", "#f9b9da", "#f7a8d0", "#f9b9da"];
  const meche = (d, k, l = 15) => `<path d="${d}" fill="none" stroke="${c[k]}" stroke-width="${l}" stroke-linecap="round"/>`;
  return `<svg class="l-licorne" viewBox="0 0 320 320" aria-hidden="true">
    ${a("nuage") ? `<g fill="#fff" stroke="#d6e6ff" stroke-width="4"><path d="M60 300 a30 30 0 0 1 12-56 a44 44 0 0 1 78-14 a42 42 0 0 1 74 8 a32 32 0 0 1 32 62 Z"/></g>` : `<ellipse cx="150" cy="296" rx="96" ry="12" fill="#000" opacity=".08"/>`}
    <g class="l-queue">${meche("M78 196 C30 180 28 236 44 262", 0)}${meche("M80 204 C44 200 48 240 62 266", 2)}${meche("M82 212 C62 214 62 244 80 262", 4)}</g>
    <g fill="#f3e9fb"><rect x="96" y="222" width="26" height="66" rx="12"/><rect x="176" y="222" width="26" height="66" rx="12"/></g>
    <ellipse cx="148" cy="206" rx="76" ry="50" fill="#fff" stroke="#eadcf5" stroke-width="4"/>
    <g fill="#fff" stroke="#eadcf5" stroke-width="4"><rect x="116" y="226" width="28" height="66" rx="13"/><rect x="194" y="222" width="28" height="70" rx="13"/></g>
    <g fill="#c9a6ec"><path d="M118 276h24v8a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z"/><path d="M196 276h24v8a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z"/></g>
    ${a("ailes") ? `<g class="l-aile" fill="#e3f2ff" stroke="#a9cdf5" stroke-width="4"><path d="M150 196 C100 180 78 120 96 92 C112 112 120 112 126 106 C132 126 142 126 148 122 C152 144 164 150 172 150 C178 176 168 192 150 196Z"/></g>` : ""}
    <path d="M186 212 C176 176 184 146 196 126 L246 150 C238 178 236 200 214 222Z" fill="#fff"/><path d="M243 146 C238 176 236 194 220 214" fill="none" stroke="#eadcf5" stroke-width="4" stroke-linecap="round"/>
    <g>${meche("M200 74 C168 84 164 116 178 138", 0, 18)}${meche("M192 104 C162 122 164 150 176 168", 1, 18)}${meche("M184 136 C158 158 164 180 176 196", 3, 18)}${meche("M196 90 C180 108 178 130 188 150", 4, 14)}</g>
    <path d="M194 62 L190 30 L216 50Z" fill="#fff" stroke="#eadcf5" stroke-width="4" stroke-linejoin="round"/><path d="M198 54 L196 40 L208 50Z" fill="#ffc9e3"/>
    <path d="M232 52 L262 2 L256 60Z" fill="#ffd96a" stroke="#f0b429" stroke-width="3" stroke-linejoin="round"/><path d="M240 40 L257 45 M247 27 L259 31" stroke="#f0b429" stroke-width="3"/>
    <ellipse cx="228" cy="100" rx="50" ry="48" fill="#fff" stroke="#eadcf5" stroke-width="4"/>
    <ellipse cx="262" cy="122" rx="30" ry="24" fill="#ffe3f0" stroke="#f5c9de" stroke-width="3"/>
    <circle cx="270" cy="116" r="3.5" fill="#d98bb0"/><path d="M250 132 Q262 142 276 132" fill="none" stroke="#c96a97" stroke-width="4" stroke-linecap="round"/>
    <g class="l-oeil"><ellipse cx="230" cy="96" rx="9" ry="12" fill="#4b3869"/><circle cx="233" cy="91" r="3.5" fill="#fff"/></g>
    <circle cx="212" cy="118" r="9" fill="#ffb8d6" opacity=".7"/>
    ${meche("M214 56 C222 66 214 78 206 84", 2, 14)}${meche("M224 54 C232 64 226 74 220 78", 5, 12)}
    ${a("couronne") ? `<g transform="rotate(-14 210 48)"><path d="M184 56 L180 26 L196 40 L208 20 L220 40 L236 26 L232 56Z" fill="#ffd43b" stroke="#e8a800" stroke-width="3" stroke-linejoin="round"/><circle cx="208" cy="46" r="5" fill="#ff5d6c"/><circle cx="194" cy="48" r="3.5" fill="#4dabf7"/><circle cx="222" cy="48" r="3.5" fill="#51cf66"/></g>` : ""}
    ${a("etoiles") ? [[40, 70, 15], [92, 34, 11], [150, 20, 9], [300, 180, 13], [30, 150, 10]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10L3 -3L10 -3L4 2L6 9L0 5L-6 9L-4 2L-10 -3L-3 -3Z" fill="#ffd43b" stroke="#f0b429"/>`).join("") : ""}
    ${a("collier") ? `<path d="M190 176 Q214 196 240 178" fill="none" stroke="#4dabf7" stroke-width="7" stroke-linecap="round"/><path d="M215 190 L224 202 L215 214 L206 202Z" fill="#ff5d6c" stroke="#fff" stroke-width="2"/>` : ""}
    ${a("papillons") ? [[120, 130, T[4]], [286, 60, T[6]]].map(([x, y, t]) => `<g transform="translate(${x} ${y})" fill="${t}"><ellipse cx="-8" cy="-5" rx="9" ry="7"/><ellipse cx="8" cy="-5" rx="9" ry="7"/><ellipse cx="-6" cy="6" rx="6" ry="5"/><ellipse cx="6" cy="6" rx="6" ry="5"/><rect x="-1.5" y="-10" width="3" height="20" rx="1.5" fill="#4b3869"/></g>`).join("") : ""}
    ${a("fleurs") ? [[188, 214, T[0]], [208, 218, T[2]], [226, 206, T[6]]].map(([x, y, t]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(r => `<circle r="6.5" cy="-8" transform="rotate(${r})" fill="${t}"/>`).join("")}<circle r="5" fill="#fff6c9"/></g>`).join("") : ""}
  </svg>`;
}

// l'arc-en-ciel qui sert de carte : gris, puis coloré selon la part gagnée de chaque couleur
// « lettres » : celles de la couleur en cours, posées sur son arc (rang)
export function arcEnCiel(parts, lettres = [], rang = 0) {
  const R = 430, pas = 40, cx = 500, cy = 470;
  const arc = r => `M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return `<svg class="l-arc" viewBox="0 0 1000 480" aria-hidden="true">
    ${COULEURS.map((c, i) => { const r = R - i * pas; return `<path d="${arc(r)}" fill="none" stroke="#e6e3ee" stroke-width="${pas - 3}"/>${parts[i] > 0 ? `<path d="${arc(r)}" pathLength="100" fill="none" stroke="${c.teinte}" stroke-width="${pas - 3}" stroke-dasharray="${parts[i] * 100} 200"/>` : ""}`; }).join("")}
    ${lettres.map((l, i) => { const t = Math.PI * (1 - (i + 0.5) / lettres.length), r = R - rang * pas, x = cx + r * Math.cos(t), y = cy - r * Math.sin(t);
      return `<g transform="translate(${x} ${y})"><circle r="30" fill="#fff" stroke="${l.part >= 1 ? "#ffd43b" : l.part > 0 ? COULEURS[rang].teinte : "#cfcada"}" stroke-width="6"/><text y="12" text-anchor="middle" font-size="34" font-weight="bold" fill="${l.part > 0 ? "#4b3869" : "#9a94a8"}">${l.nom}</text></g>`; }).join("")}
  </svg>`;
}

const IGLOO = `<svg viewBox="0 0 100 100" class="l-dessin" aria-hidden="true"><path d="M8 82 A42 46 0 0 1 92 82Z" fill="#dff1ff" stroke="#7fb4dd" stroke-width="4"/><path d="M14 62H86M26 46H74M50 36V46M36 46V62M64 46V62M24 62V82" stroke="#7fb4dd" stroke-width="3" fill="none"/><path d="M36 82 V74 A14 16 0 0 1 64 74 V82Z" fill="#4a7ba6"/></svg>`;
const JUPE = `<svg viewBox="0 0 100 100" class="l-dessin" aria-hidden="true"><path d="M34 16H66V28H34Z" fill="#c2255c"/><path d="M34 28H66L90 82Q50 96 10 82Z" fill="#ff8ab5" stroke="#c2255c" stroke-width="4" stroke-linejoin="round"/><path d="M42 30L32 86M50 30V89M58 30L68 86" stroke="#c2255c" stroke-width="3" fill="none"/></svg>`;
const DESSINS = { igloo: IGLOO, jupe: JUPE };
export const image = m => DESSINS[m.emoji] ? DESSINS[m.emoji] : m.emoji === "0" ? `<span class="l-emoji l-chiffre">0</span>` : `<span class="l-emoji">${m.emoji}</span>`;
