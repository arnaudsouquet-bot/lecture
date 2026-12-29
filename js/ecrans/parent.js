// Espace parent : argent de poche, validation des articles, envies de l'enfant, prompt pour Claude, réglages, sauvegarde.
import { PLAFOND_EUROS, EUROS_PAR_POINT, POINTS_PREMIER_ESSAI, POINTS_DEUXIEME_ESSAI, BONUS_FIN_LECTURE_COURTE, THEMES, BADGES, NIVEAUX_CALCUL, JEUX, EUROS_PAR_NIVEAU } from "../config.js";
import { etat as etatJeux, niveauDe, niveauMin, changerNiveau, estDebloque, toutDebloquer } from "../jeux.js";
import { lire, ecrire, erreurs, effacerErreurs } from "../store.js";
import { SALLES, ECHOPPE, REGLES_NIVEAU } from "../config.js";
import { niveauSalle } from "../salles.js";
import { etatIle, totalBattus, TOTAL_BOSS } from "../ile.js";
import { plusJours, jour as aujourdhui } from "../outils.js";
import { bilan, etatEcriture, changerMarche, relirePhrase } from "../ecriture.js";
import { MARCHES } from "../conjugue.js";
import { tousLesArticles, estValide, valider, verifier, nombreDeMots, dejaLu, texteBrut } from "../articles.js";
import { cagnotte, cagnotteSemaine, bonusSemaine, marquerPaye, motsAppris, lectureSemaine, gainsNiveauxSemaine } from "../progres.js";
import { aller, message, ouvrirAa, reglages, changerReglage, prenom, nommer } from "../session.js";
import { exporter, importerSauvegarde } from "../export.js";
import { promptClaude } from "../prompt.js";
import { voixFrancaises, nomVoix, nomVoixEnregistree, dire } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { carteLicorne, brancherLicorne } from "../licorne/parent.js";
import { estEnregistre, mettreHorsLigne } from "../enregistrements.js";
import { $, $$, esc, euros, dateCourte, lundi } from "../outils.js";

// [v44] on revient là d'où on vient : « Qui joue ? » ou le dojo
const retour = ecran => ecran.dataset.avant === "qui" ? "qui" : "accueil";

export default function parent(ecran) {
  // barrière parentale : un calcul
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  ecran.innerHTML = `
    <div class="garde">
      <h1 style="font-size:34px">Espace parent</h1>
      <div style="font-size:26px">Combien font ${a} × ${b} ?</div>
      <input id="rep" inputmode="numeric" autocomplete="off" aria-label="Réponse">
      <div style="display:flex;gap:14px;justify-content:center">
        <button class="bouton clair petit" id="retour">◀ Retour</button>
        <button class="bouton petit" id="ok">Entrer</button>
      </div>
    </div>`;
  const rep = $("#rep", ecran);
  rep.focus();
  $("#retour", ecran).onclick = () => aller(retour(ecran));
  const tenter = () => {
    if (+rep.value.trim() === a * b) afficherParent(ecran);
    else { rep.value = ""; rep.style.animation = "secoue .5s"; setTimeout(() => (rep.style.animation = ""), 600); }
  };
  $("#ok", ecran).onclick = tenter;
  rep.onkeydown = e => { if (e.key === "Enter") tenter(); };
}

function afficherParent(ecran) {
  const semaine = lundi(), articles = tousLesArticles(), jeux = etatJeux();
  const envies = lire("envies", []), journal = lire("journal", []).slice(-12).reverse();
  const versements = lire("versements", []).slice(-4).reverse();
  const mots = motsAppris().sort((x, y) => (y.appris || "").localeCompare(x.appris || ""));
  const theme = cle => (THEMES.find(t => t.cle === cle) || { nom: cle }).nom;
  const etatMot = m => !m.prochaine ? ["su", "ok"] : m.boite > 1 ? [`révision (boîte ${m.boite})`, "ok"] : ["nouveau", "att"];

  ecran.classList.add("parent");
  ecran.innerHTML = `
    <div class="entete">
      <h1>⚙️ Espace parent</h1>
      <div class="droite"><button class="bouton clair petit" id="retour">◀ Retour</button></div>
    </div>
    <div class="parent-grille">

      <div class="carte">
        <h2>🐷 Argent de poche</h2>
        <div class="ligne"><span>Gagné cette semaine</span><b>${euros(cagnotteSemaine(semaine))} / ${PLAFOND_EUROS} €</b></div>
        <div class="ligne petit-gris"><span>lecture · niveaux gagnés (avant plafond)</span><span>${euros(lectureSemaine(semaine))} · ${euros(gainsNiveauxSemaine(semaine))}</span></div>
        ${bonusSemaine(semaine) ? `<div class="ligne petit-gris"><span>dont cadeau (hors plafond)</span><span>${euros(bonusSemaine(semaine))}</span></div>` : ""}
        <div class="ligne"><span>Dans la cagnotte (pas encore versé, toutes semaines)</span><b>${euros(cagnotte())}</b></div>
        ${versements.map(v => `<div class="ligne petit-gris"><span>Versé le ${dateCourte(v.date)}</span><span>${euros(v.montant)}</span></div>`).join("")}
        <div class="actions"><button class="mini plein" id="payer" ${cagnotte() ? "" : "disabled"}>Marquer ${euros(cagnotte())} comme payé</button></div>
        <p class="petit-gris">Règle : ${POINTS_PREMIER_ESSAI} points par bonne réponse du 1er coup, ${POINTS_DEUXIEME_ESSAI} au 2ᵉ ; +${BONUS_FIN_LECTURE_COURTE} points pour une lecture courte finie ;
          1 point = ${euros(EUROS_PAR_POINT)} ; maximum ${PLAFOND_EUROS} € gagnés par semaine (ce qui n'est pas versé reste dans la cagnotte) ; seul le 1er article du jour rapporte. Modifiable dans <code>js/config.js</code>.</p>
      </div>

      <div class="carte">
        <h2>📚 Articles (${articles.filter(x => estValide(x.id)).length} validés sur ${articles.length})</h2>
        ${articles.some(x => !estValide(x.id)) ? `<div class="actions" style="margin:0 0 10px"><button class="mini plein" id="tout-valider">✔ Tout valider (${articles.filter(x => !estValide(x.id)).length})</button></div>` : ""}
        <div style="max-height:420px;overflow-y:auto">
        ${[...articles].sort((x, y) => estValide(x.id) - estValide(y.id) || theme(x.theme).localeCompare(theme(y.theme))).map(x => `
          <div class="ligne">
            <span>${x.emoji || "📄"} ${esc(x.titre)}<br><span class="petit-gris">${theme(x.theme)} · ${nombreDeMots(x)} mots · ${x.source}${estEnregistre(x.id) ? " · 🔊 voix enregistrée" : ""}${dejaLu(x.id) ? " · lu" : ""}</span></span>
            <span>${estValide(x.id) ? `<span class="statut ok">Validé</span>` : `<span class="statut att">À relire</span>`}
              <button class="mini" data-apercu="${esc(x.id)}">Aperçu</button></span>
          </div>`).join("") || `<p class="petit-gris">Aucun article.</p>`}
        </div>
        <p class="petit-gris">Les articles livrés avec l'app sont lisibles tout de suite ; ceux importés depuis Claude sont à valider. Relisez les faits quand vous pouvez (voir RELECTURE.md) : « Aperçu » permet de retirer un article.</p>
      </div>

      <div class="carte">
        <h2>💡 Envies${esc(prenom() ? " de " + prenom() : "")}</h2>
        ${envies.map((e, k) => ({ e, k })).reverse().map(({ e, k }) => `
          <div class="ligne" style="${e.faite ? "opacity:.5" : ""}">
            <span><b>${esc(e.sujet || e.idee)}</b> <span class="petit-gris">${dateCourte(e.date)}</span><br>
              <span class="petit-gris">${[e.theme ? theme(e.theme) : "", ...(e.angles || []), e.sujet && e.idee ? "« " + esc(e.idee) + " »" : ""].filter(Boolean).join(" · ")}</span></span>
            <span><button class="mini plein" data-prompt="${k}">Prompt Claude</button> <button class="mini" data-faite="${k}">${e.faite ? "À refaire" : "Fait"}</button></span>
          </div>`).join("") || `<p class="petit-gris">Pas encore d'envie. L'enfant peut en envoyer avec « J'ai envie d'autre chose ».</p>`}
        <div class="actions"><button class="mini" data-prompt="libre">Prompt Claude sans envie</button></div>
        <p class="petit-gris">« Prompt Claude » copie une demande prête à coller dans claude.ai. Collez ensuite le JSON obtenu ci-dessous.</p>
      </div>

      <div class="carte">
        <h2>📥 Importer un article</h2>
        <textarea id="json" placeholder="Collez ici le JSON donné par Claude"></textarea>
        <div class="actions">
          <button class="mini plein" id="importer">Importer</button>
          <label class="mini">Choisir un fichier .json<input type="file" id="fichier-article" accept=".json,application/json" hidden></label>
        </div>
        <div class="erreurs" id="erreurs"></div>
        <p class="petit-gris">L'article arrive « À relire » : ouvrez son aperçu pour le valider.</p>
      </div>

      <div class="carte">
        <h2>📅 Journal</h2>
        ${journal.map(j => `<div class="ligne"><span>${dateCourte(j.date)} · ${esc(j.titre || j.article)}</span><span>${j.bonnes}/${j.total} · ${j.points} pts · ${j.minutes} min${j.paye ? "" : " · plaisir"}</span></div>`).join("")
          || `<p class="petit-gris">Aucune lecture pour l'instant.</p>`}
      </div>

      <div class="carte">
        <h2>📒 Carnet de mots (${mots.length})</h2>
        ${mots.slice(0, 15).map(m => { const [t, c] = etatMot(m); return `<div class="ligne"><span>${esc(m.mot)} <span class="petit-gris">${esc(m.definition)}</span></span><span class="statut ${c}">${t}</span></div>`; }).join("")
          || `<p class="petit-gris">Les mots appris apparaîtront ici.</p>`}
      </div>

      ${carteEcriture()}
      ${carteDojo()}

      ${carteLicorne()}

      <div class="carte">
        <h2>⭐ Mémoire et maths</h2>
        <div class="ligne"><span>Étoiles gagnées · dépensées à l'échoppe</span><b>${jeux.etoiles} · ${jeux.depensees || 0}</b></div>
        <div class="ligne"><span>Badges</span><span>${BADGES.map(b => `<span title="${esc(b.titre)} : ${esc(b.desc)}" style="${jeux.badges.includes(b.id) ? "" : "filter:grayscale(1);opacity:.3"}">${b.emoji}</span>`).join(" ")}</span></div>
        ${JEUX.map(j => `<div class="ligne"><span>${j.emoji} ${esc(j.titre)}${estDebloque(j.id) ? "" : ` <span class="statut att">🔒 ${j.etoiles} ⭐</span>`}</span>
          ${j.niveaux ? `<select data-niveau="${j.id}">${Array.from({ length: j.niveaux }, (_, k) => k + 1 < niveauMin(j.id) ? "" : `<option value="${k + 1}" ${k + 1 === niveauDe(j.id) ? "selected" : ""}>Niveau ${k + 1}${j.id === "calcul" ? " : " + esc(NIVEAUX_CALCUL[k].titre) : ""}</option>`).join("")}</select>` : `<span class="petit-gris">sans niveau</span>`}</div>`).join("")}
        <div class="ligne"><span>Test de placement${jeux.placement ? ` (fait le ${esc(jeux.placement.jour)})` : " (pas encore fait)"}</span><button class="bouton clair petit" id="refaire-placement">🎯 ${jeux.placement ? "Le refaire" : "Le faire"}</button></div>
        <div class="ligne"><span>Débloquer tous les jeux (sans attendre les étoiles)</span><input type="checkbox" id="tout-debloquer" ${jeux.toutDebloque ? "checked" : ""}></div>
        <div class="ligne petit-gris"><span>Séries de calcul · paires gagnées · mots révisés</span><span>${jeux.compteurs.seriesCalcul || 0} · ${jeux.compteurs.pairesGagnees || 0} · ${jeux.compteurs.motsRevises || 0}</span></div>
        <p class="petit-gris">Les étoiles gagnées débloquent les jeux ; celles à dépenser achètent vies et pouvoirs à l'échoppe (une dépense ne referme aucun jeu). Chaque niveau atteint pour la première fois rapporte ${euros(EUROS_PAR_NIVEAU)}, dans le plafond de la semaine. Le niveau de chaque jeu monte après une série réussie à ${Math.round(REGLES_NIVEAU.monte * 100)} % (60 % pour les jeux de paires) et redescend après deux séries sous 50 % ; vous pouvez le changer ici.</p>
      </div>

      <div class="carte">
        <h2>🔧 Enfant, voix et lecture</h2>
        <div class="ligne"><span>Prénom</span><input id="prenom" value="${esc(prenom())}" placeholder="pour « Bonjour … ! »" autocomplete="off" style="font:inherit;font-size:16px;padding:6px 10px;border-radius:8px;border:1px solid #b9b2a4;width:200px"></div>
        <div class="ligne"><span>Voix des articles</span><b>${esc(nomVoixEnregistree() || "aucun enregistrement")}</b></div>
        <div class="ligne"><span>Voix de secours</span><select id="voix"><option value="">Automatique (${esc(nomVoix() || "aucune voix française")})</option>
          ${voixFrancaises().map(v => `<option ${v.name === reglages().voix ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></div>
        <div class="ligne"><span>Vitesse <b id="vitesse-val">${reglages().vitesse}</b></span><input type="range" id="vitesse" min="0.6" max="1.1" step="0.05" value="${reglages().vitesse}"></div>
        <div class="actions"><button class="mini" id="tester">🔊 Tester la voix</button><button class="mini" id="aa">Réglages « Aa »</button></div>
        <p class="petit-gris">Les articles enregistrés (outils/voix.py) sont lus avec la voix naturelle. La voix de secours, celle de l'iPad, ne sert que pour ce qui n'est pas enregistré : article importé sur l'iPad, idée tapée par l'enfant.</p>
      </div>

      <div class="carte">
        <h2>💾 Sauvegarde</h2>
        <p class="petit-gris" style="margin-top:0">Les données restent sur cet iPad. Exportez-les régulièrement (iOS peut effacer les données d'un site peu utilisé).</p>
        <p class="petit-gris" id="version">${articles.length} articles chargés</p>
        <div class="actions">
          <button class="mini plein" id="exporter">Exporter les données</button>
          <label class="mini">Importer une sauvegarde<input type="file" id="fichier-sauvegarde" accept=".json,application/json" hidden></label>
        </div>
      </div>
    </div>

    <div class="voile" id="voile-apercu"><div class="carte aa apercu" id="apercu" style="width:900px"></div></div>`;

  const recharger = () => afficherParent(ecran);
  $$("[data-marche]", ecran).forEach(b => b.onclick = async () => { const [t, d] = b.dataset.marche.split(":"); await changerMarche(t, (etatEcriture().marches[t] || 1) + +d); recharger(); });
  $$("[data-relue]", ecran).forEach(b => b.onclick = async () => { await relirePhrase(+b.dataset.relue); recharger(); });
  $("#effacer-erreurs", ecran).onclick = () => { effacerErreurs(); message("Journal effacé ✔"); recharger(); };
  // version installée sur cet iPad (nom du cache du service worker), pour vérifier qu'une mise à jour est arrivée
  if (self.caches) caches.keys().then(cles => { const v = cles.find(c => /^lecture-v\d+$/.test(c)); if (v) $("#version", ecran).textContent += ` · version ${v.replace("lecture-", "")}`; });
  $("#retour", ecran).onclick = () => aller(retour(ecran));
  brancherLicorne(ecran, recharger);
  $("#payer", ecran).onclick = async () => { await marquerPaye(semaine); message("Versement noté ✔"); recharger(); };
  const toutValider = $("#tout-valider", ecran);
  if (toutValider) toutValider.onclick = async () => {
    const aValider = articles.filter(x => !estValide(x.id));
    if (!confirm(`Valider les ${aValider.length} articles ? L'enfant pourra tous les lire. Vous pourrez en retirer un depuis son aperçu.`)) return;
    for (const x of aValider) await valider(x.id, true);
    mettreHorsLigne(aValider.map(x => x.id)); // leurs enregistrements se téléchargent pour le hors ligne
    message(`${aValider.length} articles validés ✔`);
    recharger();
  };

  // articles : aperçu et validation
  $$("[data-apercu]", ecran).forEach(btn => btn.onclick = () => apercu(ecran, articles.find(x => x.id === btn.dataset.apercu), recharger));

  // envies : prompt pour Claude
  $$("[data-prompt]", ecran).forEach(btn => btn.onclick = () => copier(promptClaude(btn.dataset.prompt === "libre" ? null : envies[+btn.dataset.prompt])));
  $$("[data-faite]", ecran).forEach(btn => btn.onclick = async () => {
    const liste = [...envies], k = +btn.dataset.faite;
    liste[k] = { ...liste[k], faite: !liste[k].faite };
    await ecrire("envies", liste); recharger();
  });

  // import d'un article
  const importer = async texte => {
    const err = $("#erreurs", ecran);
    let a;
    try { a = JSON.parse(texte.trim().replace(/^```(json)?|```$/g, "")); }
    catch (e) { err.textContent = "Ce n'est pas du JSON valide : " + e.message; return; }
    const pb = verifier(a);
    if (pb.length) { err.innerHTML = "À corriger :<br>" + pb.map(esc).join("<br>"); return; }
    const autres = lire("importes", []).filter(x => x.id !== a.id);
    await ecrire("importes", [...autres, { ...a, importe_le: new Date().toISOString() }]);
    await valider(a.id, false);
    message("Article importé : à relire puis valider");
    recharger();
  };
  $("#importer", ecran).onclick = () => importer($("#json", ecran).value);
  $("#fichier-article", ecran).onchange = async e => { const f = e.target.files[0]; if (f) importer(await f.text()); };

  $$("[data-niveau]", ecran).forEach(s => s.onchange = async () => { await changerNiveau(s.dataset.niveau, +s.value); message("Niveau changé ✔"); });
  $("#refaire-placement", ecran).onclick = () => aller("placement");
  $("#tout-debloquer", ecran).onchange = async e => { await toutDebloquer(e.target.checked); message(e.target.checked ? "Tous les jeux sont ouverts ✔" : "Les jeux se débloquent avec les étoiles ✔"); recharger(); };

  // prénom (gardé seulement sur l'iPad) et voix
  $("#prenom", ecran).onchange = e => { changerReglage("prenom", e.target.value.trim()); message("Prénom enregistré ✔"); };
  $("#voix", ecran).onchange = e => changerReglage("voix", e.target.value);
  $("#vitesse", ecran).oninput = e => { changerReglage("vitesse", +e.target.value); $("#vitesse-val", ecran).textContent = e.target.value; };
  $("#tester", ecran).onclick = e => dire(PHRASES.test, { bouton: e.currentTarget });
  $("#aa", ecran).onclick = ouvrirAa;

  // sauvegarde
  $("#exporter", ecran).onclick = exporter;
  $("#fichier-sauvegarde", ecran).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { if (await importerSauvegarde(await f.text())) location.reload(); }
    catch (x) { alert("Sauvegarde illisible : " + x.message); }
  };
}

function apercu(ecran, a, recharger) {
  const voile = $("#voile-apercu", ecran), valide = estValide(a.id), importe = a.source === "importé";
  $("#apercu", ecran).innerHTML = `
    <div class="entete" style="margin-bottom:8px"><h1 style="font-size:26px">${a.emoji || ""} ${esc(a.titre)}</h1>
      <div class="droite"><button class="mini" id="fermer">Fermer</button></div></div>
    <p class="petit-gris">${nombreDeMots(a)} mots · ${a.pages.length} pages · ${a.auteur ? "rédigé par : " + esc(a.auteur) : ""}</p>
    <h3>Les 3 mots</h3>
    ${a.mots.map(m => `<div><b>${esc(m.mot)}</b> (${m.syllabes.map(esc).join("-")}) : ${esc(m.definition)}</div>`).join("")}
    ${a.pages.map((p, i) => `<h3>${i + 1}. ${esc(p.titre || "")} ${p.emoji || ""}</h3><div>${esc(texteBrut(p.texte))}</div>`).join("")}
    <h3>Questions</h3>
    ${a.questions.map(q => `<div class="q">${q.type === "calcul" ? "🔢" : "🧠"} ${esc(q.question)}<br>${q.choix.map((c, k) => `<span class="${k === q.reponse ? "bon" : ""}">${esc(c)}</span>`).join(" · ")}</div>`).join("")}
    <div class="actions" style="position:sticky;bottom:0;background:var(--carte);padding:12px 0">
      <button class="mini plein" id="basculer">${valide ? "Retirer la validation" : "✔ Valider : l'enfant peut le lire"}</button>
      ${importe ? `<button class="mini danger" id="supprimer">Supprimer</button>` : ""}
    </div>`;
  voile.classList.add("visible");
  $("#fermer", ecran).onclick = () => voile.classList.remove("visible");
  $("#basculer", ecran).onclick = async () => {
    await valider(a.id, !valide);
    if (!valide) mettreHorsLigne([a.id]); // son enregistrement est gardé sur l'iPad
    message(valide ? "Validation retirée" : "Article validé ✔"); recharger();
  };
  if (importe) $("#supprimer", ecran).onclick = async () => {
    if (!confirm(`Supprimer « ${a.titre} » de cet iPad ?`)) return;
    await ecrire("importes", lire("importes", []).filter(x => x.id !== a.id));
    await valider(a.id, false); recharger();
  };
}

async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); message("Prompt copié : collez-le dans claude.ai"); }
  catch {
    // presse-papiers refusé : on affiche le texte à copier à la main
    const t = document.createElement("textarea");
    t.value = texte; t.style.cssText = "position:fixed;inset:10%;z-index:30;width:80%;height:70%";
    t.onblur = () => t.remove();
    document.body.append(t); t.focus(); t.select();
    message("Sélectionnez tout et copiez");
  }
}

// [v55] l'écriture : réussite par temps sur 30 jours, marche de chaque temps, erreurs, phrases à relire
function carteEcriture() {
  const b = bilan(30), { phrases } = etatEcriture(), aLire = phrases.map((p, i) => ({ ...p, i })).filter(p => !p.lu).reverse();
  const erreurs = b.types.fin + b.types.debut + b.types.autre;
  return `<div class="carte">
    <h2>✍️ L'écriture</h2>
    ${b.epreuve < b.surEpreuve ? `<p class="petit-gris" style="margin-top:0">Première épreuve : ${b.epreuve} mots sur ${b.surEpreuve}. Elle est cachée dans ses combats et donnera son point de départ.</p>` : `<p class="petit-gris" style="margin-top:0">Mots écrits au clavier ces 30 derniers jours : ${b.total}. Seul le premier essai compte.</p>`}
    ${b.temps.map(t => { const p = t.n ? Math.round(t.justes / t.n * 100) : null; return `<div class="ligne-ecriture"><span>${esc(Maj(t.nom))}</span><div class="barre-ecriture"><i class="${p !== null && p < 50 ? "bas" : ""}" style="width:${p || 0}%"></i></div><b>${p === null ? "—" : `${p} %`}</b><span class="petit-gris">${t.n} mot${t.n > 1 ? "s" : ""}</span>
      <span class="marche-ecriture"><button class="mini" data-marche="${t.cle}:-1" aria-label="Marche plus facile" ${t.marche <= 1 ? "disabled" : ""}>−</button> ${t.marche}. ${MARCHES[t.marche - 1]} <button class="mini" data-marche="${t.cle}:1" aria-label="Marche plus dure" ${t.marche >= 4 ? "disabled" : ""}>+</button></span></div>`; }).join("")}
    ${erreurs ? `<h3>Où sont les erreurs ?</h3><div class="ligne"><span>La fin du verbe</span><b>${b.types.fin}</b></div><div class="ligne"><span>Le début du verbe</span><b>${b.types.debut}</b></div><div class="ligne"><span>Autre</span><b>${b.types.autre}</b></div><div class="ligne petit-gris"><span>Accents oubliés (acceptés)</span><span>${b.types.accent}</span></div>
    <h3>À travailler</h3>${b.aRevoir.map(x => `<div class="ligne"><span>« ${x.qui} » ${esc(x.tps.au)}</span><b>${x.n}×</b></div>`).join("")}
    <h3>Ses derniers mots ratés</h3>${b.dernieres.map(d => `<div class="ligne"><span>Il a écrit « ${esc(d.ecrit)} »</span><span>→ <b>${esc(d.mot)}</b> <span class="petit-gris">(${esc(d.inf)})</span></span></div>`).join("")}` : ""}
    <h3>Ses propres phrases${aLire.length ? ` (${aLire.length} à relire)` : ""}</h3>
    ${aLire.slice(0, 10).map(p => `<div class="ligne"><span>« ${esc(p.texte)} » <span class="petit-gris">${dateCourte(p.jour)}</span></span><button class="mini" data-relue="${p.i}">Relue ✓</button></div>`).join("") || `<p class="petit-gris">Rien à relire. Il peut en écrire une par jour, au village de ses amis.</p>`}
  </div>`;
}
const Maj = t => t[0].toUpperCase() + t.slice(1);

// [v42] le Dojo et l'île : niveau et réussite par domaine sur 7 jours, questions les plus ratées, île, journal des erreurs
function carteDojo() {
  const depuis = plusJours(aujourdhui(), -6), jeux = etatJeux(), hist = (jeux.historique || []).filter(h => h.jour >= depuis);
  const lignes = SALLES.map(s => {
    const series = hist.filter(h => s.jeux.includes(h.id)), taux = series.length ? Math.round(series.reduce((t, h) => t + h.r, 0) / series.length * 100) : null;
    return `<div class="ligne"><span>${s.emoji} ${esc(s.nom)}</span><span>${niveauSalle(s) ? `niveau ${niveauSalle(s)}` : "—"} · ${taux === null ? `<span class="petit-gris">pas de série cette semaine</span>` : `<b>${taux} %</b> <span class="petit-gris">(${series.length} série${series.length > 1 ? "s" : ""})</span>`}</span></div>`;
  }).join("");
  const comptes = {};
  for (const r of lire("rates", []).filter(r => r.jour >= depuis)) comptes[r.enonce] = (comptes[r.enonce] || 0) + 1;
  const ratees = Object.entries(comptes).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const ech = lire("echoppe", {}), errs = erreurs().slice(-10).reverse();
  return `<div class="carte">
    <h2>🥷 Le Dojo et la carte</h2>
    <p class="petit-gris" style="margin-top:0">Réussite moyenne des séries des 7 derniers jours. Le niveau de chaque jeu se règle plus bas.</p>
    ${lignes}
    <h3>Questions les plus ratées (7 jours)</h3>
    ${ratees.map(([e, n]) => `<div class="ligne"><span>${esc(e)}</span><b>${n}×</b></div>`).join("") || `<p class="petit-gris">Aucune question ratée cette semaine.</p>`}
    <h3>La grande carte</h3>
    <div class="ligne"><span>Boss battus</span><b>${totalBattus(etatIle())} / ${TOTAL_BOSS}</b></div>
    <div class="ligne"><span>Accessoires</span><span>${(ech.accessoires || []).map(c => ECHOPPE.accessoires.find(a => a.cle === c)?.emoji || "").join(" ") || "aucun"}</span></div>
    <h3>Journal des erreurs de l'app</h3>
    ${errs.map(x => `<div class="ligne"><span class="petit-gris">${esc(x.quand.slice(0, 16).replace("T", " "))} · ${esc(x.ecran || "")}</span><span>${esc(x.texte)}</span></div>`).join("") || `<p class="petit-gris">Aucune erreur notée.</p>`}
    <div class="actions"><button class="mini" id="effacer-erreurs">Effacer le journal</button></div>
  </div>`;
}
