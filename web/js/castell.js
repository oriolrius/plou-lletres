// Castell de granotes: cada paraula fa pujar una granota. No hi ha rellotge; els errors el fan trontollar.
import { Joc, CX, TERRA, TINTA, dreta, fons, etiqueta, pindola, pintaPindola, ample } from "./joc.js";
import { COLORS } from "./dibuixos.js";
import { so } from "./so.js";

const PAS = 112, ALT = 96, MIDA = 122;
export class Castell extends Joc {
  get nom() { return "castell"; }
  munta() {
    const banderes = Array.from({ length: 60 }, (_, i) => { const x = -1336 + i * 68, k = ((x % 683) + 683) % 683 / 683; return `<path d="M${x - 15} ${134 + 152 * k * (1 - k)}h30l-15 32z" fill="${["#E4483B", "#FFC933", "#4FA9E0", "#6CC04A"][i % 4]}"/>`; }).join("");
    const corda = Array.from({ length: 6 }, (_, i) => `M${-1366 + i * 683} 135q341.5 76 683 0`).join("");
    this.svg.innerHTML = `${fons(this.mon, 470, 240)}<path d="M-1500 690H-700Q683 650 2100 690H2900V1400H-1500Z" fill="#C98A62"/>
      <path d="${corda}" fill="none" stroke="${TINTA}" stroke-width="3"/>${banderes}
      <g class="torre"></g><g class="puja"></g><g class="lloc"></g>
      <g transform="translate(60 322)"><rect width="250" height="172" rx="24" fill="#fff" fill-opacity=".94"/>${etiqueta(125, 34, "Equilibri", 22)}
        <g fill="none" stroke-width="18"><path d="M35 151A90 90 0 0 1 215 151" stroke="#F4B8AE"/><path d="M61 87A90 90 0 0 1 189 87" stroke="#FFE08A"/><path d="M90 68A90 90 0 0 1 160 68" stroke="#6CC04A"/></g>
        <path class="agulla" d="M125 151V88" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/><circle cx="125" cy="151" r="9" fill="${TINTA}"/></g>`;
    this.colors = Object.keys(COLORS).filter(c => c !== this.jugador.color);
    this.num = 0; this.nouCastell();
  }
  nouCastell() {
    this.num++; this.files = this.num > 1 ? [5, 4, 3, 2, 1] : [4, 3, 2, 1]; this.trontoll = 0; this.banda = 1; this.n = 0; this.llocs = [];
    this.files.forEach((k, q) => { for (let i = 0; i < k; i++) this.llocs.push({ x: CX + (i - (k - 1) / 2) * PAS, y: TERRA - q * ALT, q, dalt: q === this.files.length - 1 }); });
    this.q(".torre").innerHTML = this.files.map((_, q) => `<g data-fila="${this.files.length - 1 - q}"></g>`).join("");
    this.seguent();
  }
  qui(i) { return this.llocs[i].dalt ? this.jugador : { color: this.colors[i % this.colors.length] }; }
  seguent() {
    const l = this.llocs[this.n];
    this.objectiu = { text: this.tria(), fet: 0, net: true };
    // La granota que ha de pujar s'enfila pel costat a mesura que s'escriu.
    this.costat = CX + (this.files[0] - 1) / 2 * PAS + 130;
    this.q(".puja").innerHTML = `<g class="qui">${dreta(0, 0, MIDA, this.qui(this.n))}</g>`;
    this.q(".lloc").innerHTML = `<ellipse class="buit" cx="${l.x}" cy="${l.y - 72}" rx="44" ry="50"/>${pindola(Math.min(this.costat + 95 + ample(this.objectiu.text, 38) / 2, 1340 - ample(this.objectiu.text, 38) / 2), l.y - 62, this.objectiu.text, 38)}`;
    this.tecleja(this.objectiu); this.pinta();
  }
  pinta() { super.pinta(); if (this.objectiu) pintaPindola(this.q(".pindola"), this.objectiu); }
  tecleja(o) { this.pos = { x: this.costat, y: TERRA - (TERRA - this.llocs[this.n].y) * o.fet / o.text.length }; this.situa(this.pos.x, this.pos.y); }
  situa(x, y, r = 0) { this.q(".qui").setAttribute("transform", `translate(${x} ${y}) rotate(${r})`); }
  acabat(o) {
    this.trontoll = Math.max(0, this.trontoll - (o.net ? .3 : .08));
    const l = this.llocs[this.n], de = this.pos, i = this.n++, ultim = this.n === this.llocs.length, qui = this.q(".qui");
    this.q(".lloc").innerHTML = ""; so("pop");
    const arriba = () => { qui.remove(); this.q(`[data-fila="${l.q}"]`)?.insertAdjacentHTML("beforeend", `<g data-n="${i}">${dreta(l.x, l.y, MIDA, this.qui(i), l.dalt ? "content" : "")}</g>`); };
    const salt = k => qui.setAttribute("transform", `translate(${de.x + (l.x - de.x) * k} ${de.y + (l.y - de.y) * k - Math.sin(k * Math.PI) * 60})`);
    if (ultim) {
      this.trontoll = 0; this.avisa("Castell carregat!"); this.anima(.35, salt, arriba);
      if (!this.llarg) return this.acaba(true, 1.8);
      this.punts += 200; this.anima(1.8, () => {}, () => this.estat !== "fi" && this.nouCastell());
      return;
    }
    // La següent paraula surt de seguida: qui escriu de pressa no ha d'esperar l'animació.
    const vell = qui.cloneNode(true); vell.classList.remove("qui"); this.q(".torre").append(vell); this.seguent();
    this.anima(.3, k => vell.setAttribute("transform", `translate(${de.x + (l.x - de.x) * k} ${de.y + (l.y - de.y) * k - Math.sin(k * Math.PI) * 60})`), () => {
      vell.remove(); if (this.n > i) this.q(`[data-fila="${l.q}"]`)?.insertAdjacentHTML("beforeend", `<g data-n="${i}">${dreta(l.x, l.y, MIDA, this.qui(i))}</g>`);
    });
  }
  error() {
    this.trontoll += .2 + .02 * this.num; this.banda = -this.banda;
    if (this.trontoll >= 1) this.llenya();
  }
  llenya() {
    // Cau el pis que s'estava fent; si era buit, el de sota. La base no cau mai del tot.
    const q = this.llocs[this.n].q, inici = this.llocs.findIndex(l => l.q === q), fila = this.n > inici ? q : Math.max(0, q - 1);
    this.n = this.llocs.findIndex(l => l.q === fila); this.trontoll = .25;
    const cauen = [...this.svg.querySelectorAll(".torre [data-n]")].filter(e => +e.dataset.n >= this.n);
    cauen.forEach((e, i) => { const s = i % 2 ? 1 : -1; delete e.dataset.n; this.anima(.7, k => e.setAttribute("transform", `translate(${s * k * 260} ${k * k * 420}) rotate(${s * k * 40} ${CX} 600)`), () => e.remove()); });
    this.avisa("Ha fet llenya!");
    if (!this.perdVida()) this.seguent();
  }
  pas() {
    const t = this.trontoll, a = Math.sin(this.temps * (3 + t * 4)) * t;
    this.q(".torre").setAttribute("transform", `rotate(${a * 3.5} ${CX} ${TERRA})`);
    this.q(".agulla").setAttribute("transform", `rotate(${this.banda * t * 80 + a * 6} 125 151)`);
  }
  fitxes() { const q = this.llocs[Math.min(this.n, this.llocs.length - 1)].q; return [`Pis <b>${q + 1}</b> de ${this.files.length}`, `<b>${this.punts.toLocaleString("ca")}</b> punts`, this.llarg && this.num > 1 && `Castell <b>${this.num}</b>`]; }
}
