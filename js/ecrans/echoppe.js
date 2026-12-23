// [v39] Le magasin (maquette Magasin) : les étoiles à dépenser achètent des vies, des pouvoirs et des accessoires.
// [Arnaud 2026-12-15] « l'entraînement permet d'acheter des pouvoirs et des vies ». Jamais avec la cagnotte.
// Un accessoire est gardé pour toujours ; on en équipe au plus ECHOPPE.equipesMax. La voix reste disponible ici.
import { ECHOPPE, DELAI_DOUBLE_TAP } from "../config.js";
import { soldeEtoiles, etatEchoppe, acheter, equiper } from "../jeux.js";
import { aller } from "../session.js";
import { dire, direSuite } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc } from "../outils.js";

let onglet = "accessoires", retour = "accueil";
// ouvre le magasin sur un onglet ; « ◀ Retour » revient à l'écran donné (accueil ou île)
export const ouvrirMagasin = (o, depuis = "accueil") => { onglet = o; retour = depuis; aller("echoppe"); };

export default function echoppe(ecran) {
  // [v43] les boutons sont recréés après chaque achat : la garde d'app.js ne reconnaît pas le 2e tap, on le bloque ici
  let dernier = -Infinity;
  const troptot = () => { const t = performance.now(), non = t - dernier < DELAI_DOUBLE_TAP; if (!non) dernier = t; return non; };
  function vies(ech, solde) {
    const coeurs = Array.from({ length: ECHOPPE.viesMax }, (_, k) => `<span>${k < ech.vies ? "❤️" : "🤍"}</span>`).join("");
    return `<div class="carte vies">
        <div class="coeurs">${coeurs}</div>
        <div class="texte-vies"><b>Mes vies : ${ech.vies} sur ${ECHOPPE.viesMax}</b>
          <span class="petit-gris">${ECHOPPE.viesParJour} vies offertes chaque matin, et une de plus pour chaque série réussie au Dojo. Une erreur contre un maître coûte une vie.</span></div>
        <button class="bouton rouge ${ech.vies >= ECHOPPE.viesMax || solde < ECHOPPE.prixVie ? "terne" : ""}" data-acheter="vie" style="flex:none">Une vie : ${ECHOPPE.prixVie} ⭐</button>
      </div>`;
  }
  function pouvoirs(ech, solde) {
    return `<div class="pouvoirs">${ECHOPPE.pouvoirs.map(p => {
      const stock = ech.sac[p.cle] || 0;
      return `<div class="pouvoir">
        <button class="hp petit-hp" data-dire="${p.cle}" aria-label="Écouter">🔊</button>
        <span class="emo">${p.emoji}</span><span class="nom">${esc(p.nom)}</span>
        <span class="effet">${esc(PHRASES[p.effet])}</span><span class="stock">Dans ton sac : ${stock}</span>
        <button class="bouton jaune ${stock >= ECHOPPE.stockMax || solde < p.prix ? "terne" : ""}" data-acheter="${p.cle}">${p.prix} ⭐</button>
      </div>`;
    }).join("")}</div>
    <p class="note-magasin">Deux pouvoirs au plus par combat. Aucun ne lit l'énoncé.</p>`;
  }
  function accessoires(ech, solde) {
    const a = ech.accessoires || [], eq = ech.equipes || [];
    return `<p class="note-magasin" style="margin-top:0">${esc(PHRASES.accessoireTitre)}</p>
      <div class="accessoires">${ECHOPPE.accessoires.map(x => {
        const achete = a.includes(x.cle), porte = eq.includes(x.cle);
        const bouton = achete ? `<button class="bouton ${porte ? "vert" : "clair"}" data-equiper="${x.cle}">${porte ? "✓ Équipé" : "Équiper"}</button>`
          : solde >= x.prix ? `<button class="bouton jaune" data-acheter="${x.cle}">Acheter · ⭐ ${x.prix}</button>`
          : `<span class="manque">⭐ ${x.prix} · il te manque ${x.prix - solde}</span>`;
        return `<div class="accessoire ${porte ? "porte" : ""}">
          <span class="emo">${x.emoji}</span><span class="nom">${esc(x.nom)}</span>
          <span class="effet">${esc(x.effet)}</span>${bouton}</div>`;
      }).join("")}</div>`;
  }

  function rendre() {
    const ech = etatEchoppe(), solde = soldeEtoiles();
    const sac = Object.values(ech.sac || {}).reduce((t, n) => t + n, 0);
    const portes = (ech.equipes || []).map(c => ECHOPPE.accessoires.find(x => x.cle === c)?.emoji || "").join("");
    const contenu = onglet === "vies" ? vies(ech, solde) : onglet === "pouvoirs" ? pouvoirs(ech, solde) : accessoires(ech, solde);
    ecran.innerHTML = `
      <div class="entete">
        <button class="hp" id="dire-titre" aria-label="Écouter">🔊</button>
        <h1>🏮 Le magasin</h1>
        <div class="droite"><span class="points-coin" id="solde">⭐ ${solde} à dépenser</span><button class="bouton clair petit" id="retour">◀ Retour</button></div>
      </div>
      <div class="magasin">
        <div>
          <div class="onglets">
            ${[["vies", "❤️ Vies"], ["pouvoirs", "✨ Pouvoirs"], ["accessoires", "🎒 Accessoires"]].map(([c, n]) => `<button data-onglet="${c}" class="${onglet === c ? "actif" : ""}">${n}</button>`).join("")}
          </div>
          ${contenu}
        </div>
        <div class="carte ton-ninja">
          <h2 style="margin:0">Ton ninja</h2>
          <div class="figure-ninja">🥷</div>
          <div class="portes">${portes}</div>
          <div class="ligne"><span>Vies</span><b>${ech.vies} / ${ECHOPPE.viesMax}</b></div>
          <div class="ligne"><span>Pouvoirs dans le sac</span><b>${sac}</b></div>
          <div class="ligne"><span>Accessoires</span><b>${(ech.accessoires || []).length} / ${ECHOPPE.accessoires.length}</b></div>
          <p class="note-magasin">Vie ⭐ ${ECHOPPE.prixVie} · pouvoir ⭐ ${Math.min(...ECHOPPE.pouvoirs.map(p => p.prix))} à ${Math.max(...ECHOPPE.pouvoirs.map(p => p.prix))}. Les accessoires sont gardés pour toujours.</p>
        </div>
      </div>`;
    $("#dire-titre", ecran).onclick = ev => dire(PHRASES.echoppeTitre, { bouton: ev.currentTarget });
    $("#retour", ecran).onclick = () => aller(retour);
    $$("[data-onglet]", ecran).forEach(b => b.onclick = () => { onglet = b.dataset.onglet; rendre(); });
    $$("[data-dire]", ecran).forEach(b => b.onclick = () => {
      const p = ECHOPPE.pouvoirs.find(x => x.cle === b.dataset.dire);
      direSuite([{ texte: p.nom }, { texte: PHRASES[p.effet] }], { bouton: b });
    });
    $$("[data-acheter]", ecran).forEach(b => b.onclick = async () => {
      if (troptot()) return;
      const r = await acheter(b.dataset.acheter);
      if (r === "ok") { dire(PHRASES.achete); rendre(); }
      else dire(r === "pasAssez" ? PHRASES.pasAssez : b.dataset.acheter === "vie" ? PHRASES.viesPleines : PHRASES.sacPlein);
    });
    $$("[data-equiper]", ecran).forEach(b => b.onclick = async () => {
      if (troptot()) return;
      const avant = (etatEchoppe().equipes || []).includes(b.dataset.equiper);
      const r = await equiper(b.dataset.equiper);
      if (r === "ok") { dire(avant ? PHRASES.retire : PHRASES.equipe); rendre(); }
      else if (r === "plein") dire(PHRASES.tropEquipes);
    });
  }
  rendre();
}
