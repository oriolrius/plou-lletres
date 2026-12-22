// Entrada de text única per a tot el joc. Es basa en el text que produeix el sistema (no en les tecles)
// perquè els accents amb tecla morta funcionin igual a Windows, Mac i Linux.
const camp = document.getElementById("entrada");
let rep = null; // { text(s), morta(), tecla(e) }

export function escolta(r) { rep = r; camp.value = ""; if (r?.text) camp.focus({ preventScroll: true }); }
export const focus = () => rep?.text && camp.focus({ preventScroll: true });

function buida() {
  const s = camp.value;
  camp.value = "";
  if (s && rep?.text) rep.text(s.normalize("NFC").replace(/’/g, "'"));
}
camp.addEventListener("input", e => { if (!e.isComposing) buida(); });
camp.addEventListener("compositionend", () => setTimeout(buida));
camp.addEventListener("paste", e => e.preventDefault());
camp.addEventListener("drop", e => e.preventDefault());

document.addEventListener("keydown", e => {
  if (!rep) return;
  rep.maj?.(!!e.getModifierState?.("CapsLock"));
  if (rep.tecla?.(e)) { e.preventDefault(); return; }
  if (!rep.text || e.ctrlKey && !e.altKey || e.metaKey) return;
  if (e.repeat || e.key === "Backspace" || e.key === "Tab" && document.activeElement === camp) { e.preventDefault(); return; }
  const boto = document.activeElement?.closest?.("button");
  if (boto && (e.key === "Enter" || e.key === " ")) return;
  if (e.key === "Dead") rep.morta?.();
  if ((e.key.length === 1 || e.key === "Dead") && document.activeElement !== camp) camp.focus({ preventScroll: true });
});
document.addEventListener("pointerup", () => setTimeout(() => {
  if (!document.activeElement?.closest?.("input, .dialeg")) focus();
}));

const ACCENTS = /^[`´^¨]$/;
// Compara el que ha arribat amb el que s'esperava. Retorna una llista de { c, be }.
export function compara(arribat, esperat, exacte) {
  const s = [...arribat];
  // Un accent seguit d'una lletra que no l'admet arriba com a «`x»: és un sol error.
  if (s.length > 1 && ACCENTS.test(s[0])) return [{ c: s[s.length - 1], be: false }];
  const n = c => (exacte ? c : c.toLowerCase());
  return s.map((c, i) => ({ c, be: n(c) === n(esperat[i] ?? "") || (c === "´" && esperat[i] === "'") }));
}
