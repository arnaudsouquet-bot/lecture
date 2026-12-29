// [v51, PLAN-CARTE.md étape C3] Un rôdeur attaque sur la carte : petit combat, 2 bonnes réponses pour gagner, 2 erreurs pour perdre.
// Gagné : des étoiles et souvent un objet. Perdu [Arnaud 2026-12-25 : « une vie ou un objet, jamais plus »] :
// il vole un objet trouvé (jamais un objet acheté), sinon une vie, mais jamais la dernière.
import { ILE, ECHOPPE } from "../config.js";
import { etatEchoppe, terminer, noterRatee } from "../jeux.js";
import { perdreVie } from "../parcours.js";
import { trouverObjet, perdreObjetTrouve, compagnon } from "../equipement.js";
import { rodeurBattu } from "../monde.js";
import { questionDe } from "../parcours-questions.js";
import { nomNotion } from "../lecons.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { ecrireMot } from "./clavier.js";
import { prochain } from "../ecriture.js";
import { dire } from "../voix.js";
import { son } from "../sons.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, confettis, melangerChoix, questionNeuve } from "../outils.js";

export function combatRodeur(voile, bulle, rodeur, r, niveau, fermer) {
  let n = 0, justes = 0, faux = 0;
  const vues = new Set(), ami = compagnon();
  const points = (k, total, classe) => Array.from({ length: total }, (_, i) => `<i class="${i < k ? classe : ""}"></i>`).join("");
  voile.classList.add("visible");
  dire(PHRASES.rodeur);
  son("prepare");

  const scene = () => `<div class="scene-rodeur" style="--c:${r.couleur}">
    <div class="corps heros" id="r-heros"><div class="silhouette">🥷</div>${ami ? `<span class="ami-rodeur">${ami.emoji}</span>` : ""}</div>
    <div class="score-rodeur"><b>${esc(rodeur.nom)}</b><span class="points-mission">${points(justes, 2, "ok")}</span></div>
    <div class="corps adversaire" id="r-adv"><div class="silhouette">${rodeur.emoji}</div></div></div>`;

  // [v55] le premier coup s'écrit au clavier ; recopié, il compte quand même : c'est l'essai qui apprend
  async function ecrire() {
    n++;
    voile.innerHTML = `<div class="carte boite-evt rodeur"><div id="ecrire-evt"></div></div>`;
    const { force } = await ecrireMot($("#ecrire-evt", voile), prochain(), { titre: `${rodeur.emoji} ${esc(rodeur.nom)} t'attaque ! Écris pour le frapper.` });
    if (!voile.isConnected) return;
    justes++;
    voile.innerHTML = `<div class="carte boite-evt rodeur">${scene()}<div class="message-jeu ok">${force === 2 ? "Quel coup ! ⚔️" : "Touché ! ⚔️"}</div><button class="bouton" id="suite-evt">Continuer ▶</button></div>`;
    $("#r-heros", voile).classList.add("frappe"); son("sabre");
    setTimeout(() => { $("#r-adv", voile).classList.add("recule"); son("choc"); }, 260);
    let suite = false;
    $("#suite-evt", voile).onclick = () => { if (suite) return; suite = true; poser(); };
  }

  function poser() {
    const spec = r.specs[n % r.specs.length], q = questionNeuve(() => melangerChoix(questionDe(spec, niveau)), vues);
    n++;
    voile.innerHTML = `<div class="carte boite-evt rodeur">${scene()}
      <div class="enonce-p lisible" id="enonce-evt"></div><div class="figure-q">${q.figure || ""}</div>
      <div class="choix-p" id="choix-evt" style="grid-template-columns:repeat(${colonnes(q.choix)},1fr)"></div><div id="retour-evt"></div></div>`;
    const montrer = () => {
      $("#enonce-evt", voile).innerHTML = enonceHTML(q.enonce);
      $("#choix-evt", voile).innerHTML = q.choix.map((c, k) => `<button data-k="${k}">${esc(c)}</button>`).join("");
      $$("#choix-evt button", voile).forEach(b => b.onclick = () => repondre(+b.dataset.k, b));
    };
    if (q.montrer) { $("#enonce-evt", voile).innerHTML = `<div class="lisible petit">Regarde bien…</div>${q.montrer}`; setTimeout(montrer, q.duree); }
    else montrer();
    brancherSyllabes($("#enonce-evt", voile), bulle);
    let repondu = false;
    function repondre(k, bouton) {
      if (repondu) return; repondu = true;
      const juste = k === q.reponse, heros = $("#r-heros", voile), adv = $("#r-adv", voile);
      $$("#choix-evt button", voile).forEach(b => { b.disabled = true; });
      bouton.classList.add(juste ? "juste" : "faux");
      if (juste) justes++;
      else { faux++; $(`#choix-evt [data-k="${q.reponse}"]`, voile).classList.add("juste"); noterRatee("ile-" + r.cle, q.enonce, nomNotion(spec, q)); }
      (juste ? heros : adv).classList.add("frappe"); son("sabre");
      setTimeout(() => { (juste ? adv : heros).classList.add("recule"); son("choc"); }, 260);
      const fini = justes >= 2 || faux >= 2;
      $("#retour-evt", voile).innerHTML = `<div class="message-jeu ${juste ? "ok" : "non"}">${juste ? "Touché ! ⚔️" : `${esc(rodeur.nom)} t'a touché !`}</div>
        ${juste ? "" : `<div class="explication-p lisible">${esc(q.explication || "")}</div>`}<button class="bouton" id="suite-evt">Continuer ▶</button>`;
      $("#suite-evt", voile).scrollIntoView({ block: "nearest" });
      let suite = false;
      $("#suite-evt", voile).onclick = () => { if (suite) return; suite = true; bulle.classList.remove("visible"); if (fini) fin(); else poser(); };
    }
  }

  async function fin() {
    await rodeurBattu(rodeur.id);
    let titre, detail, emoji;
    if (justes >= 2) {
      const objet = Math.random() < ILE.objetRodeur ? await trouverObjet() : null;
      await terminer(ILE.etoilesRodeur, "ile");
      emoji = "🎉"; titre = `${rodeur.nom} s'enfuit !`; detail = `⭐ +${ILE.etoilesRodeur}${objet ? ` · ${objet.emoji} ${esc(objet.nom)}` : ""}`;
    } else {
      const vole = await perdreObjetTrouve();
      if (vole) { emoji = rodeur.emoji; titre = `${rodeur.nom} te vole un objet`; detail = `${vole.emoji} ${esc(vole.nom)}`; }
      else if (etatEchoppe().vies > 1) { await perdreVie(); emoji = rodeur.emoji; titre = `${rodeur.nom} s'enfuit`; detail = `Une vie en moins : ❤️ ${etatEchoppe().vies} / ${ECHOPPE.viesMax}`; }
      else { emoji = "💨"; titre = `${rodeur.nom} s'enfuit`; detail = "Tu gardes ta dernière vie."; }
    }
    if (!voile.isConnected) return;
    voile.innerHTML = `<div class="carte boite-evt"><div class="emo-evt">${emoji}</div><h2>${esc(titre)}</h2><div class="gros">${detail}</div><button class="bouton vert" id="fermer">Continuer ▶</button></div>`;
    if (justes >= 2) confettis(voile, 40);
    $("#fermer", voile).onclick = fermer;
  }
  ecrire();
}
