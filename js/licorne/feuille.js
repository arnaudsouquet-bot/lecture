// [v54, étape L3] Feuilles à imprimer pour le crayon, ouvertes depuis l'espace parent : une couleur, les chiffres ou le prénom.
// Chaque ligne : le modèle avec le départ de chaque trait, puis des lettres à repasser, puis des cases vides.
import { $, $$, esc } from "../outils.js";
import { aller } from "../session.js";
import { COULEURS, LETTRES } from "./donnees.js";
import { PETITES, CHIFFRES } from "./lire.js";
import { prenomLicorne, couleurEnCours } from "./etat.js";
import { lettresDuPrenom } from "./jeux2.js";

const CASES = 7, A_REPASSER = 4;
let choix = null;

function dessin(traits, sorte, bas) {
  const lignes = traits.map(d => `<path d="${d}" fill="none" stroke="${sorte === "modele" ? "#333" : "#999"}" stroke-width="${sorte === "modele" ? 13 : 5}" stroke-linecap="round" stroke-linejoin="round" ${sorte === "modele" ? "" : 'stroke-dasharray="2 13"'}/>`).join("");
  const departs = sorte !== "modele" ? "" : traits.map((d, k) => { const [, x, y] = /^M([\d.]+) ([\d.]+)/.exec(d); return `<g transform="translate(${+x + (k ? 14 : 0)} ${y})"><circle r="13" fill="#fff" stroke="#d6334a" stroke-width="4"/><text y="7" text-anchor="middle" font-size="19" font-weight="bold" fill="#d6334a">${k + 1}</text></g>`; }).join("");
  return `<svg viewBox="0 -10 200 260"><path d="M0 ${bas}H200" stroke="#9ec5f0" stroke-width="2"/>${lignes}${departs}</svg>`;
}
const ligne = ([traits, bas]) => `<div class="f-ligne">${Array.from({ length: CASES }, (_, k) => `<div>${k === 0 ? dessin(traits, "modele", bas) : k <= A_REPASSER ? dessin(traits, "pointille", bas) : dessin([], "vide", bas)}</div>`).join("")}</div>`;

export function feuille(ecran) {
  const nom = lettresDuPrenom(prenomLicorne()), base = c => (LETTRES[c] && LETTRES[c].traits ? c : c.normalize("NFD")[0]);
  if (choix === null) choix = String(couleurEnCours());
  const options = [...COULEURS.map((c, i) => [String(i), `${c.nom[0].toUpperCase() + c.nom.slice(1)} : ${c.lettres.filter(l => LETTRES[l].traits).join(", ")}`]), ["chiffres", "Les chiffres"], ...(nom.length ? [["prenom", "Son prénom"]] : [])];
  // [traits, ligne de base] : les minuscules sont posées plus haut, pour la place des queues (g, j, p, q, y)
  const grands = t => [t, 210], traits = choix === "chiffres" ? CHIFFRES.map(grands) : choix === "prenom" ? nom.map(c => (LETTRES[base(c)] || {}).traits).filter(Boolean).map(grands)
    : COULEURS[+choix].lettres.filter(l => LETTRES[l].traits).flatMap(l => [grands(LETTRES[l].traits), [PETITES[l], 182]]);
  ecran.innerHTML = `<div class="entete f-outils"><h1>🖨️ Feuille à imprimer</h1><div class="droite"><button class="bouton vert petit" id="imprimer">Imprimer</button><button class="bouton clair petit" id="retour">◀ Espace parent</button></div></div>
    <div class="carte f-outils"><label>Que doit-elle écrire ? <select id="f-choix" style="font:inherit;font-size:19px;padding:8px">${options.map(([v, t]) => `<option value="${v}" ${v === choix ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      <p class="petit-gris">Le numéro montre où commence chaque trait. Si l'iPad n'imprime pas depuis l'app, faites une capture d'écran.</p></div>
    <div class="f-page">${traits.map(ligne).join("")}</div>`;
  $("#f-choix", ecran).onchange = e => { choix = e.target.value; feuille(ecran); };
  $("#imprimer", ecran).onclick = () => window.print();
  $("#retour", ecran).onclick = () => aller("parent");
}
