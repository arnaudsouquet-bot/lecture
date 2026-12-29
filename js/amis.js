// [v55, PLAN-MONDE.md] Les boss battus deviennent des amis [Arnaud 2026-12-29] : tous, aussi ceux d'avant la mise à jour.
// Une équipe de 2. Un ami appelé en combat se repose jusqu'au lendemain. Il ne donne jamais la réponse.
// Rien de nouveau n'est gardé pour la liste : elle vient des boss battus. Clé « ile », champs « equipe » et « repos ».
import { ILE, POUVOIRS_AMIS } from "./config.js";
import { CASES_BOSS } from "./iles.js";
import { etatIle, enregistrer, rangBattu, region } from "./ile.js";
import { jour } from "./outils.js";

export const idAmi = (id, rang) => `${id}:${rang}`;
export function amis(e = etatIle()) {
  return CASES_BOSS.flatMap(m => m.suite.slice(0, Math.min(ILE.rangs, rangBattu(e, m.id))).map((b, i) => {
    const salle = region(m.region).salle;
    return { id: idAmi(m.id, i + 1), nom: b.nom, emoji: b.emoji, salle, pouvoir: POUVOIRS_AMIS[salle] };
  }));
}
export const seRepose = (id, e = etatIle()) => (e.repos || {})[id] === jour();
// l'équipe choisie ; tant qu'il n'a rien choisi, les deux derniers amis de la liste
export function equipe(e = etatIle()) {
  const tous = amis(e);
  return e.equipe ? e.equipe.map(id => tous.find(a => a.id === id)).filter(Boolean) : tous.slice(-ILE.amisMax);
}
export const equipePrete = () => { const e = etatIle(); return equipe(e).filter(a => !seRepose(a.id, e)); };
// ajoute ou retire un ami ; s'il y en a déjà 2, le plus ancien laisse sa place
export function choisirAmi(id) {
  const ids = equipe().map(a => a.id);
  return enregistrer({ equipe: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id].slice(-ILE.amisMax) });
}
export const reposer = liste => { const e = etatIle(), hier = Object.fromEntries(Object.entries(e.repos || {}).filter(([, j]) => j === jour())); return enregistrer({ repos: { ...hier, ...Object.fromEntries(liste.map(a => [a.id, jour()])) } }); };
// le pouvoir d'un ami de l'équipe aide aussi sur la carte (même s'il se repose)
export const aide = cle => equipe().some(a => a.pouvoir.cle === cle);
