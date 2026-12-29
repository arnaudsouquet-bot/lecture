// [v49, PLAN-CARTE.md étape C1] La leçon du sensei, sur la carte : une règle et un exemple, 5 questions, puis une magie à choisir.
// La règle peut être écoutée (🔊) ; les énoncés se lisent SEULS, comme partout dans les combats [Arnaud 2026-12-15].
import { ILE, MAGIES, ETOILES_PAR_REPONSE, JEU_DE_SPECIALITE } from "../config.js";
import { etatIle, enregistrer, niveauRegion } from "../ile.js";
import { choisirLecon, questionsDeLecon, texteDeLecon, nomNotion, oral } from "../lecons.js";
import { noterRatee, noterSerie, rendreVie, terminer } from "../jeux.js";
import { serieReussie } from "../entrainement.js";
import { salle } from "../salles.js";
import { bonusEquipes } from "../equipement.js";
import { actif, casserMalus } from "../ciel.js";
import { enonceHTML, brancherSyllabes } from "../ecrit.js";
import { colonnes } from "./quiz-ecrit.js";
import { annoncesSerie } from "./mission.js";
import { dire, direSuite, taire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc, confettis } from "../outils.js";

// une leçon demandée depuis un autre écran (après un combat) : la carte l'ouvre en arrivant
let voulue = null;
export const vouloirLecon = m => { voulue = m; };
export const leconVoulue = () => { const m = voulue; voulue = null; return m; };

// voile : la fenêtre de la carte ; r : la région ; boss : celui qu'on prépare (ou null) ; fermer(boss ou null) : retour à la carte
// [v55] options : imposee (la leçon du boss, à réexpliquer) et retour (texte du bouton de fin)
export function ouvrirLecon(voile, bulle, r, boss, fermer, { imposee = null, retour = "La carte ▶" } = {}) {
  // le niveau du boss préparé, sans dépasser de plus de 2 le niveau de l'enfant ; sinon le sien
  const sien = niveauRegion(r), niveau = Math.min(10, boss ? Math.max(sien, Math.min(boss.niveau, sien + 2)) : sien);
  let lecon, questions, i, justes, avant = [];
  const entete = droite => `<div class="tete-evt"><span class="emo-evt">${imposee ? boss.emoji : "👴"}</span><div><h2>${imposee ? esc(boss.nom) : "Le sensei"}</h2><div class="petit-gris">${r.emoji} ${esc(salle(r.salle).nom)}</div></div>
    <div class="lecon-droite">${droite}</div></div>`;
  const quitter = () => { taire(); bulle.classList.remove("visible"); fermer(null); };

  function commencer(meme) {
    if (!meme) lecon = imposee || choisirLecon(r.specs, niveau);
    questions = questionsDeLecon(lecon, niveau); i = 0; justes = 0;
    voile.classList.add("visible");
    regle();
  }

  function regle() {
    const t = texteDeLecon(lecon, questions);
    voile.innerHTML = `<div class="carte boite-evt lecon">${entete(`<button class="hp" id="ecouter" aria-label="Écouter la leçon">🔊</button><button class="bouton clair petit" id="plus-tard">Plus tard</button>`)}
      <div class="lecon-titre">${esc(t.titre)}</div>
      <div class="lecon-regle lisible" id="regle">${t.lignes.map(l => `<p>${enonceHTML(l)}</p>`).join("")}</div>
      ${t.exemple ? `<div class="lecon-exemple lisible" id="exemple"><b>Exemple</b><p>${enonceHTML(t.exemple)}</p></div>` : ""}
      <button class="bouton vert" id="pret">J'ai compris ▶</button></div>`;
    $("#ecouter", voile).onclick = ev => direSuite([...t.lignes, t.exemple].filter(Boolean).map(x => ({ texte: oral(x) })), { bouton: ev.currentTarget });
    $("#plus-tard", voile).onclick = quitter;
    $("#pret", voile).onclick = () => { taire(); bulle.classList.remove("visible"); poser(); };
    brancherSyllabes($(".lecon", voile), bulle);
  }

  function poser() {
    const q = questions[i];
    let repondu = false;
    voile.innerHTML = `<div class="carte boite-evt lecon">${entete(`<div class="points-mission lecon-points">${questions.map((_, k) => `<i class="${k < i ? (avant[k] ? "ok" : "rate") : k === i ? "ici" : ""}"></i>`).join("")}</div>`)}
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

    function repondre(k, bouton) {
      if (repondu) return;
      repondu = true;
      const juste = k === q.reponse;
      $$("#choix-evt button", voile).forEach(b => { b.disabled = true; });
      bouton.classList.add(juste ? "juste" : "faux");
      if (juste) justes++;
      else { $(`#choix-evt [data-k="${q.reponse}"]`, voile).classList.add("juste"); noterRatee("lecon-" + r.cle, q.enonce, nomNotion(lecon.spec, q)); }
      avant[i] = juste;
      $("#retour-evt", voile).innerHTML = `<div class="message-jeu ${juste ? "ok" : "non"}">${juste ? "Juste !" : "Pas cette fois."}</div>
        ${juste ? "" : `<div class="explication-p lisible">${esc(q.explication || "")}</div>`}
        <button class="bouton" id="suite-evt">${i < questions.length - 1 ? "Suivant ▶" : "Terminer ▶"}</button>`;
      $("#suite-evt", voile).scrollIntoView({ block: "nearest" });
      let suite = false;
      $("#suite-evt", voile).onclick = () => { if (suite) return; suite = true; bulle.classList.remove("visible"); i++; if (i < questions.length) poser(); else fin(); };
    }
  }

  async function fin() {
    const reussie = justes >= ILE.justesLecon, total = questions.length;
    let vie = false, serie = null;
    if (reussie) {
      const e = etatIle(), pleine = (e.magies || []).length >= ILE.magiesMax;
      await enregistrer({ lecons: { ...e.lecons, [`${lecon.spec}:${lecon.notion.cle}`]: Date.now() } });
      vie = await rendreVie();
      serie = await serieReussie(r.salle);
      await noterSerie(JEU_DE_SPECIALITE[lecon.spec], justes / total);
      const gain = justes * ETOILES_PAR_REPONSE + (pleine ? ILE.etoilesSansMagie : 0) + bonusEquipes().lecon + (actif("etoiles") ? ILE.etoilesCiel : 0);
      const casse = await casserMalus(); // [v51]
      await terminer(gain, "ile");
      if (!voile.isConnected) return;
      const ouvert = serie.ouverts.find(b => b.id === (boss && boss.id)) || serie.ouverts.find(b => b.region === r.cle) || null;
      const annonces = `${casse ? `<div class="carte annonce"><span class="emo">${casse.emoji}</span><div><b>Malus cassé !</b><br><span class="petit-gris">${esc(casse.nom)}</span></div></div>` : ""}${vie ? `<div class="carte annonce"><span class="emo">❤️</span><div><b>+1 vie !</b></div></div>` : ""}${annoncesSerie(serie)}`;
      voile.innerHTML = `<div class="carte boite-evt lecon">${entete(`<span class="points-coin">⭐ +${gain}</span>`)}
        <h2>Leçon réussie : ${justes} sur ${total} !</h2><div class="annonces">${annonces}</div>
        ${pleine ? `<p class="lisible petit">Tu as déjà ${ILE.magiesMax} magies : tu gagnes des étoiles.</p>` : `<h3>Choisis ta magie pour un combat</h3>
        <div class="choix-magies">${MAGIES.map(m => `<button class="carte une-magie" data-magie="${m.cle}"><span class="emo-evt">${m.emoji}</span><b>${esc(m.nom)}</b><span>${esc(m.effet)}</span></button>`).join("")}</div>`}
        <div class="suite-combat" id="apres" ${pleine ? "" : "hidden"}>${ouvert ? `<button class="bouton rouge" id="vers-boss">${ouvert.emoji} Voir le boss</button>` : ""}<button class="bouton vert" id="fermer">${retour}</button></div></div>`;
      confettis(voile, 60);
      dire(casse ? PHRASES.malusCasse : PHRASES.leconReussie);
      let prise = false;
      $$("[data-magie]", voile).forEach(b => b.onclick = async () => {
        if (prise) return; prise = true;
        await enregistrer({ magies: [...(etatIle().magies || []), b.dataset.magie] });
        $$("[data-magie]", voile).forEach(x => { x.disabled = true; x.classList.toggle("prise", x === b); });
        $("#apres", voile).hidden = false;
        $("#apres", voile).scrollIntoView({ block: "nearest" });
      });
      if (ouvert) $("#vers-boss", voile).onclick = () => { taire(); fermer(ouvert); };
      $("#fermer", voile).onclick = quitter;
      return;
    }
    if (justes) await terminer(justes * ETOILES_PAR_REPONSE, "ile");
    if (!voile.isConnected) return;
    voile.innerHTML = `<div class="carte boite-evt lecon">${entete(justes ? `<span class="points-coin">⭐ +${justes * ETOILES_PAR_REPONSE}</span>` : "")}
      <h2>${justes} sur ${total}. ${justes >= 3 ? "Tu y es presque !" : "On recommence ensemble ?"}</h2><p class="lisible">Il faut ${ILE.justesLecon} bonnes réponses. Relis la règle et réessaie.</p>
      <button class="bouton vert" id="encore">📖 Relire et réessayer</button><button class="bouton clair" id="fermer">La carte</button></div>`;
    if (justes >= 3) dire(PHRASES.leconEncore);
    $("#encore", voile).onclick = () => { avant = []; commencer(true); };
    $("#fermer", voile).onclick = quitter;
  }

  commencer(false);
}
