// [v55, PLAN-MONDE.md] Écrire au clavier de l'app : grandes touches AZERTY, accents visibles, aucun mot proposé.
// Un vrai clavier branché à l'iPad marche aussi. Pas de chronomètre. Deux essais, puis le mot est montré et recopié.
import { corriger, conseil, lettresJustes, noter } from "../ecriture.js";
import { dire } from "../voix.js";
import { $, esc } from "../outils.js";

const RANGS = ["éèêàùçôîû'", "azertyuiop", "qsdfghjklm", "wxcvbn"];
// les touches ne portent ni « .bouton » ni « data-c » : la garde du double tap avalerait les lettres doubles
const touches = (espace, fin) => `<div class="clv">${RANGS.map((r, i) => `<div>${[...r].map(c => `<button class="${i ? "" : "acc"}" data-touche="${esc(c)}">${c}</button>`).join("")}${i === 3 ? `<button class="large ef" data-touche="Backspace">⌫ Effacer</button>` : ""}</div>`).join("")}
  <div>${espace ? `<button class="large" data-touche=" ">espace</button>` : ""}<button class="large va" data-touche="Enter">${fin}</button></div></div>`;

// branche les touches de la zone et le vrai clavier ; rend la fonction qui débranche
function brancher(zone, touche) {
  const clv = $(".clv", zone);
  const auClavier = e => {
    if (!clv.isConnected) return debrancher();
    if (e.ctrlKey || e.metaKey) return;
    if (e.key === "Backspace" || e.key === "Enter" || (e.key.length === 1 && /[\p{L}'’ .!?,-]/u.test(e.key))) { e.preventDefault(); touche(e.key); }
  };
  const debrancher = () => { document.removeEventListener("keydown", auClavier); clv.onpointerdown = clv.onclick = null; };
  clv.onpointerdown = e => { const b = e.target.closest("[data-touche]"); if (b) { e.preventDefault(); touche(b.dataset.touche); } };
  clv.onclick = e => { const b = e.target.closest("[data-touche]"); if (b && e.detail === 0) touche(b.dataset.touche); }; // VoiceOver
  document.addEventListener("keydown", auClavier);
  return debrancher;
}

// x : un exercice (js/conjugue.js). Rend { force } : 2 juste du premier coup, 1 au deuxième essai, 0 recopié.
// La promesse ne finit jamais si l'écran est quitté.
export function ecrireMot(zone, x, { titre = "" } = {}) {
  return new Promise(fini => {
    let s = "", essai = 0, modele = false, marque = null, fige = false;
    const majuscule = /^\p{Lu}/u.test(x.mot);
    zone.innerHTML = `<div class="ecrire-mot">${titre ? `<div class="ecrire-titre">${titre}</div>` : ""}
      <p class="ecrire-consigne">${esc(x.consigne)}${x.dicter ? ` <button class="hp" data-ecoute aria-label="Écouter la phrase">🔊</button>` : ""}</p>
      <p class="ecrire-phrase">${esc(x.avant)}${x.colle ? "" : " "}<span class="trou-mot"></span>${x.apres === "." ? "" : " "}${esc(x.apres)}</p>
      <p class="ecrire-aide" role="status"></p>${touches(x.mot.includes(" "), "Valider ✓")}</div>`;
    const trou = $(".trou-mot", zone), aide = $(".ecrire-aide", zone);
    trou.style.minWidth = `${Math.max(3, Math.min(16, x.mot.length + 1)) * 0.66}em`;
    const montrer = () => { trou.innerHTML = [...s].map((c, i) => `<i class="${marque ? (marque[i] ? "b" : "f") : ""}">${c === " " ? "&nbsp;" : esc(c)}</i>`).join(""); };
    const ecouter = () => dire(x.dicter, { bouton: $("[data-ecoute]", zone) });
    if (x.dicter) { $("[data-ecoute]", zone).onclick = ecouter; ecouter(); }
    const debrancher = brancher(zone, c => {
      if (fige) return;
      if (c === "Backspace") { marque = null; s = [...s].slice(0, -1).join(""); return montrer(); }
      if (c !== "Enter") {
        marque = null;
        if (c === "’") c = "'";
        if (!/[.!?,]/.test(c) && s.length < x.mot.length + 6) s += majuscule && !s ? c.toUpperCase() : c.toLowerCase();
        return montrer();
      }
      if (!s.trim()) return;
      const r = corriger(x, s);
      if (!essai) noter(x, r, s); // seul le premier essai compte pour le suivi
      if (r === "juste" || r === "accent") {
        fige = true; debrancher(); s = x.mot; marque = [...s].map(() => true); montrer();
        aide.className = "ecrire-aide ok";
        aide.textContent = r === "accent" ? `Bien ! Regarde les accents : ${x.mot}` : modele ? "Bien recopié !" : "Bien écrit !";
        setTimeout(() => fini({ force: modele ? 0 : essai ? 1 : 2 }), r === "accent" ? 1700 : 750);
        return;
      }
      essai++;
      marque = lettresJustes(s, x.mot); montrer();
      if (essai >= 2) { modele = true; aide.textContent = `On écrit : ${x.mot}. Recopie-le.`; }
      else aide.textContent = r === "autre" && marque.every(Boolean) ? "Il manque des lettres." : conseil(x, r);
    });
  });
}

// écrire librement (sa propre phrase) : rien n'est corrigé, un parent relira. Rend le texte, ou null.
export function ecrireLibre(zone, { titre, consigne }) {
  return new Promise(fini => {
    let s = "";
    zone.innerHTML = `<div class="ecrire-mot"><div class="ecrire-titre">${titre}</div><p class="ecrire-consigne">${esc(consigne)}</p>
      <p class="ecrire-phrase"><span class="trou-mot libre"></span></p><p class="ecrire-aide" role="status"></p>${touches(true, "Envoyer ✓")}
      <button class="bouton clair petit" data-plus-tard>Plus tard</button></div>`;
    const trou = $(".trou-mot", zone), aide = $(".ecrire-aide", zone), montrer = () => { trou.textContent = s; };
    const debrancher = brancher(zone, c => {
      if (c === "Backspace") { s = [...s].slice(0, -1).join(""); return montrer(); }
      if (c !== "Enter") { if (s.length < 90) s += s ? c.toLowerCase() : c.toUpperCase(); return montrer(); }
      if (s.trim().split(/\s+/).length < 3) { aide.textContent = "Écris au moins trois mots."; return; }
      debrancher(); fini(s.trim());
    });
    $("[data-plus-tard]", zone).onclick = () => { debrancher(); fini(null); };
  });
}
