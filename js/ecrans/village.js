// [v55, PLAN-MONDE.md] Le village des amis : tous les boss battus. L'enfant choisit son équipe de 2,
// et peut écrire chaque jour un ordre à lui (la 5e marche de l'écriture) : l'app ne corrige pas, un parent relit.
import { ILE, MONDE } from "../config.js";
import { amis, equipe, choisirAmi, seRepose } from "../amis.js";
import { phraseDuJour, garderPhrase } from "../ecriture.js";
import { ecrireLibre } from "./clavier.js";
import { dessinDe } from "../effets.js";
import { salle } from "../salles.js";
import { terminer } from "../jeux.js";
import { aller, message } from "../session.js";
import { dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, confettis } from "../outils.js";

export function village(ecran) {
  const tous = amis().reverse();
  function rendre() {
    const eq = equipe().map(a => a.id);
    ecran.innerHTML = `
      <div class="entete"><h1>🐾 Le village de tes amis</h1><div class="droite"><span class="puce">${tous.length} ami${tous.length > 1 ? "s" : ""}</span><button class="bouton vert petit" id="carte">🗺️ La carte</button><button class="bouton clair petit" id="retour">◀ Dojo</button></div></div>
      ${tous.length ? `<p class="lisible village-aide">Choisis ${ILE.amisMax} amis. Ils t'aident sur la carte. En combat, écris leur ordre : ils attaquent !</p>
        ${phraseDuJour() ? `<p class="petit-gris">✍️ Ton ordre du jour est écrit. Reviens demain !</p>` : `<button class="bouton jaune" id="ordre">✍️ Invente un ordre pour un ami · ⭐ +${MONDE.etoilesPhrase}</button>`}
        <div class="amis-village">${tous.map(a => { const d = dessinDe(a); return `<button class="carte un-ami ${eq.includes(a.id) ? "pris" : ""}" data-ami="${a.id}" aria-pressed="${eq.includes(a.id)}">
          ${eq.includes(a.id) ? `<i class="fait-jour">✓</i>` : ""}<span class="tete-ami ${d ? "svg-boss" : ""}">${d || a.emoji}</span><b>${esc(a.nom)}</b><span>${a.pouvoir.emoji} ${esc(a.pouvoir.texte)}</span><small>${seRepose(a.id) ? "💤 Il se repose jusqu'à demain" : esc(salle(a.salle).nom)}</small></button>`; }).join("")}</div>`
      : `<div class="carte vide-village"><div style="font-size:80px">🏡</div><h2>Le village est encore vide</h2><p class="lisible">Bats un boss : il viendra habiter ici.</p></div>`}
      <div class="voile-ile" id="voile"></div>`;
    $("#carte", ecran).onclick = () => aller("ile");
    $("#retour", ecran).onclick = () => aller("accueil");
    if ($("#ordre", ecran)) $("#ordre", ecran).onclick = ecrireOrdre;
    let occupe = false;
    $$("[data-ami]", ecran).forEach(b => b.onclick = async () => { if (occupe) return; occupe = true; const y = scrollY; await choisirAmi(b.dataset.ami); if (ecran.isConnected) { rendre(); scrollTo(0, y); } });
  }
  async function ecrireOrdre() {
    const voile = $("#voile", ecran), ami = equipe()[0] || tous[0];
    voile.innerHTML = `<div class="carte boite-evt ecrit"><div id="libre"></div></div>`; voile.classList.add("visible");
    const texte = await ecrireLibre($("#libre", voile), { titre: `${ami.emoji} Un ordre pour ton ami`, consigne: "Invente une phrase d'au moins trois mots. Un parent la lira." });
    if (!voile.isConnected) return;
    if (texte) { await garderPhrase(texte, ami.nom); await terminer(MONDE.etoilesPhrase, "accueil"); if (!ecran.isConnected) return; message(`Ton ordre est gardé ! ⭐ +${MONDE.etoilesPhrase}`); }
    rendre();
    if (texte) confettis(ecran, 60);
  }
  rendre();
  if (tous.length) dire(PHRASES.villageTitre);
}
