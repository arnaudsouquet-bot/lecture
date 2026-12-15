// 3 · Lecture : l'article page par page, avec les aides dyslexie.
import { article, pageHTML } from "../articles.js";
import { echiquierHTML } from "../echiquier.js";
import { session, majSession, aller, ouvrirAa, reglages, quandReglagesChangent } from "../session.js";
import { decorer, decouperMots } from "../dyslexie.js";
import { dire, direSuite, taire } from "../voix.js";
import { $, esc, etapes, syllabesHTML } from "../outils.js";
import { PAUSE_TOUTES_LES, PAGES_FORMAT_COURT } from "../config.js";
import { PHRASES } from "../phrases.js";

export default function lecture(ecran) {
  const s = session(), a = article(s.article);
  if (!a) { aller("accueil"); return; }
  const verbesEnt = new Set(a.verbes_ent || []);
  let page = Math.min(s.page || 0, a.pages.length - 1), mots = [], nbPhrases = 0, phrase = 0;

  ecran.innerHTML = `
    <div class="entete">
      <h1>${esc(a.titre)} <span class="anim-flotte" style="display:inline-block">${a.emoji || ""}</span></h1>
      <div class="droite">
        <div class="points-etapes" id="etapes"></div>
        <span class="puce" id="num"></span>
        <button class="hp" id="aa" style="font-weight:bold;font-size:26px" aria-label="Mes réglages de lecture">Aa</button>
        <button class="bouton clair petit" data-accueil>🏠 Accueil</button>
      </div>
    </div>
    <div class="lecture">
      <div class="illu"><span id="illu"></span></div>
      <div class="texte-page lisible" id="texte"></div>
    </div>
    <div class="bas">
      <button class="hp large" id="lis-moi">🔊 Lis-moi</button>
      <button class="bouton clair petit" id="phrase-suiv">Phrase suivante ▼</button>
      <button class="bouton clair petit" id="prec" aria-label="Page précédente">◀</button>
      <button class="bouton fin" id="suiv"></button>
    </div>
    <div class="voile" id="voile-pause">
      <div class="carte" style="width:640px;max-width:100%;text-align:center;display:flex;flex-direction:column;gap:22px;align-items:center">
        <span style="font-size:64px">🔖</span>
        <div class="lisible" style="font-size:30px;line-height:1.5">${esc(PHRASES.pauseLecture)}</div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center">
          <button class="bouton clair" id="pause-oui">⏸ ${esc(PHRASES.jeFaisPause)}</button>
          <button class="bouton vert" id="pause-non">${esc(PHRASES.jeContinue)} ▶</button>
        </div>
      </div>
    </div>`;

  const texte = $("#texte", ecran), bulle = $("#bulle");

  function majPhrase() {
    const regle = reglages().regle;
    mots.forEach(m => m.el.classList.toggle("ph-on", +m.el.dataset.ph === phrase || m.el.dataset.ph === "-1"));
    const b = $("#phrase-suiv", ecran);
    b.style.display = regle ? "" : "none";
    b.disabled = phrase >= nbPhrases - 1;
  }

  function afficherPage() {
    taire();
    bulle.classList.remove("visible");
    const p = a.pages[page], n = a.pages.length;
    const plateau = echiquierHTML(p.echiquier);
    $(".lecture", ecran).classList.toggle("avec-echiquier", !!plateau);
    if (plateau) { $("#illu", ecran).innerHTML = plateau; $("#illu", ecran).className = ""; }
    else {
      $("#illu", ecran).textContent = p.emoji || "📖";
      $("#illu", ecran).className = p.anim && p.anim !== "aucune" ? "anim-" + p.anim : "";
    }
    texte.innerHTML = `${p.titre ? `<h2 class="titre-page">${esc(p.titre)}</h2>\n` : ""}<div>${pageHTML(p.texte)}</div>`;
    ({ mots, nbPhrases } = decouperMots(texte));
    decorer(texte, verbesEnt);
    phrase = 0; majPhrase();
    texte.scrollTop = 0;
    $("#num", ecran).textContent = `Page ${page + 1} / ${n}`;
    $("#etapes", ecran).innerHTML = etapes(n, page);
    $("#prec", ecran).style.visibility = page ? "visible" : "hidden";
    $("#suiv", ecran).textContent = page < n - 1 ? "Page suivante ▶" : "Apprendre mes 3 mots ▶";
    majSession({ page });
  }

  $("#aa", ecran).onclick = ouvrirAa;
  quandReglagesChangent(() => { if (ecran.isConnected) majPhrase(); });
  $("#prec", ecran).onclick = () => { if (page) { page--; afficherPage(); } };
  // fiche longue (ancien format) : une pause est proposée toutes les 3 pages, la page en cours est gardée
  const voilePause = $("#voile-pause", ecran);
  $("#pause-non", ecran).onclick = () => { taire(); voilePause.classList.remove("visible"); };
  $("#pause-oui", ecran).onclick = async () => { taire(); await majSession({ page }); aller("accueil"); };
  $("#suiv", ecran).onclick = async () => {
    if (page < a.pages.length - 1) {
      page++; afficherPage();
      if (a.pages.length > PAGES_FORMAT_COURT && page % PAUSE_TOUTES_LES === 0) {
        voilePause.classList.add("visible");
        dire(PHRASES.pauseLecture);
      }
    }
    else { await majSession({ etape: "mots", motIndex: 0 }); aller("mots"); }
  };
  $("#phrase-suiv", ecran).onclick = () => { if (phrase < nbPhrases - 1) { phrase++; majPhrase(); } };
  // la page (ou la phrase en cours, avec la règle) est dite titre puis phrase par phrase :
  // chaque phrase a son enregistrement, retrouvé d'après son texte
  function morceauxALire(seule) {
    const plein = texte.textContent, groupes = new Map();
    mots.forEach(m => {
      const ph = +m.el.dataset.ph;
      if (seule !== null && ph !== seule) return;
      if (!groupes.has(ph)) groupes.set(ph, []);
      groupes.get(ph).push(m);
    });
    return [...groupes.values()].map(liste => {
      const debut = liste[0].debut, dernier = liste[liste.length - 1];
      return { texte: plein.slice(debut, dernier.debut + dernier.el.textContent.length), mots: liste.map(m => ({ el: m.el, debut: m.debut - debut })) };
    });
  }
  $("#lis-moi", ecran).onclick = e => direSuite(morceauxALire(reglages().regle ? phrase : null), { bouton: e.currentTarget });

  texte.addEventListener("click", e => {
    const cible = e.target.closest(".motdujour, .nb"), w = e.target.closest(".w");
    if (w && w.dataset.ph !== "-1" && +w.dataset.ph !== phrase) { phrase = +w.dataset.ph; majPhrase(); }
    if (!cible) {
      bulle.classList.remove("visible");
      // un mot touché est lu à voix haute
      const mot = w ? w.textContent.replace(/[^\p{L}'’-]/gu, "") : "";
      if (mot) { dire(mot); w.classList.add("touche"); setTimeout(() => w.classList.remove("touche"), 900); }
      return;
    }
    if (cible.classList.contains("nb")) {
      bulle.innerHTML = `<div class="grand">${esc(cible.textContent)}</div><div>${esc(cible.dataset.lettres)}</div>`;
      dire(cible.dataset.lettres);
    } else {
      const m = a.mots.find(x => x.mot === cible.dataset.mot);
      if (!m) return;
      bulle.innerHTML = `<div class="grand" style="color:var(--vert)">${syllabesHTML(m.syllabes)}</div><div>${esc(m.definition)}</div>`;
      dire(`${m.mot}. ${m.definition}`);
    }
    const r = cible.getBoundingClientRect();
    bulle.style.left = Math.max(10, Math.min(r.left, innerWidth - 480)) + "px";
    bulle.style.top = (r.bottom + 12 + 200 > innerHeight ? r.top - 140 : r.bottom + 12) + "px";
    bulle.classList.add("visible");
  });

  afficherPage();
  return () => bulle.classList.remove("visible");
}
