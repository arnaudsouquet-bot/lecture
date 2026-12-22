// La salle d'entraînement (16 salles) et une salle (ses jeux). Ici la voix reste disponible.
import { SALLES, NIVEAU_MAX_DOMAINE } from "../config.js";
import { etat, estDebloque, niveauDe, jeu } from "../jeux.js";
import { objectif } from "../dojo.js";
import { salleCourante, choisirSalle, niveauSalle, estOuverte } from "../salles.js";
import { aller } from "../session.js";
import { dire, direSuite } from "../voix.js";
import { PHRASES } from "../phrases.js";
import { $, $$, esc } from "../outils.js";

// [v37] la salle d'entraînement est remplacée par les 8 domaines de l'accueil
export function entrainement() { aller("accueil"); }

// tuile d'un domaine (accueil) : emoji, nom, niveau et jauge, ou « Bientôt »
export function tuileDomaine(s) {
  const ouverte = estOuverte(s), n = niveauSalle(s);
  return `<button class="salle-tuile domaine ${ouverte ? "" : "bientot"}" data-salle="${s.cle}">
    <span class="emo">${s.emoji}</span>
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
      <div class="droite"><span class="points-coin">⭐ ${e.etoiles}</span><button class="bouton clair petit" id="retour">◀ Le Dojo</button></div>
    </div>
    <div class="activites salle-jeux">
      ${(s.liens || []).map(l => `<button class="activite" data-route="${l.route}">
        <span class="emo">${l.emoji}</span><span class="nom">${esc(l.nom)}</span><span class="desc">${esc(l.desc)}</span></button>`).join("")}
      ${s.jeux.map(jeu).filter(Boolean).map(tuileJeu).join("")}
      ${s.duel ? `<button class="activite" data-route="dojo">
        <span class="emo">⚔️</span><span class="nom">Le duel des tables</span>
        <span class="desc">Contre ${esc(objectif().adversaire[0])}</span><span class="badge">Ceintures</span></button>` : ""}
    </div>`;
  $("#dire-titre", ecran).onclick = ev => direSuite([{ texte: s.nom }, { texte: PHRASES.salleTitre }], { bouton: ev.currentTarget });
  $("#retour", ecran).onclick = () => aller("accueil");
  $$("[data-jeu]", ecran).forEach(b => b.onclick = () => {
    const j = jeu(b.dataset.jeu);
    if (estDebloque(j.id)) aller(j.id); else dire(PHRASES.jeuVerrouille);
  });
  $$("[data-route]", ecran).forEach(b => b.onclick = () => aller(b.dataset.route));
}
