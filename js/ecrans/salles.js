// La salle d'entraînement (16 salles) et une salle (ses jeux). Ici la voix reste disponible.
import { SALLES, NIVEAU_MAX_DOMAINE, ASSISTANT_IA, ETOILES_PAR_NIVEAU, REGLES_NIVEAU } from "../config.js";
import { etat, estDebloque, niveauDe, jeu } from "../jeux.js";
import { salleCourante, choisirSalle, niveauSalle, estOuverte, salle as domaine } from "../salles.js";
import { aller } from "../session.js";
import { dire, direSuite } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc } from "../outils.js";

// [v37] la salle d'entraînement est remplacée par les 8 domaines de l'accueil
export function entrainement() { aller("accueil"); }

// tuile d'un domaine (accueil) : emoji, nom, niveau et jauge, ou « Bientôt »
// [v46] fait : une série réussie aujourd'hui dans ce domaine (mission du jour)
export function tuileDomaine(s, fait = false) {
  const ouverte = estOuverte(s), n = niveauSalle(s);
  return `<button class="salle-tuile domaine ${ouverte ? "" : "bientot"}" data-salle="${s.cle}">
    ${fait ? `<span class="fait-jour">✓</span>` : ""}<span class="emo">${s.emoji}</span>
    <span class="nom">${esc(s.nom)}</span>
    <span class="desc">${esc(s.desc)}</span>
    ${!ouverte ? `<span class="etiquette">Bientôt</span>`
      : n ? `<span class="niveau-salle">Niveau ${n}<span class="jauge"><span style="width:${Math.min(100, n / NIVEAU_MAX_DOMAINE * 100)}%"></span></span></span>` : ""}
  </button>`;
}
export function brancherDomaines(ecran) {
  $$("[data-salle]", ecran).forEach(b => b.onclick = () => {
    const s = SALLES.find(x => x.cle === b.dataset.salle);
    if (!estOuverte(s)) { direSuite([{ texte: s.nom }, { texte: PHRASES.bientot }]); return; }
    choisirSalle(s.cle);
    aller("salle");
  });
}

// [v42] le chemin des niveaux du domaine (3 à 10) : réussis, actuel, suivants, avec leurs étoiles
function echelle(s) {
  const n = niveauSalle(s);
  if (!n) return "";
  const cases = Array.from({ length: NIVEAU_MAX_DOMAINE - 2 }, (_, k) => k + 3).map(v =>
    `<span class="marche ${v < n ? "fait" : v === n ? "ici" : ""}"><b>${v}</b><small>${v < n ? "✓" : v === n ? "ici" : "·"}</small></span>`).join("");
  const pct = x => `${Math.round(x * 100)} %`, autres = [...new Set(s.jeux.map(jeu).map(j => j && j.regles && j.regles.monte).filter(x => x && x !== REGLES_NIVEAU.monte))];
  const regle = `${pct(REGLES_NIVEAU.monte)} ou plus${autres.length ? `, ${autres.map(pct).join(", ")} pour les jeux de paires` : ""}`;
  return `<div class="carte echelle"><div class="marches">${cases}</div>
    <div class="petit-gris">Une série réussie (${regle}) fait monter le jeu d'un niveau et rend une vie. Chaque nouveau niveau d'un jeu rapporte ⭐ ${ETOILES_PAR_NIVEAU}. Le niveau du domaine est la moyenne de ses jeux.</div></div>`;
}

// [v38] l'assistant IA, verrouillé : ce qu'il faudra pour l'ouvrir (il arrivera plus tard)
function carteAssistant() {
  const lec = niveauSalle(domaine("lecture")), ecr = niveauSalle(domaine("ecriture"));
  const ligne = (nom, n, cible) => `<div class="cond ${n >= cible ? "ok" : ""}"><span>${nom} niveau ${cible}</span><b>${Math.min(n, cible)} / ${cible}</b></div>`;
  return `<div class="activite ferme assistant-ia">
    <span class="emo">🔒</span><span class="nom">Mon assistant IA · bientôt</span>
    <span class="desc">Pour poser tes questions et écrire des histoires avec une IA, sans qu'elle écrive à ta place.</span>
    ${ligne("Lecture", lec, ASSISTANT_IA.lecture)}${ligne("Écriture", ecr, ASSISTANT_IA.ecriture)}
    <div class="cond"><span>Accord des parents</span><b>à venir</b></div></div>`;
}

export function salle(ecran) {
  const s = salleCourante();
  if (!s) { aller("entrainement"); return; }
  const e = etat();
  const tuileJeu = j => {
    const ouvert = estDebloque(j.id, e.etoiles), n = niveauDe(j.id);
    return `<button class="activite ${ouvert ? "" : "ferme"}" data-jeu="${j.id}">
      <span class="emo">${ouvert ? j.emoji : "🔒"}</span><span class="nom">${esc(j.titre)}</span>
      <span class="desc">${ouvert ? esc(j.desc) : `Encore ${j.etoiles - e.etoiles} ⭐ pour l'ouvrir`}</span>
      ${ouvert && n ? `<span class="badge">Niveau ${n} sur ${j.niveaux}</span>` : ""}</button>`;
  };
  ecran.innerHTML = `
    <div class="entete">
      <button class="hp" id="dire-titre" aria-label="Écouter">🔊</button>
      <h1>${s.emoji} ${esc(s.nom)}</h1>
      <div class="droite">${niveauSalle(s) ? `<span class="niveau">Niveau ${niveauSalle(s)}</span>` : ""}<span class="points-coin">⭐ ${e.etoiles}</span><button class="bouton clair petit" id="retour">◀ Le Dojo</button></div>
    </div>
    ${echelle(s)}
    <div class="activites salle-jeux">
      ${(s.liens || []).map(l => `<button class="activite" data-route="${l.route}">
        <span class="emo">${l.emoji}</span><span class="nom">${esc(l.nom)}</span><span class="desc">${esc(l.desc)}</span></button>`).join("")}
      ${s.jeux.map(jeu).filter(Boolean).map(tuileJeu).join("")}
      ${s.assistant ? carteAssistant() : ""}
      ${s.duel ? `<button class="activite" data-route="dojo">
        <span class="emo">⚔️</span><span class="nom">Le duel des tables</span>
        <span class="desc">Tables de 2 à 9, 3 niveaux</span><span class="badge">Ceintures</span></button>` : ""}
    </div>`;
  $("#dire-titre", ecran).onclick = ev => direSuite([{ texte: s.nom }, { texte: PHRASES.salleTitre }], { bouton: ev.currentTarget });
  $("#retour", ecran).onclick = () => aller("accueil");
  $$("[data-jeu]", ecran).forEach(b => b.onclick = () => {
    const j = jeu(b.dataset.jeu);
    if (estDebloque(j.id)) aller(j.id); else dire(PHRASES.jeuVerrouille);
  });
  $$("[data-route]", ecran).forEach(b => b.onclick = () => aller(b.dataset.route));
}
