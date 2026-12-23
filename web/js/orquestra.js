// Orquestra: les lletres arriben a temps constant i cada encert toca la nota següent d'una melodia popular.
import { Joc, TINTA, dreta, fons, etiqueta, limita, calma } from "./joc.js";
import { cops, ditDe } from "./teclat.js";
import { compara } from "./entrada.js";
import { so, sonaNota } from "./so.js";

const X = 290, PAS = 128;
// Graus de l'escala (0 = do). Melodies populars, de domini públic.
const MELODIES = [
  "0 0 4 4 5 5 4 3 3 2 2 1 1 0 4 4 3 3 2 2 1 4 4 3 3 2 2 1 0 0 4 4 5 5 4 3 3 2 2 1 1 0",
  "0 1 2 0 0 1 2 0 2 3 4 2 3 4 4 5 4 3 2 0 4 5 4 3 2 0 0 -3 0 0 -3 0",
  "2 2 3 4 4 3 2 1 0 0 1 2 2 1 1 2 2 3 4 4 3 2 1 0 0 1 2 1 0 0",
  "0 0 0 1 2 1 0 2 1 1 0 0 0 0 1 2 1 0 2 1 1 0",
].map(m => m.split(" ").map(Number));
const SEMITONS = [0, 2, 4, 5, 7, 9, 11];
const freq = g => 261.63 * Math.pow(2, (SEMITONS[(g + 7) % 7] + (g < 0 ? -12 : 0)) / 12);

const tambor = x => `<path d="M${x - 52} 690V735Q${x} 762 ${x + 52} 735V690Z" fill="#E4483B" stroke="${TINTA}" stroke-width="5"/><ellipse cx="${x}" cy="690" rx="52" ry="15" fill="#fff" stroke="${TINTA}" stroke-width="5"/><path d="M${x - 20} 685L${x - 62} 645M${x + 20} 685L${x + 62} 645" stroke="#7A5230" stroke-width="7" stroke-linecap="round"/>`;
export class Orquestra extends Joc {
  get nom() { return "orquestra"; }
  get ambVides() { return false; }
  munta() {
    this.temps1 = limita(1.15 / this.ritme, .27, 1.5);
    this.finestra = Math.min(.32, this.temps1 * .46);
    const mel = MELODIES[Math.random() * MELODIES.length | 0], n = this.llarg ? 90 : 48;
    this.notes = []; let t = this.temps1 * 2 + 1.6;
    while (this.notes.length < n) { for (const c of this.tria()) { this.notes.push({ c, t, g: mel[this.notes.length % mel.length] }); t += this.temps1; } t += this.temps1; }
    this.i = 0; this.netes = 0;
    const nota = (o, k) => { const y = 355 - o.g * 24; return `<g class="nota" data-i="${k}" style="display:none;--c:var(--d${ditDe(cops(o.c)[0].codi)})"><path d="M27 ${y}V${y - 78}q8 22 26 28" fill="none" stroke="${TINTA}" stroke-width="6" stroke-linecap="round"/><circle cy="${y}" r="33"/><text y="${y + 13}" text-anchor="middle" font-size="38">${o.c}</text></g>`; };
    this.svg.innerHTML = `${fons(this.mon, 560, 208)}<path d="M-1500 766H2900V1500H-1500Z" fill="var(--terra)"/><rect x="-1500" y="128" width="4400" height="340" fill="#fff" fill-opacity=".95"/><g stroke="#C5D5DB" stroke-width="4">${[0, 1, 2, 3, 4].map(i => `<path d="M-1500 ${211 + i * 48}H2900"/>`).join("")}</g>
      <rect class="porta" x="${X - 52}" y="140" width="104" height="316" rx="30"/><g class="notes">${this.notes.map(nota).join("")}</g><g class="crit"></g>
      <g class="music">${dreta(290, 745, 175, { ...this.jugador }, "content")}<path class="batuta" d="M352 655L420 590" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/></g>
      <g class="music">${dreta(640, 725, 125, { color: "blau" })}${tambor(640)}</g>
      <g class="music">${dreta(860, 745, 135, { color: "rosa", barret: "flor" })}<g transform="translate(860 700) rotate(-24)"><path d="M-70-10H40L80-32V32L40 10H-70Z" fill="#FFC933" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-30-10V-28M-10-10V-28M10-10V-28" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/></g></g>
      <g class="music">${dreta(1080, 725, 125, { color: "lila" }, "content")}${tambor(1080)}</g>`;
    this.els = [...this.svg.querySelectorAll(".nota")]; this.musics = [...this.svg.querySelectorAll(".music")]; this.situa();
  }
  text(s) {
    if (this.estat !== "juga") return;
    for (const c of s) {
      const n = this.notes[this.i]; if (!n) return;
      const d = n.t - this.temps, be = compara(c, n.c, this.exacte)[0].be;
      if (be && d > this.finestra) { this.crida("Espera…"); continue; }
      if (be) {
        this.i++; this.be++; this.netes++; this.ratxa++; this.cacades++; this.millorRatxa = Math.max(this.ratxa, this.millorRatxa);
        const fi = Math.abs(d) < this.finestra * .45; this.punts += (fi ? 20 : 10) + Math.min(20, this.ratxa);
        this.crida(fi ? "Perfecte!" : "Bé!"); this.onTecla(n.c, true); sonaNota(freq(n.g)); this.els[this.i - 1].classList.add("feta");
        const m = this.musics[1 + this.i % 3]; this.anima(.2, k => m.setAttribute("transform", `translate(0 ${-Math.sin(k * Math.PI) * 14})`));
        this.pintaMarcador(); continue;
      }
      // Lletra equivocada: la nota encara es pot tocar bé, però l'error compta.
      if (d < this.temps1) { this.falla(n); this.onTecla(n.c, false, n.c); }
    }
  }
  falla(n) { if (!n.mal) { n.mal = true; this.mal++; } this.ratxa = 0; so("wrong"); this.els[this.notes.indexOf(n)].classList.add("mal"); this.pintaMarcador(); }
  crida(t) { if (this.critDe === t && this.temps - this.tCrit < .25) return; this.critDe = t; this.tCrit = this.temps; this.q(".crit").innerHTML = etiqueta(X, 510, t, 30, TINTA, 'class="sobre-cel"'); }
  situa() {
    for (let k = this.primera || 0; k < this.notes.length; k++) {
      const x = X + (this.notes[k].t - this.temps) / this.temps1 * PAS, e = this.els[k];
      if (x > 2200) { e.style.display = "none"; if (k > this.i + 20) break; continue; }
      if (x < -800) { e.style.display = "none"; this.primera = k + 1; continue; }
      e.style.display = ""; e.setAttribute("transform", `translate(${x} 0)`);
    }
  }
  pas() {
    this.situa();
    const n = this.notes[this.i];
    if (this.temps - (this.tCrit ?? 0) > .7 && this.critDe) { this.critDe = ""; this.q(".crit").innerHTML = ""; }
    if (!n) {
      const guanya = this.be >= this.notes.length * .6;
      this.avisa(guanya ? "Bravo!" : "Ui, quin embolic!"); return this.acaba(guanya, 1.5);
    }
    this.arrel.dataset.queda = Math.abs(n.t - this.temps) < this.finestra * .6 ? n.c : "";
    if (!calma.matches) this.q(".batuta").setAttribute("transform", `rotate(${Math.sin(this.temps / this.temps1 * Math.PI) * 14} 352 655)`);
    if (this.temps > n.t + this.finestra) { this.i++; if (!n.mal) this.onTecla(n.c, false, n.c); this.falla(n); this.els[this.i - 1].classList.add("perduda"); }
  }
  pinta() {}
  fitxes() { return [`<b>${this.netes}</b> notes de ${this.notes.length}`, this.ratxa > 2 && `<b>${this.ratxa}</b> seguides`]; }
}
