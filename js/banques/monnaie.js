// Salle « La monnaie » : compter des pièces et des billets, additionner des prix, rendre la monnaie,
// euros et centimes. Les montants sont calculés en centimes (pas d'erreur d'arrondi).
import { question, tirer, sorteDu } from "./commun.js";
import { hasard } from "../outils.js";

// 350 → « 3,50 € » ; 300 → « 3 € » ; 40 → « 40 c »
export const prix = c => (c < 100 && c % 100 ? `${c} c` : enEuros(c));
// [v36] au CE2 on écrit « 3 € 50 c » ; la virgule (« 3,50 € ») est une notion de CM1 : seulement au niveau 8 et plus
let virgule = true;
const enEuros = c => (!(c % 100) ? `${c / 100} €` : virgule ? `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €`
  : c < 100 ? `${c} c` : `${Math.floor(c / 100)} € ${c % 100} c`);

function argent(valeurs) {
  return `<div class="porte-monnaie">${valeurs.sort((a, b) => b - a).map(v => v >= 500
    ? `<span class="billet-m b${v}">${v / 100} €</span>` : `<span class="sou p${v}">${v >= 100 ? v / 100 + " €" : v + " c"}</span>`).join("")}</div>`;
}
const proches = (c, pas) => [c + pas, c - pas, c + 2 * pas, c - 2 * pas, c + 100, c - 100].filter(x => x > 0).map(enEuros);
const OBJETS = [["un cahier", "un stylo"], ["une glace", "un jus"], ["un livre", "une gomme"], ["un ballon", "une balle"], ["une pomme", "un croissant"]];

const PAR_NIVEAU = [["compte1"], ["compte1", "compte"], ["compte", "ensemble"], ["ensemble", "rendre1", "compte"], ["rendre", "rendre1", "compte"],
  ["combien", "rendre", "ensemble"], ["conversion", "rendre", "combien"], ["achats", "conversion", "rendre"], ["achats", "bonbons", "conversion", "rendre"],
  ["achats", "bonbons", "rendre", "conversion"]];

export default function monnaie(niveau) {
  virgule = niveau >= 8;
  const sorte = sorteDu(PAR_NIVEAU, niveau);
  if (sorte === "compte1" || sorte === "compte") {
    const possibles = sorte === "compte1" ? [100, 200, 500, 1000] : [10, 20, 50, 100, 200, 500];
    const valeurs = Array.from({ length: hasard(3, sorte === "compte1" ? 4 : 6) }, () => tirer(possibles));
    const total = valeurs.reduce((a, b) => a + b, 0);
    return question("Combien d'argent y a-t-il en tout ?", enEuros(total), proches(total, sorte === "compte1" ? 100 : 10),
      `On commence par les plus grandes : ${valeurs.sort((a, b) => b - a).map(prix).join(" + ")} = ${enEuros(total)}.`, { figure: argent(valeurs), cle: "tout" });
  }
  if (sorte === "ensemble") {
    const [a, b] = tirer(OBJETS), pa = hasard(2, 9) * 50, pb = hasard(1, 6) * 50, t = pa + pb;
    return question(`${a[0].toUpperCase() + a.slice(1)} à ${enEuros(pa)} et ${b} à ${enEuros(pb)} : combien en tout ?`, enEuros(t), [...proches(t, 50), enEuros(Math.abs(pa - pb))],
      `${enEuros(pa)} + ${enEuros(pb)} = ${enEuros(t)}.`, { cle: "tout" });
  }
  if (sorte === "rendre1" || sorte === "rendre") {
    const [a] = tirer(OBJETS), billet = tirer([500, 1000, 2000]), cout = sorte === "rendre1" ? hasard(1, billet / 100 - 1) * 100 : hasard(2, billet / 50 - 1) * 50;
    const r = billet - cout;
    return question(`Tu paies ${a} à ${enEuros(cout)} avec un billet de ${enEuros(billet)}. Combien te rend-on ?`, enEuros(r), [...proches(r, 50), enEuros(billet + cout)],
      `${enEuros(billet)} − ${enEuros(cout)} = ${enEuros(r)}.`, { cle: "rend-on" });
  }
  if (sorte === "combien") {
    const [piece, total] = tirer([[50, 100], [20, 100], [10, 100], [200, 1000], [50, 200], [20, 200], [100, 500]]), r = total / piece;
    return question(`Combien de pièces de ${prix(piece)} faut-il pour faire ${enEuros(total)} ?`, r, [r + 1, r - 1, r * 2, r + 5, Math.max(1, Math.floor(r / 2))],
      `${r} pièces de ${prix(piece)} : ${r} × ${prix(piece)} = ${enEuros(total)}.`, { cle: "pièces" });
  }
  if (sorte === "conversion") {
    const c = hasard(11, 99) * 10;
    if (Math.random() < 0.5) return question(`${enEuros(c)}, c'est combien de centimes ?`, `${c} centimes`, [`${c / 10} centimes`, `${c * 10} centimes`, `${c + 100} centimes`, `${c - 50} centimes`],
      `1 € = 100 centimes, donc ${enEuros(c)} = ${c} centimes.`, { cle: "centimes" });
    return question(`${c} centimes, c'est combien d'euros ?`, enEuros(c), [enEuros(c * 10), enEuros(c + 100), `${c / 10} €`, enEuros(c + 50)],
      `100 centimes = 1 €, donc ${c} centimes = ${enEuros(c)}.`, { cle: "euros" });
  }
  if (sorte === "bonbons") {
    const p = tirer([20, 50]), argentDispo = tirer([100, 200, 300, 400, 500]), r = argentDispo / p;
    return question(`Tu as ${enEuros(argentDispo)}. Combien de bonbons à ${prix(p)} peux-tu acheter ?`, r, [r + 1, r - 1, r * 2, argentDispo / 100, r + 5],
      `${r} × ${prix(p)} = ${enEuros(argentDispo)}.`, { cle: "bonbons" });
  }
  // achats : plusieurs objets au même prix, puis la monnaie
  const n = hasard(2, 4), p = niveau >= 9 ? hasard(3, 7) * 25 : hasard(1, 4) * 100, total = n * p, billet = total < 1000 ? 1000 : 2000, r = billet - total;
  const objet = tirer(["cahiers", "stylos", "jus", "croissants"]);
  return question(`Tu achètes ${n} ${objet} à ${enEuros(p)} et tu paies avec ${enEuros(billet)}. Combien te rend-on ?`, enEuros(r),
    [enEuros(billet - p), enEuros(total), ...proches(r, 50)], `${n} × ${enEuros(p)} = ${enEuros(total)}, puis ${enEuros(billet)} − ${enEuros(total)} = ${enEuros(r)}.`, { cle: "rend-on" });
}
