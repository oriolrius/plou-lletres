// Nenúfars: dues paraules, dos camins. La llarga dona més mosques; el nenúfar s'enfonsa a poc a poc.
import { Joc, TINTA, dreta, fons, pindola, pintaPindola } from "./joc.js";
import { compara } from "./entrada.js";
import { so } from "./so.js";

const COL = 340, SALTS = 12, X0 = 270;
const mosca = (x, y) => `<g transform="translate(${x} ${y})"><g fill="#fff" stroke="${TINTA}" stroke-width="2"><ellipse cx="-7" cy="-8" rx="9" ry="6" transform="rotate(35)"/><ellipse cx="9" cy="-8" rx="9" ry="6" transform="rotate(-35)"/></g><ellipse rx="10" ry="8" fill="${TINTA}"/><circle cx="7" cy="-2" r="2.5" fill="#fff"/></g>`;
const fulla = r => `<ellipse cy="9" rx="${r}" ry="${r * .36}" fill="#2F7FB3" opacity=".45"/><path d="M0 0L${r * .8} ${-r * .22}A${r} ${r * .36} 0 1 1 ${r * .5} ${-r * .31}Z" fill="#6CC04A" stroke="#3C7A2B" stroke-width="5" stroke-linejoin="round"/>`;

export class Nenufars extends Joc {
  get nom() { return "nenufars"; }
  munta() {
    const ones = Array.from({ length: 26 }, (_, i) => `<path d="M${-700 + (i * 377) % 2700} ${400 + (i * 83) % 340}q20-9 40 0t40 0"/>`).join("");
    this.svg.innerHTML = `${fons(this.mon, 170, 190)}<path d="M-1500 345H2900V1500H-1500Z" fill="#4DB6CF"/><path d="M-1500 345H2900V366H-1500Z" fill="#8AD5E2"/>
      <g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round">${ones}</g><g class="mon-llarg"><g class="fulles"></g><g class="paraules"></g><g class="granota-salta">${dreta(0, 5, 150, this.jugador)}</g></g>`;
    this.heroi = this.q(".granota-salta"); this.mosques = 0; this.fets = 0; this.cam = 0; this.k = 0; this.columnes = [];
    this.columna(0); this.columna(1); this.columna(2);
    this.ara = this.columnes[0][0]; this.columnes[0][1].g.remove(); this.camins = [this.ara]; this.posa(this.ara.x, this.ara.y);
    this.opcions();
  }
  columna(k) {
    if (this.columnes[k]) return;
    const x = X0 + k * COL, meta = !this.llarg && k === SALTS + 1;
    const fes = (dx, y, r) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${x + dx} ${y})`); g.innerHTML = fulla(r); this.q(".fulles").append(g);
      return { x: x + dx, y, r, g };
    };
    if (meta) {
      this.q(".fulles").insertAdjacentHTML("beforeend", `<g transform="translate(${x - 1190} 0)"><path d="M4000 400H1366Q1180 420 1190 540T1366 720H4000Z" fill="#6DBB55" stroke="#3C7A2B" stroke-width="5"/><path d="M1335 540V395" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/><path d="M1335 398L1400 420L1335 446Z" fill="#E4483B" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/></g>`);
      this.columnes[k] = [{ x: x + 70, y: 590, meta: true }];
    } else this.columnes[k] = k ? [fes(-15 + Math.random() * 30, 455, 100), fes(-15 + Math.random() * 30, 670, 100)] : [fes(0, 570, 105), fes(0, 570, 105)];
  }
  // Dues paraules que comencen diferent: la primera lletra tria el camí.
  opcions() {
    this.objectiu = null; this.t = 0;
    const col = this.columnes[this.k + 1], a = this.tria(), clau = w => (this.exacte ? w[0] : w[0].toLowerCase());
    const cand = [...new Set(this.mots)].filter(w => clau(w) !== clau(a)).sort((x, y) => Math.abs(y.length - a.length) - Math.abs(x.length - a.length));
    const b = cand[Math.random() * Math.min(6, cand.length) | 0] || this.tria([a]);
    this.duo = [a, b].map((text, i) => { const altre = i ? a : b; return { text, fet: 0, net: true, mosques: text.length > altre.length ? 3 : text.length < altre.length ? 1 : 2 }; });
    if (Math.random() < .5) this.duo.reverse();
    const m = this.arrel.clientWidth < 700 ? 40 : 30;
    this.q(".paraules").innerHTML = this.duo.map((o, i) => { o.lloc = col[i]; const { x, y } = col[i]; return `<g data-i="${i}">${Array.from({ length: o.mosques }, (_, j) => mosca(x + (j - (o.mosques - 1) / 2) * 38, y - 58)).join("")}${pindola(x, y, o.text, m)}</g>`; }).join("");
    // Prou temps per a la paraula més llarga, sempre segons el ritme de cadascú.
    this.durada = (Math.max(a.length, b.length) / this.ritme * 2.2 + 5) * (this.llarg ? Math.max(.45, Math.pow(.97, this.fets)) : 1) / this.fre;
    this.pinta();
  }
  escull(s) {
    const o = this.duo?.find(d => compara(s, d.text, this.exacte)[0].be);
    if (!o && this.duo) { this.mal++; this.ratxa = 0; so("wrong"); this.sacseja(this.heroi.firstElementChild); this.pintaMarcador(); }
    return o;
  }
  pinta() {
    super.pinta();
    if (!this.objectiu && this.duo) this.arrel.dataset.queda = this.duo[0].text;
    this.duo?.forEach((o, i) => { const g = this.q(`.paraules [data-i="${i}"]`); if (!g) return; pintaPindola(g.querySelector(".pindola"), o); g.style.opacity = this.objectiu && this.objectiu !== o ? .45 : 1; });
  }
  posa(x, y) { this.heroi.setAttribute("transform", `translate(${x} ${y})`); }
  camera(x) { this.cam = x; this.q(".mon-llarg").setAttribute("transform", `translate(${-x} 0)`); }
  salta(a, fi, d = .38) {
    const de = this.ara, c0 = this.cam, c1 = a.x - X0 - (a.meta ? 500 : 0); this.duo = null; this.saltant = true; this.q(".paraules").innerHTML = "";
    this.anima(d, k => { this.posa(de.x + (a.x - de.x) * k, de.y + (a.y - de.y) * k - Math.sin(k * Math.PI) * 120); this.camera(c0 + (c1 - c0) * k); }, () => { this.saltant = false; this.ara = a; fi(); });
  }
  acabat(o) {
    this.mosques += o.mosques; this.punts += o.mosques * 20; this.fets++; so("pop");
    const vella = this.ara; this.enfonsa(vella, 1);
    this.k++; this.columna(this.k + 2 > SALTS + 1 && !this.llarg ? SALTS + 1 : this.k + 2);
    if (!this.llarg && this.fets >= SALTS) {
      const meta = this.columnes[SALTS + 1][0];
      this.salta(o.lloc, () => this.salta(meta, () => {}, .5)); this.avisa("Has creuat l'estany!"); this.acaba(true, 1.7);
      return;
    }
    this.salta(o.lloc, () => { this.camins.push(this.ara); this.opcions(); });
  }
  enfonsa(l, k) { if (l.g) { l.g.style.opacity = 1 - k * .85; l.g.setAttribute("transform", `translate(${l.x} ${l.y + k * 26})`); } }
  pas(dt) {
    if (this.saltant || !this.duo) return;
    this.t += dt; const k = Math.min(1, this.t / this.durada);
    if (k > .5) { const e = (k - .5) * 2; this.enfonsa(this.ara, e * .7); this.posa(this.ara.x + (k > .75 ? Math.sin(this.temps * 30) * 2 : 0), this.ara.y + e * 20); }
    if (k < 1) return;
    // A l'aigua: torna al nenúfar d'abans.
    this.avisa("Xof!");
    if (this.perdVida()) return;
    const anterior = this.camins.length > 1 ? (this.camins.pop(), this.camins[this.camins.length - 1]) : this.ara;
    if (anterior !== this.ara) { this.k--; this.fets--; }
    this.enfonsa(this.ara, 0); this.enfonsa(anterior, 0); this.objectiu = null;
    this.salta(anterior, () => this.opcions(), .5);
  }
  fitxes() { return [`<b>${this.mosques}</b> ${this.mosques === 1 ? "mosca" : "mosques"}`, this.llarg ? `<b>${this.fets}</b> ${this.fets === 1 ? "salt" : "salts"}` : `Salt <b>${Math.min(SALTS, this.fets + 1)}</b> de ${SALTS}`]; }
}
