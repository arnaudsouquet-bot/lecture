// Salle « Les fractions » : parts coloriées (gâteau, barre), noms des fractions, fraction d'un nombre, comparer,
// problèmes, fractions égales, additions. Les fractions s'écrivent « 3/4 ».
import { question, tirer, sorteDu } from "./commun.js";
import { hasard } from "../outils.js";

const COULEUR = "#f08a24", VIDE = "#fdf6e7", TRAIT = "#2b2b33";
const NOMS = { 2: "un demi", 3: "un tiers", 4: "un quart" };
const egale = (a, b, c, d) => a * d === b * c;

// un gâteau coupé en n parts, dont k coloriées
function gateau(n, k) {
  const parts = Array.from({ length: n }, (_, i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const p = a => `${(50 + 44 * Math.cos(a)).toFixed(2)} ${(50 + 44 * Math.sin(a)).toFixed(2)}`;
    return `<path d="M50 50 L${p(a0)} A44 44 0 0 1 ${p(a1)} Z" fill="${i < k ? COULEUR : VIDE}" stroke="${TRAIT}" stroke-width="2"/>`;
  }).join("");
  return `<svg viewBox="0 0 100 100" width="170" height="170" role="img" aria-label="un gâteau">${parts}</svg>`;
}
// une barre de chocolat coupée en n carreaux, dont k coloriés
function barre(n, k) {
  const l = 300 / n;
  const carres = Array.from({ length: n }, (_, i) => `<rect x="${2 + i * l}" y="2" width="${l}" height="70" fill="${i < k ? COULEUR : VIDE}" stroke="${TRAIT}" stroke-width="2"/>`).join("");
  return `<svg viewBox="0 0 304 74" width="340" height="84" role="img" aria-label="une barre">${carres}</svg>`;
}
// fausses fractions qui ne valent pas k/n
// (entre 0 et 1, pour que les pièges ressemblent à la bonne réponse)
const fausses = (k, n, liste) => liste.filter(([a, b]) => a > 0 && a < b && !egale(a, b, k, n)).map(([a, b]) => `${a}/${b}`);

const PAR_NIVEAU = [["colorie1"], ["colorie", "colorie1"], ["nom", "colorie"], ["moitie", "nom", "colorie"], ["compare", "moitie", "colorie"],
  ["barre", "compare", "moitie"], ["probleme", "barre", "compare"], ["fractionDe", "probleme", "barre"], ["egale", "fractionDe", "probleme"],
  ["addition", "egale", "fractionDe", "probleme"]];

export default function fractions(niveau) {
  const sorte = sorteDu(PAR_NIVEAU, niveau);
  if (sorte === "colorie1" || sorte === "colorie" || sorte === "barre") {
    const n = sorte === "colorie1" ? hasard(2, 4) : sorte === "colorie" ? hasard(3, 6) : hasard(4, 8);
    const k = sorte === "colorie1" ? 1 : hasard(1, n - 1);
    const objet = sorte === "barre" ? "de la barre" : "du gâteau";
    return question(`Quelle fraction ${objet} est coloriée ?`, `${k}/${n}`, fausses(k, n, [[n - k, n], [k, n + 1], [k, n + 2], [k + 1, n], [k + 1, n + 1], [1, n + 1], [k, n - 1], [n - 1, n + 1]]),
      `Il y a ${n} parts en tout et ${k} coloriée${k > 1 ? "s" : ""} : ${k}/${n}.`, { figure: sorte === "barre" ? barre(n, k) : gateau(n, k), cle: "coloriée" });
  }
  if (sorte === "nom") {
    if (Math.random() < 0.5) {
      const n = tirer([2, 3, 4]);
      return question(`Comment écrit-on « ${NOMS[n]} » ?`, `1/${n}`, ["1/2", "1/3", "1/4", `${n}/1`, "2/1"], `${NOMS[n]} : une part sur ${n}, donc 1/${n}.`, { cle: "écrit-on" });
    }
    return question(`Comment dit-on 3/4 ?`, "trois quarts", ["un quart", "quatre tiers", "trois demis", "un tiers"], "3/4 : trois parts sur quatre, ce sont trois quarts.", { figure: gateau(4, 3) });
  }
  if (sorte === "moitie") {
    const [nom, n] = tirer([["la moitié", 2], ["le quart", 4], ["le tiers", 3]]), r = hasard(2, 10), total = r * n;
    return question(`Combien fait ${nom} de ${total} ?`, r, [r + 1, r - 1, total - r, r * 2, total / 2], `${nom} de ${total}, c'est ${total} partagé en ${n} : ${r}.`, { cle: nom.split(" ")[1] });
  }
  if (sorte === "compare") {
    const ns = [2, 3, 4, 5, 6, 8, 10].sort(() => Math.random() - 0.5).slice(0, 4), grand = Math.random() < 0.6;
    const bon = grand ? Math.min(...ns) : Math.max(...ns);
    return question(`Quelle part de gâteau est la plus ${grand ? "grande" : "petite"} ?`, `1/${bon}`, ns.filter(x => x !== bon).map(x => `1/${x}`),
      `Plus on coupe le gâteau en parts, plus chaque part est petite : 1/${bon} est la plus ${grand ? "grande" : "petite"}.`, { cle: grand ? "grande" : "petite" });
  }
  if (sorte === "probleme") {
    const n = tirer([4, 6, 8, 10]), k = hasard(1, n - 1), reste = n - k;
    return question(`Une pizza a ${n} parts et tu en manges ${k}. Quelle fraction de la pizza reste-t-il ?`, `${reste}/${n}`,
      fausses(reste, n, [[k, n], [reste, k], [n, reste], [reste + 1, n], [reste - 1, n]]), `Il reste ${n} − ${k} = ${reste} parts sur ${n} : ${reste}/${n}.`, { cle: "reste-t-il" });
  }
  if (sorte === "fractionDe") {
    const n = tirer([2, 3, 4, 5, 10]), k = hasard(1, n - 1), unite = hasard(2, 9), total = n * unite, r = k * unite;
    return question(`Combien font les ${k}/${n} de ${total} ?`, r, [unite, r + unite, total - r, r + 1, r - 1],
      `${total} ÷ ${n} = ${unite}, puis ${unite} × ${k} = ${r}.`);
  }
  if (sorte === "egale") {
    const [a, b] = tirer([[1, 2], [1, 3], [1, 4], [3, 4], [2, 3]]), m = hasard(2, 4);
    return question(`Quelle fraction est égale à ${a}/${b} ?`, `${a * m}/${b * m}`, fausses(a, b, [[a + 1, b * m], [a * m, b], [a * m + 1, b * m], [b, a], [a, b * m]]),
      `On multiplie le haut et le bas par ${m} : ${a}/${b} = ${a * m}/${b * m}.`, { cle: "égale" });
  }
  const n = tirer([5, 6, 8, 10]), a = hasard(1, n - 2), b = hasard(1, n - 1 - a);
  return question(`Combien font ${a}/${n} + ${b}/${n} ?`, `${a + b}/${n}`, [`${a + b}/${2 * n}`, `${a + b + 1}/${n}`, `${a}/${n}`, `${Math.abs(a - b) || a + b + 2}/${n}`],
    `Les parts ont la même taille : ${a} + ${b} = ${a + b} parts sur ${n}.`);
}
