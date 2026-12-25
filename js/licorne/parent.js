// Carte « Licorne » de l'espace parent : lettres, parties, et les sons à écouter ou à enregistrer soi-même.
import { lire, ecrire } from "../store.js";
import { direSuite } from "../voix.js";
import { message, aller } from "../session.js";
import { $, $$, esc, jour, plusJours, dateCourte } from "../outils.js";
import { COULEURS } from "./donnees.js";
import { etat, lettre, situation, partCouleur, couleurEnCours, remettreAZero, prenomLicorne, changerPrenom } from "./etat.js";
import { sonDe } from "./jeux.js";
import { HISTOIRES } from "./lire.js";

const JEUX = { syllabes: "☁️ Les syllabes", son: "👂 Le premier son", lettres: "🔎 La chasse aux lettres", trace: "✏️ Le tracé magique", rimes: "🎵 Les rimes", petites: "Aa Les petites lettres",
  mariage: "💞 Les lettres se marient", lis: "👓 Je lis", ecris: "✍️ J'écris", histoires: "📚 Les petites histoires", chiffres: "🔢 Les chiffres", prenom: "🪪 Mon prénom" };
const DUREE_MAX = 3000; // HYPOTHÈSE : un son dure moins de 3 secondes
const sons = () => lire("licorne-sons", {});

export function carteLicorne() {
  const e = etat(), depuis = plusJours(jour(), -6), semaine = e.parties.filter(p => p.jour >= depuis), derniere = e.parties.at(-1);
  const ligneJeu = ([k, nom]) => {
    const p = semaine.filter(x => x.jeu === k), taux = Math.round(p.reduce((t, x) => t + x.r, 0) / p.reduce((t, x) => t + x.n, 0) * 100);
    return `<div class="ligne"><span>${nom}</span><span>${p.length ? `${p.length} partie${p.length > 1 ? "s" : ""} en 7 jours${k === "trace" ? "" : ` · <b>${taux} %</b> du premier coup`}` : `<span class="petit-gris">pas joué cette semaine</span>`}</span></div>`;
  };
  return `<div class="carte">
    <h2>🦄 Le pays de la licorne</h2>
    <div class="ligne"><span>Prénom <span class="petit-gris">(reste sur l'iPad)</span></span><input id="lic-prenom" value="${esc(prenomLicorne())}" autocomplete="off" style="font:inherit;font-size:16px;padding:6px 10px;border-radius:8px;border:1px solid #b9b2a4;width:200px"></div>
    <div class="ligne"><span>Son prénom dit par vous <span class="petit-gris">(pour le jeu « Mon prénom »)</span></span><span>${sons().prenom ? `<button class="mini" data-son="prenom">🔊 Écouter</button> ` : ""}<button class="mini" data-enreg="prenom">🎙️ Enregistrer</button>${sons().prenom ? ` <button class="mini danger" data-oter="prenom">Ôter ma voix</button>` : ""}</span></div>
    <div class="ligne"><span>Pour écrire au crayon</span><button class="mini" id="lic-feuille">🖨️ Feuilles à imprimer</button></div>
    <div class="ligne"><span>Histoires lues</span><b>${(e.histoires || []).length} / ${HISTOIRES.length}</b></div>
    <div class="ligne"><span>Étoiles · dernière partie</span><b>${e.etoiles} · ${derniere ? dateCourte(derniere.jour) : "aucune"}</b></div>
    ${Object.entries(JEUX).map(ligneJeu).join("")}
    <h3>Les lettres et leurs sons</h3>
    <p class="petit-gris" style="margin-top:0">Écoutez chaque son : on doit entendre « mmm », pas « èm ». S'il est mauvais, enregistrez-le avec votre voix (3 secondes au plus). L'enregistrement reste sur l'iPad.</p>
    ${COULEURS.map((c, i) => `<details ${i === couleurEnCours() ? "open" : ""}><summary><b>${c.nom[0].toUpperCase() + c.nom.slice(1)}</b> : ${c.lettres.join(", ")} <span class="petit-gris">${Math.round(partCouleur(c) * 100)} %</span></summary>${c.lettres.map(l => `<div class="ligne"><span><b>${l}</b> <span class="petit-gris">${situation(l)} · tracée ${lettre(l).traces + (lettre(l).tracesPetites || 0)} fois</span></span>
      <span><button class="mini" data-son="${l}">🔊 Écouter</button> <button class="mini" data-enreg="${l}">🎙️ Enregistrer</button>${sons()[l] ? ` <button class="mini danger" data-oter="${l}">Ôter ma voix</button>` : ""}</span></div>`).join("")}</details>`).join("")}
    <div class="actions"><button class="mini danger" id="lic-zero">Remettre la licorne à zéro</button></div>
    <p class="petit-gris">À utiliser après vos propres essais, avant qu'elle commence. Vos enregistrements sont gardés.</p>
  </div>`;
}

export function brancherLicorne(ecran, recharger) {
  $("#lic-prenom", ecran).onchange = async e => { await changerPrenom(e.target.value); message("Prénom enregistré ✔"); };
  $$("[data-son]", ecran).forEach(b => b.onclick = () => direSuite([b.dataset.son === "prenom" ? { texte: "…", son: "prenom" } : sonDe(b.dataset.son)]));
  $("#lic-feuille", ecran).onclick = () => aller("feuille");
  $$("[data-enreg]", ecran).forEach(b => b.onclick = () => enregistrer(b, recharger));
  $$("[data-oter]", ecran).forEach(b => b.onclick = async () => {
    const s = { ...sons() }; delete s[b.dataset.oter];
    await ecrire("licorne-sons", s); recharger();
  });
  $("#lic-zero", ecran).onclick = async () => {
    if (!confirm("Effacer les étoiles, les surprises et les lettres de la licorne ? L'autre univers n'est pas touché.")) return;
    await remettreAZero(); message("Licorne remise à zéro ✔"); recharger();
  };
}

let enCours = null;
async function enregistrer(bouton, recharger) {
  if (enCours) { if (enCours.bouton === bouton && enCours.micro) enCours.micro.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return message("Le micro n'est pas disponible ici");
  const moi = enCours = { bouton };
  let flux = null;
  try {
    flux = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (!bouton.isConnected) return;
    const micro = moi.micro = new MediaRecorder(flux), bouts = [];
    micro.ondataavailable = e => bouts.push(e.data);
    const fini = new Promise(ok => { micro.onstop = ok; });
    const arreter = () => { if (micro.state === "recording") micro.stop(); };
    micro.start();
    bouton.textContent = "⏹️ Arrêter";
    const minuterie = setTimeout(arreter, DUREE_MAX);
    // espace parent quitté pendant l'enregistrement : la minuterie est annulée, le micro est coupé ici
    window.addEventListener("hashchange", arreter, { once: true });
    await fini;
    clearTimeout(minuterie); window.removeEventListener("hashchange", arreter);
    if (!bouton.isConnected) return;
    const url = await new Promise((ok, ko) => {
      const r = new FileReader();
      r.onload = () => ok(r.result); r.onerror = () => ko(r.error);
      r.readAsDataURL(new Blob(bouts, { type: micro.mimeType }));
    });
    await ecrire("licorne-sons", { ...sons(), [bouton.dataset.enreg]: url });
    message("Son enregistré ✔ Écoutez-le");
    recharger();
  } catch (e) {
    message("Micro refusé ou indisponible");
    if (bouton.isConnected) bouton.textContent = "🎙️ Enregistrer";
  } finally {
    if (flux) flux.getTracks().forEach(t => t.stop());
    enCours = null;
  }
}
