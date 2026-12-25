// [v39] Le magasin (maquette Magasin) : les étoiles à dépenser achètent des vies, des pouvoirs et des accessoires.
// [Arnaud 2026-12-15] « l'entraînement permet d'acheter des pouvoirs et des vies ». Jamais avec la cagnotte.
// Un accessoire est gardé pour toujours ; on en équipe au plus ECHOPPE.equipesMax. [v52] La forge l'améliore avec des matériaux. La voix reste disponible ici.
import { ECHOPPE, DELAI_DOUBLE_TAP, TENUES, MATERIAUX, METAUX, COMPAGNONS } from "../config.js";
import { ILES, CASES_BOSS } from "../iles.js";
import { etatIle, rangBattu, totalBattus, TOTAL_BOSS } from "../ile.js";
import { soldeEtoiles, etatEchoppe, acheter, equiper } from "../jeux.js";
import { effetDe, niveauForge, coutForge, forger, materiaux, tenueComplete, compagnon, prendreCompagnon, souhaiter } from "../equipement.js";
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
    <p class="note-magasin">Trois au plus par combat. Tu en trouves aussi sur la carte. Aucun ne lit l'énoncé.</p>`;
  }
  // [v52] les matériaux gagnés en apprenant : un par domaine
  const reserve = () => { const m = materiaux(); return `<div class="reserve">${Object.entries(MATERIAUX).map(([s, x]) => `<span class="${m[s] ? "" : "vide"}" title="${esc(x.nom)}">${x.emoji} ${m[s] || 0}</span>`).join("")}</div>`; };
  const cout = c => `⭐ ${c.etoiles} · ${MATERIAUX[c.salle].emoji} ${c.n} ${MATERIAUX[c.salle].nom}`;
  const possible = (c, solde) => solde >= c.etoiles && (materiaux()[c.salle] || 0) >= c.n;

  function accessoires(ech, solde) {
    const a = ech.accessoires || [], eq = ech.equipes || [], complete = tenueComplete(eq);
    const carte = x => {
      const achete = a.includes(x.cle), porte = eq.includes(x.cle), c = achete && coutForge(x), n = niveauForge(x.cle);
      const bouton = achete ? `<button class="bouton ${porte ? "vert" : "clair"}" data-equiper="${x.cle}">${porte ? "✓ Équipé" : "Équiper"}</button>`
        : solde >= x.prix ? `<button class="bouton jaune" data-acheter="${x.cle}">Acheter · ⭐ ${x.prix}</button>`
        : `<span class="manque">⭐ ${x.prix} · il te manque ${x.prix - solde}</span>`;
      const forge = c ? `<button class="forge ${possible(c, solde) ? "" : "terne"}" data-forger="${x.cle}">🔨 En ${METAUX[n]}<small>${cout(c)}</small></button>` : "";
      return `<div class="accessoire ${porte ? "porte" : ""} ${achete && x.bonus ? "metal-" + METAUX[n - 1] : ""}">
        ${achete ? (x.bonus ? `<span class="metal">${METAUX[n - 1]}</span>` : "") : `<button class="coeur ${ech.souhait === x.cle ? "oui" : ""}" data-souhait="${x.cle}" aria-label="Je le veux">${ech.souhait === x.cle ? "💛" : "🤍"}</button>`}
        <span class="emo">${x.emoji}</span><span class="nom">${esc(x.nom)}</span>
        <span class="effet">${esc(effetDe(x))}</span>${bouton}${forge}</div>`;
    };
    const groupe = (titre, note, liste, plein) => `<h3 class="titre-tenue ${plein ? "complete" : ""}">${titre} <small>${note}</small></h3><div class="accessoires">${liste.map(carte).join("")}</div>`;
    return `<p class="note-magasin" style="margin-top:0">${esc(PHRASES.accessoireTitre)} Touche 🤍 pour choisir ton prochain objet.</p>${reserve()}
      ${groupe("🎒 Pour l'aventure", "", ECHOPPE.accessoires.filter(x => !x.tenue))}
      ${TENUES.map(t => { const p = ECHOPPE.accessoires.filter(x => x.tenue === t.cle), oui = complete && complete.cle === t.cle; return groupe(`${t.emoji} ${esc(t.nom)}`, oui ? `Complète ! ${esc(t.effet)}` : `Les 3 ensemble : ${esc(t.effet)}`, p, oui); }).join("")}`;
  }

  function compagnons(ech, solde) {
    const a = ech.compagnons || [], ici = compagnon();
    return `<p class="note-magasin" style="margin-top:0">Un compagnon te suit sur la carte et en combat. Il est là pour le plaisir.</p>${reserve()}
      <div class="accessoires">${COMPAGNONS.map(c => { const achete = a.includes(c.cle), porte = ici && ici.cle === c.cle;
        return `<div class="accessoire ${porte ? "porte" : ""}"><span class="emo">${c.emoji}</span><span class="nom">${esc(c.nom)}</span>
          <button class="bouton ${achete ? (porte ? "vert" : "clair") : possible(c, solde) ? "jaune" : "terne"}" data-compagnon="${c.cle}">${achete ? (porte ? "✓ Avec toi" : "Viens !") : "Adopter"}</button>${achete ? "" : `<span class="effet">${cout(c)}</span>`}</div>`; }).join("")}</div>`;
  }

  // un trophée par boss battu : impossible à acheter
  function trophees() {
    const e = etatIle();
    return `<p class="note-magasin" style="margin-top:0">Chaque boss battu te laisse un trophée. Tu en as ${totalBattus(e)} sur ${TOTAL_BOSS}.</p>
      ${ILES.map(i => { const t = CASES_BOSS.filter(c => c.ile === i.cle).flatMap(c => c.suite.slice(0, rangBattu(e, c.id)));
        return `<h3 class="titre-tenue">${i.emoji} ${esc(i.nom)} <small>${t.length}</small></h3><div class="trophees">${t.length ? t.map(b => `<span class="trophee" title="${esc(b.nom)}">${b.emoji}<small>${esc(b.nom)}</small></span>`).join("") : `<span class="petit-gris">Pas encore de trophée ici.</span>`}</div>`; }).join("")}`;
  }

  function rendre() {
    const ech = etatEchoppe(), solde = soldeEtoiles();
    const sac = Object.values(ech.sac || {}).reduce((t, n) => t + n, 0);
    const portes = (ech.equipes || []).map(c => ECHOPPE.accessoires.find(x => x.cle === c)?.emoji || "").join("");
    const contenu = onglet === "vies" ? vies(ech, solde) : onglet === "pouvoirs" ? pouvoirs(ech, solde) : onglet === "compagnons" ? compagnons(ech, solde) : onglet === "trophees" ? trophees() : accessoires(ech, solde);
    ecran.innerHTML = `
      <div class="entete">
        <button class="hp" id="dire-titre" aria-label="Écouter">🔊</button>
        <h1>🏮 Le magasin</h1>
        <div class="droite"><span class="points-coin" id="solde">⭐ ${solde} à dépenser</span><button class="bouton clair petit" id="retour">◀ Retour</button></div>
      </div>
      <div class="magasin">
        <div>
          <div class="onglets">
            ${[["vies", "❤️ Vies"], ["pouvoirs", "✨ Pouvoirs"], ["accessoires", "🎒 Accessoires"], ["compagnons", "🐾 Amis"], ["trophees", "🏆 Trophées"]].map(([c, n]) => `<button data-onglet="${c}" class="${onglet === c ? "actif" : ""}">${n}</button>`).join("")}
          </div>
          ${contenu}
        </div>
        <div class="carte ton-ninja">
          <h2 style="margin:0">Ton ninja</h2>
          <div class="figure-ninja">🥷${compagnon() ? `<small>${compagnon().emoji}</small>` : ""}</div>${tenueComplete(ech.equipes || []) ? `<div class="tenue-portee">${tenueComplete(ech.equipes).emoji} ${esc(tenueComplete(ech.equipes).nom)}</div>` : ""}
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
    const resultat = r => { if (r === "ok") { dire(PHRASES.achete); rendre(); } else dire(r === "pasAssez" ? PHRASES.pasAssezMateriau : PHRASES.pasAssez); };
    $$("[data-forger]", ecran).forEach(b => b.onclick = async () => { if (troptot()) return; const r = await forger(b.dataset.forger); if (r === "ok") { dire(PHRASES.forge); rendre(); } else resultat(r); });
    $$("[data-compagnon]", ecran).forEach(b => b.onclick = async () => { if (troptot()) return; const avait = (etatEchoppe().compagnons || []).includes(b.dataset.compagnon), r = await prendreCompagnon(b.dataset.compagnon); if (r === "ok") { if (!avait) dire(PHRASES.ami); rendre(); } else resultat(r); });
    $$("[data-souhait]", ecran).forEach(b => b.onclick = async () => { if (troptot()) return; await souhaiter(b.dataset.souhait); rendre(); });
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
