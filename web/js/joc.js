// Base comuna dels jocs dibuixats en SVG: bucle, pausa, marcador, escriptura i animacions.
// Cada joc hi posa: munta(), pas(dt) i què passa quan s'acaba una paraula (acabat) o es falla (error).
import { so } from "./so.js";
import { granota, paisatge, IC } from "./dibuixos.js";
import { barreja } from "./llicons.js";
import { escolta, compara } from "./entrada.js";

export const TINTA = "#173642", CX = 683, TERRA = 735;
export const calma = matchMedia("(prefers-reduced-motion: reduce)");
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ctx = document.createElement("canvas").getContext("2d");
export const ample = (t, m) => { ctx.font = `700 ${m}px Andika`; return ctx.measureText(t).width; };
export const limita = (v, a, b) => Math.min(b, Math.max(a, v));
const suau = k => k * k * (3 - 2 * k);

// Granota dreta amb els peus a (x, y).
export const dreta = (x, y, w, jugador, estat = "") =>
  granota(jugador, estat).replace('class="granota"', `x="${x - w * .44}" y="${y - w * 1.1}" width="${w}" height="${w * 256 / 224}" overflow="visible"`);
// El paisatge, amb una còpia girada a cada banda perquè no s'acabi en pantalles amples.
export const fons = (mon, y, h = 220) => {
  const p = paisatge(mon).replace('class="paisatge"', `x="0" y="${y}" width="1366" height="${h}" overflow="visible"`);
  return `<g>${p}<g transform="matrix(-1 0 0 1 1 0)">${p}</g><g transform="matrix(-1 0 0 1 2731 0)">${p}</g></g>`;
};
export const etiqueta = (x, y, t, m = 24, color = TINTA, extra = "") => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="600" font-size="${m}" fill="${color}" text-anchor="middle" ${extra}>${t}</text>`;

export class Joc {
  // ritme: lletres per segon que el jugador ha fet a la pràctica. fre < 1: tot va més a poc a poc.
  // llarg: partida de la sala de jocs, que dura fins que s'acaben les vides.
  constructor(el, o) {
    Object.assign(this, { exacte: false, llarg: false, fre: 1, mots: [], linies: null, onTecla() {}, onFi() {}, onPausa() {} }, o, { el });
    this.ritme = limita(o.ritme * this.fre, .6, 9);
    Object.assign(this, { estat: "juga", temps: 0, punts: 0, ratxa: 0, millorRatxa: 0, be: 0, mal: 0, cacades: 0, vides: 3, objectiu: null, moviments: [], cua: [] });
    el.innerHTML = `<div class="joc joc-${this.nom} mon-${this.mon}"><svg class="tauler" viewBox="0 68 1366 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true"></svg>
      <div class="marcador"></div>${this.ambPaper ? `<div class="paper-joc ${this.ambPaper}"><div class="linia"></div></div>` : ""}<p class="avis" aria-live="polite" hidden></p></div>`;
    this.arrel = el.firstElementChild; this.svg = this.q(".tauler");
    this.munta(); this.pintaMarcador();
    this.perdFocus = () => this.estat === "juga" && this.onPausa();
    window.addEventListener("blur", this.perdFocus);
    this.escolta();
    this.darrer = performance.now();
    const volta = t => {
      this.raf = requestAnimationFrame(volta);
      const dt = limita((t - this.darrer) / 1000, 0, .05); this.darrer = t;
      if (this.estat === "pausa") return;
      if (this.estat === "juga") { this.temps += dt; this.pas(dt); }
      this.mou(dt);
    };
    this.raf = requestAnimationFrame(volta);
  }
  q(s) { return this.arrel.querySelector(s); }
  pas() {}
  error() {}
  tecleja() {}
  fitxes() { return []; }
  get ambVides() { return true; }

  /* Animacions: `fes` rep de 0 a 1. S'aturen amb la pausa. */
  anima(durada, fes, fi) { fes(0); this.moviments.push({ t: 0, durada: calma.matches ? Math.min(durada, .15) : durada, fes, fi }); }
  mou(dt) {
    for (const m of [...this.moviments]) {
      m.t += dt; const k = Math.min(1, m.t / m.durada); m.fes(suau(k));
      if (k === 1) { this.moviments.splice(this.moviments.indexOf(m), 1); m.fi?.(); }
    }
  }
  sacseja(e) { e.classList.remove("no"); void e.getBoundingClientRect(); e.classList.add("no"); }

  tria(evita = []) {
    if (!this.cua.length) this.cua = barreja(this.mots);
    const i = this.cua.findIndex(w => !evita.includes(w));
    return i < 0 ? this.cua.pop() : this.cua.splice(i, 1)[0];
  }

  /* Escriptura. `objectiu` = { text, fet, net }. */
  text(s) {
    if (this.estat !== "juga") return;
    const o = this.objectiu || this.escull(s);
    if (!o) return;
    this.objectiu = o;
    for (const { c, be } of compara(s, o.text.slice(o.fet), this.exacte)) {
      const esperat = o.text[o.fet];
      if (!be) {
        this.mal++; this.ratxa = 0; o.net = false; so("wrong");
        this.onTecla(esperat, false, o.text); this.error(o, c); this.pinta(); this.pintaMarcador();
        return;
      }
      o.fet++; this.be++; this.onTecla(esperat, true); so("click");
      if (o.fet < o.text.length) { this.tecleja(o); this.pinta(); continue; }
      this.objectiu = null; this.cacades++;
      if (o.net) { this.ratxa++; this.millorRatxa = Math.max(this.ratxa, this.millorRatxa); } else this.ratxa = 0;
      this.punts += Math.round(o.text.length * 10 * Math.min(3, 1 + Math.floor(this.ratxa / 5) * .5) * (o.net ? 1 : .5));
      this.tecleja(o); this.acabat(o); this.pinta(); this.pintaMarcador();
      return;
    }
  }
  escull() { return null; }
  pinta() { this.arrel.dataset.queda = this.objectiu ? this.objectiu.text.slice(this.objectiu.fet) : ""; }

  perdVida() {
    this.vides--; this.ratxa = 0; so("lifeLost"); this.pintaMarcador();
    if (this.vides <= 0) { this.acaba(false); return true; }
    return false;
  }
  pintaMarcador() {
    const f = this.fitxes().filter(Boolean).map(t => `<span class="fitxa">${t}</span>`).join("");
    this.q(".marcador").innerHTML = f + (this.ambVides ? `<span class="fitxa vides" role="img" aria-label="${this.vides} vides">${[0, 1, 2].map(i => IC.cor(i < this.vides)).join("")}</span>` : "");
  }
  avisa(t) {
    const a = this.q(".avis");
    a.textContent = t; a.hidden = false; a.style.animation = "none"; void a.offsetWidth; a.style.animation = "";
    clearTimeout(this.tAvis); this.tAvis = setTimeout(() => { a.hidden = true; }, 1500);
  }
  acaba(guanya, espera = .9, extra = {}) {
    if (this.estat === "fi") return;
    this.estat = "fi"; escolta(null); this.arrel.dataset.queda = "";
    this.anima(espera, () => {}, () => this.onFi({ ...this.resultat(guanya), ...extra }));
  }
  resultat(guanya = false) { return { guanya, punts: this.punts, be: this.be, mal: this.mal, segons: this.temps, cacades: this.cacades, ratxa: this.millorRatxa }; }
  escolta() { escolta({ text: s => this.text(s), tecla: e => e.key === "Escape" && (this.onPausa(), true) }); }
  pausa() { if (this.estat === "juga") { this.estat = "pausa"; escolta(null); } }
  repren() { if (this.estat === "pausa") { this.estat = "juga"; this.escolta(); } }
  tanca() { cancelAnimationFrame(this.raf); clearTimeout(this.tAvis); window.removeEventListener("blur", this.perdFocus); this.estat = "tancat"; escolta(null); }
}

// Jocs amb el text en un paper: una línia de paraules o una frase sencera.
export class JocPaper extends Joc {
  posa(items) { this.linia = items; this.k = 0; this.objectiu = { text: items[0], fet: 0, net: true }; this.liniaNeta = true; this.pinta(); }
  acabat(o) {
    this.liniaNeta &&= o.net;
    if (++this.k < this.linia.length) { this.objectiu = { text: this.linia[this.k], fet: 0, net: true }; this.motFet?.(o); } else this.liniaFeta(o);
  }
  pinta() {
    super.pinta();
    const o = this.objectiu, l = this.q(".linia"), lletres = this.linia.join(" ").length;
    l.classList.toggle("llarga", lletres > 22);
    if (!o) { l.querySelectorAll(".ll").forEach(e => { e.className = `ll fet${e.classList.contains("esp") ? " esp" : ""}`; }); return; }
    l.innerHTML = this.linia.map((w, i) => {
      const fet = i < this.k ? w.length : i === this.k ? o.fet : -1; let n = 0;
      return `<span class="item">${w.split(/( )/).map(t => `<span class="mot">${[...t].map(c => { const s = n++; return `<span class="ll${s < fet ? " fet" : s === fet ? " ara" : ""}${c === " " ? " esp" : ""}">${esc(c)}</span>`; }).join("")}</span>`).join("")}</span>`;
    }).join(" ");
  }
  error() { this.pintaError = true; requestAnimationFrame(() => { const e = this.q(".ll.ara"); e?.classList.add("mal"); }); }
  // Línies per a la partida: les frases del material o grups de tres paraules.
  ferLinia() {
    if (this.linies?.length) {
      if (!this.cuaL?.length) this.cuaL = this.ordre ? [...this.linies] : barreja(this.linies);
      return [this.cuaL.shift()];
    }
    const l = []; while (l.length < 3) l.push(this.tria(l)); return l;
  }
}

// Paraula en una càpsula. `pintaPindola` n'actualitza el color de les lletres fetes.
export function pindola(x, y, t, m = 28) {
  const w = ample(t, m) + 38, h = m * 1.75;
  return `<g class="pindola" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><text x="${-w / 2 + 19}" y="${m * .36}" font-size="${m}" xml:space="preserve"><tspan class="fet"></tspan><tspan>${esc(t)}</tspan></text></g>`;
}
export function pintaPindola(g, o) {
  const [a, b] = g.querySelectorAll("tspan"); a.textContent = o.text.slice(0, o.fet); b.textContent = o.text.slice(o.fet);
  g.classList.toggle("viva", o.fet > 0);
}
