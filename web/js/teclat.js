// Teclat espanyol ISO: posició, dit i com s'escriu cada caràcter.
const FILES = [
  [["Backquote", "º", 0], ["Digit1", "1", 0], ["Digit2", "2", 1], ["Digit3", "3", 2], ["Digit4", "4", 3], ["Digit5", "5", 3], ["Digit6", "6", 4], ["Digit7", "7", 4], ["Digit8", "8", 5], ["Digit9", "9", 6], ["Digit0", "0", 7], ["Minus", "'", 7], ["Equal", "¡", 7], ["Backspace", "⌫", null, 2]],
  [["Tab", "", null, 1.5], ["KeyQ", "Q", 0], ["KeyW", "W", 1], ["KeyE", "E", 2], ["KeyR", "R", 3], ["KeyT", "T", 3], ["KeyY", "Y", 4], ["KeyU", "U", 4], ["KeyI", "I", 5], ["KeyO", "O", 6], ["KeyP", "P", 7], ["BracketLeft", "`", 7], ["BracketRight", "+", 7], ["Enter", "", null, 1.5]],
  [["CapsLock", "", null, 1.75], ["KeyA", "A", 0], ["KeyS", "S", 1], ["KeyD", "D", 2], ["KeyF", "F", 3], ["KeyG", "G", 3], ["KeyH", "H", 4], ["KeyJ", "J", 4], ["KeyK", "K", 5], ["KeyL", "L", 6], ["Semicolon", "Ñ", 7], ["Quote", "´", 7], ["Backslash", "Ç", 7], ["Enter2", "↵", null, 1.25]],
  [["ShiftLeft", "⇧", 0, 1.25], ["IntlBackslash", "<", 0], ["KeyZ", "Z", 0], ["KeyX", "X", 1], ["KeyC", "C", 2], ["KeyV", "V", 3], ["KeyB", "B", 3], ["KeyN", "N", 4], ["KeyM", "M", 4], ["Comma", ",", 5], ["Period", ".", 6], ["Slash", "-", 7], ["ShiftRight", "⇧", 7, 2.75]],
  [["Buit", "", null, 4], ["Space", "espai", 8, 6.5], ["Buit2", "", null, 4.5]],
];
const SEGONA = { Digit1: "!", Digit3: "·", Minus: "?", Quote: "¨" };
const DITS = ["dit petit esquerre", "anular esquerre", "dit del mig esquerre", "índex esquerre", "índex dret", "dit del mig dret", "anular dret", "dit petit dret", "polze"];
export const NOM_CURT = { ShiftLeft: "Majúscules", ShiftRight: "Majúscules", Space: "Espai" };

const TECLES = new Map(FILES.flat().map(([codi, text, dit]) => [codi, { codi, text, dit }]));
const PER_CHAR = new Map([["ñ", "Semicolon"], ["ç", "Backslash"], [",", "Comma"], [".", "Period"], ["-", "Slash"], ["'", "Minus"], [" ", "Space"]]);
for (const c of "abcdefghijklmnopqrstuvwxyz") PER_CHAR.set(c, "Key" + c.toUpperCase());
const AMB_MAJ = new Map([["!", "Digit1"], ["·", "Digit3"], ["?", "Minus"]]);
const MORTES = { "\u0300": ["BracketLeft", false], "\u0301": ["Quote", false], "\u0308": ["Quote", true] };

// Seqüència de pulsacions d'un caràcter: [{codi, maj}], o null si no és al teclat.
export function cops(c) {
  if (PER_CHAR.has(c)) return [{ codi: PER_CHAR.get(c), maj: false }];
  if (AMB_MAJ.has(c)) return [{ codi: AMB_MAJ.get(c), maj: true }];
  const min = c.toLowerCase();
  if (PER_CHAR.has(min)) return [{ codi: PER_CHAR.get(min), maj: true }];
  const [base, marca] = [...c.normalize("NFD")];
  if (MORTES[marca] && base !== c) return [{ codi: MORTES[marca][0], maj: MORTES[marca][1] }, ...cops(base)];
  return null;
}
export const ditDe = codi => TECLES.get(codi)?.dit;
export const nomDit = codi => DITS[ditDe(codi)];
export const textTecla = codi => NOM_CURT[codi] || TECLES.get(codi).text;
// La majúscula sempre la fa la mà contrària.
export const majPer = codi => (ditDe(codi) <= 3 ? "ShiftRight" : "ShiftLeft");

const ambArticle = s => (/^[aeiouàèéíòóú]/i.test(s) ? "l'" : "el ") + s;
const NOM_ACCENT = { BracketLeft: "l'accent obert `", Quote: "l'accent tancat ´", "Quote+": "la tecla de l'accent tancat ´" };
export function explica(c) {
  return cops(c).map(k => `${k.maj ? "<b>Majúscules</b> i " : ""}<b>${NOM_ACCENT[k.codi + (k.maj ? "+" : "")] || textTecla(k.codi)}</b> amb ${ambArticle(nomDit(k.codi))}`).join(", i després ");
}

function mans() {
  const alt = [44, 64, 74, 66];
  const dit = (i, x, h) => `<rect class="dit" data-dit="${i}" x="${x}" y="${88 - h}" width="30" height="${h + 40}" rx="15"/>`;
  const esq = alt.map((h, i) => dit(i, 20 + i * 36, h)).join("");
  const dre = [...alt].reverse().map((h, i) => dit(4 + i, 352 + i * 36, h)).join("");
  return `<svg class="mans" viewBox="0 0 516 96" aria-hidden="true">${esq}${dre}
    <rect class="dit" data-dit="8" x="176" y="52" width="29" height="76" rx="14" transform="rotate(38 190 90)"/>
    <rect class="dit" data-dit="8" x="311" y="52" width="29" height="76" rx="14" transform="rotate(-38 326 90)"/></svg>`;
}

export class Teclat {
  constructor(el, { ambMans = true } = {}) {
    this.el = el;
    el.innerHTML = `<div class="teclat" aria-hidden="true">${FILES.map(f => `<div class="fila">${f.map(([codi, text, dit, ample = 1]) =>
      `<span class="tecla${codi.startsWith("Buit") ? " buida" : ""}${/^(KeyF|KeyJ)$/.test(codi) ? " ratllet" : ""}" data-codi="${codi}"${dit === null ? "" : ` data-dit="${dit}"`} style="--a:${ample}">${SEGONA[codi] ? `<i>${SEGONA[codi]}</i>` : ""}${text}</span>`).join("")}</div>`).join("")}</div>${ambMans ? mans() : ""}`;
  }
  tecla(codi) { return this.el.querySelector(`[data-codi="${codi}"]`); }
  neteja() { this.el.querySelectorAll(".ara").forEach(e => e.classList.remove("ara")); }
  // Marca la pulsació que toca ara; `pas` avança a la segona quan l'accent ja s'ha premut.
  mostra(c, pas = 0) {
    this.neteja();
    const seq = c && cops(c);
    if (!seq) return;
    const k = seq[Math.min(pas, seq.length - 1)];
    const codis = k.maj ? [majPer(k.codi), k.codi] : [k.codi];
    for (const codi of codis) {
      this.tecla(codi).classList.add("ara");
      this.el.querySelectorAll(`.dit[data-dit="${ditDe(codi)}"]`).forEach(e => e.classList.add("ara"));
    }
  }
  pica(c, be) {
    const seq = cops(c);
    const e = seq && this.tecla(seq[seq.length - 1].codi);
    if (!e) return;
    e.classList.remove("be", "mal"); void e.offsetWidth;
    e.classList.add(be ? "be" : "mal");
  }
  mapa(tecles) {
    this.el.querySelectorAll(".tecla").forEach(e => e.classList.add("apagada"));
    const suma = {};
    for (const [c, [be, mal]] of Object.entries(tecles)) for (const k of cops(c) || []) {
      const s = suma[k.codi] ||= [0, 0]; s[0] += be; s[1] += mal;
    }
    for (const [codi, [be, mal]] of Object.entries(suma)) {
      if (be + mal < 5) continue;
      const pr = be / (be + mal), e = this.tecla(codi);
      e.classList.replace("apagada", pr >= .95 ? "n3" : pr >= .85 ? "n2" : "n1");
      e.title = `${textTecla(codi)}: ${Math.round(pr * 100)} % d'encerts`;
    }
  }
}
