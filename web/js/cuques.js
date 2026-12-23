// Cuques de llum: la paraula s'il·lumina, s'apaga i s'escriu de memòria.
import { Joc, CX, TINTA, dreta, etiqueta, ample, esc, calma } from "./joc.js";
import { so, digues } from "./so.js";

const cuca = (x, y, r = 26) => `<g class="cuca" transform="translate(${x} ${y})"><circle r="${r}" fill="url(#llum-cuca)"/><ellipse rx="6" ry="5" fill="#FFF9C9"/></g>`;
const arbre = (x, s) => `<g transform="translate(${x} 690) scale(${s})"><path d="M-14 0V-130H14V0Z" fill="#10203A"/><circle cy="-190" r="80" fill="#15324A"/><circle cx="-50" cy="-150" r="52" fill="#15324A"/><circle cx="50" cy="-150" r="52" fill="#15324A"/></g>`;
export class Cuques extends Joc {
  get nom() { return "cuques"; }
  get ambVides() { return this.llarg; }
  munta() {
    const estels = Array.from({ length: 70 }, (_, i) => `<circle cx="${-600 + i * 173 % 2560}" cy="${-300 + i * 97 % 700}" r="${1.5 + i % 3 * .6}"/>`).join("");
    this.svg.innerHTML = `<defs><radialGradient id="llum-cuca"><stop stop-color="#FFF6A8"/><stop offset=".25" stop-color="#FFE45C" stop-opacity=".75"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></radialGradient></defs>
      <g fill="#fff" opacity=".7">${estels}</g><path d="M1180 138a52 52 0 1 1-46 76a44 44 0 0 0 46-76Z" fill="#FFF1C2"/>${arbre(60, 1.3)}${arbre(210, 1)}${arbre(1130, 1.1)}${arbre(1290, 1.4)}${arbre(-190, 1.2)}${arbre(1560, 1.2)}
      <path d="M-1500 650Q683 620 2900 650V1500H-1500Z" fill="#1C4A47"/><g class="mostra"></g><g class="missatge"></g><g class="caselles"></g>
      ${dreta(560, 735, 180, this.jugador, "content")}<g transform="translate(790 575)"><rect x="-52" y="-28" width="104" height="22" rx="7" fill="#B98A4E" stroke="${TINTA}" stroke-width="5"/><g class="pot"></g><path d="M-46-6H46Q72 10 72 44V122Q72 150 44 150H-44Q-72 150-72 122V44Q-72 10-46-6Z" fill="#BDEBFF" fill-opacity=".22" stroke="#DDF5FF" stroke-width="6"/></g><g class="vol"></g>`;
    this.pot = 0; this.fetes = 0; this.pendents = this.llarg ? null : [...new Set(Array.from({ length: 40 }, () => this.tria()))].slice(0, 10);
    this.tornades = new Set(); this.total = this.pendents?.length; this.seguent();
  }
  seguent() {
    const w = this.pendents ? this.pendents.shift() : this.tria();
    this.objectiu = { text: w, fet: 0, net: true };
    const mida = Math.min(92, 92 * 900 / ample(w, 92)), l = ample(w, mida);
    this.q(".mostra").innerHTML = `<ellipse cx="${CX}" cy="235" rx="${l * .8}" ry="105" fill="url(#llum-cuca)" opacity=".28"/><text x="${CX}" y="${235 + mida * .32}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="${mida}" fill="#FFF2A0">${esc(w)}</text>${Array.from({ length: 16 }, (_, i) => cuca(CX - l / 2 - 30 + (i * 61) % (l + 60), 175 + (i * 37) % 120, 15)).join("")}`;
    const c = Math.min(78, 1100 / w.length);
    this.q(".caselles").innerHTML = [...w].map((_, i) => `<g transform="translate(${CX + (i - (w.length - 1) / 2) * c} 425)"><rect x="${-c * .43}" y="-40" width="${c * .86}" height="80" rx="16"/><text y="17" text-anchor="middle" font-size="46"></text></g>`).join("");
    this.encen(1.3 + w.length * .2); digues(w); this.pinta();
  }
  // Com més paraules seguides, menys estona de llum.
  encen(t) { this.llum = t * (this.llarg ? Math.max(.45, Math.pow(.96, this.fetes)) : 1) / this.fre; this.missatge("Mira-la bé…"); }
  missatge(t) { if (t !== this.dit) { this.dit = t; this.q(".missatge").innerHTML = etiqueta(CX, 352, t, 25, "#fff"); } }
  tecleja() { this.llum = Math.min(this.llum, .12); }
  pas(dt) {
    this.llum -= dt;
    const o = Math.min(1, Math.max(0, this.llum / .35)); this.q(".mostra").style.opacity = o;
    if (this.llum <= 0 && this.objectiu) this.missatge(this.objectiu.fet ? "Continua!" : "Quina paraula era?");
    if (!calma.matches) this.q(".pot").style.opacity = .82 + Math.sin(this.temps * 2.5) * .18;
  }
  pinta() {
    super.pinta();
    const o = this.objectiu; if (!o) return;
    [...this.q(".caselles").children].forEach((g, i) => { g.setAttribute("class", i < o.fet ? "plena" : i === o.fet ? "ara" : ""); g.querySelector("text").textContent = i < o.fet ? o.text[i] : ""; });
  }
  error(o) {
    // Torna a brillar perquè la pugui tornar a mirar.
    this.sacseja(this.q(".caselles")); this.encen(1.5); this.missatge("Torna-la a mirar"); o.errors = (o.errors || 0) + 1;
  }
  acabat(o) {
    this.fetes++; so("pop"); this.missatge(o.net ? "Una cuca al pot!" : "Ja la tens!");
    if (o.net) {
      const i = this.pot++, x = -42 + (i * 37) % 86, y = 126 - (i * 23) % 100;
      this.q(".vol").insertAdjacentHTML("beforeend", cuca(0, 0, 34)); const g = this.q(".vol").lastElementChild;
      this.anima(.6, k => g.setAttribute("transform", `translate(${CX + (790 + x - CX) * k} ${425 + (575 + y - 425) * k - Math.sin(k * Math.PI) * 60})`), () => { g.remove(); this.q(".pot").insertAdjacentHTML("beforeend", cuca(x, y, 34)); if (this.pot > 24) this.q(".pot .cuca").remove(); });
    } else if (this.pendents && !this.tornades.has(o.text)) { this.tornades.add(o.text); this.pendents.push(o.text); this.total++; } else if (this.llarg && this.perdVida()) return;
    if (this.pendents && !this.pendents.length) { this.avisa("Quin pot més brillant!"); return this.acaba(true, 1.4); }
    this.seguent();
  }
  fitxes() { return [`<b>${this.pot}</b> ${this.pot === 1 ? "cuca" : "cuques"} al pot`, this.pendents ? `Paraula <b>${Math.min(this.total, this.fetes + 1)}</b> de ${this.total}` : `<b>${this.punts.toLocaleString("ca")}</b> punts`]; }
}
