// L'échoppe de Maître Kazé : les étoiles à dépenser achètent des vies et des pouvoirs pour le parcours du combattant.
// [Arnaud 2026-12-15] « l'entraînement permet d'acheter des pouvoirs et des vies ». Jamais avec la cagnotte.
// Ici la voix reste disponible (ce n'est pas un énoncé du parcours).
import { ECHOPPE } from "../config.js";
import { soldeEtoiles, etatEchoppe, acheter } from "../jeux.js";
import { aller } from "../session.js";
import { dire, direSuite } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc } from "../outils.js";

export default function echoppe(ecran) {
  function rendre() {
    const ech = etatEchoppe(), solde = soldeEtoiles();
    const coeurs = Array.from({ length: ECHOPPE.viesMax }, (_, k) => `<span class="${k < ech.vies ? "" : "vide"}">${k < ech.vies ? "❤️" : "🤍"}</span>`).join("");
    ecran.innerHTML = `
      <div class="entete">
        <button class="hp" id="dire-titre" aria-label="Écouter">🔊</button>
        <h1>🏮 L'échoppe de Maître Kazé</h1>
        <div class="droite"><span class="points-coin" id="solde">⭐ ${solde}</span><button class="bouton clair petit" id="retour">◀ Le Dojo</button></div>
      </div>
      <div class="carte vies">
        <div class="coeurs">${coeurs}</div>
        <div class="texte-vies"><b>Mes vies : ${ech.vies} sur ${ECHOPPE.viesMax}</b>
          <span class="petit-gris">${ECHOPPE.viesParJour} vies offertes chaque matin. Une erreur contre un maître coûte une vie.</span></div>
        <button class="bouton rouge ${ech.vies >= ECHOPPE.viesMax || solde < ECHOPPE.prixVie ? "terne" : ""}" data-acheter="vie" style="flex:none">Une vie : ${ECHOPPE.prixVie} ⭐</button>
      </div>
      <div class="pouvoirs">
        ${ECHOPPE.pouvoirs.map(p => {
          const stock = ech.sac[p.cle] || 0;
          return `<div class="pouvoir">
            <button class="hp petit-hp" data-dire="${p.cle}" aria-label="Écouter">🔊</button>
            <span class="emo">${p.emoji}</span>
            <span class="nom">${esc(p.nom)}</span>
            <span class="effet">${esc(PHRASES[p.effet])}</span>
            <span class="stock">Dans ton sac : ${stock}</span>
            <button class="bouton jaune ${stock >= ECHOPPE.stockMax || solde < p.prix ? "terne" : ""}" data-acheter="${p.cle}">${p.prix} ⭐</button>
          </div>`;
        }).join("")}
      </div>
      <p class="note-echoppe">Les pouvoirs serviront dans le parcours du combattant, deux au plus par combat. Aucun ne lit l'énoncé.</p>`;
    $("#dire-titre", ecran).onclick = ev => dire(PHRASES.echoppeTitre, { bouton: ev.currentTarget });
    $("#retour", ecran).onclick = () => aller("accueil");
    $$("[data-dire]", ecran).forEach(b => b.onclick = () => {
      const p = ECHOPPE.pouvoirs.find(x => x.cle === b.dataset.dire);
      direSuite([{ texte: p.nom }, { texte: PHRASES[p.effet] }], { bouton: b });
    });
    $$("[data-acheter]", ecran).forEach(b => b.onclick = async () => {
      const r = await acheter(b.dataset.acheter);
      if (r === "ok") { dire(PHRASES.achete); rendre(); }
      else dire(r === "pasAssez" ? PHRASES.pasAssez : b.dataset.acheter === "vie" ? PHRASES.viesPleines : PHRASES.sacPlein);
    });
  }
  rendre();
}
