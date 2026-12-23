// Regata: la barca avança amb cada lletra. El rival és la teva última marca o el ritme de la lliçó.
import { JocPaper, CX, TINTA, dreta, fons, pindola, limita } from "./joc.js";
import { so } from "./so.js";

const SORTIDA = 150, META = 1180;
const barca = (color, qui) => `${qui}<path d="M-95-22H95L62 30H-62Z" fill="${color}" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M-85-4H83" stroke="#fff" stroke-width="6" opacity=".7"/>`;
export class Regata extends JocPaper {
  get nom() { return "regata"; }
  get ambPaper() { return "baix"; }
  get ambVides() { return false; }
  munta() {
    // Entre un minut i un minut i mig, vagi al ritme que vagi.
    const objectiu = this.vel ? limita(this.vel, 60, 200) : limita(this.ritme * (this.llarg ? 90 : 60), 60, 320);
    this.totes = []; this.total = 0;
    while (this.total < objectiu) { const l = this.ferLinia(); this.totes.push(l); this.total += l.join("").length; if (this.ordre && !this.cuaL.length) break; }
    this.rival = this.vel || (this.marca ? limita(this.marca, 20, 900) : this.ritme * 60 * .95);
    this.escrites = 0; this.inici = null; this.li = 0; this.tRival = 0;
    const onades = Array.from({ length: 44 }, (_, i) => `<path d="M${-700 + (i * 197) % 2800} ${350 + (i * 67) % 190}h${50 + i % 3 * 25}"/>`).join("");
    const quadres = Array.from({ length: 33 }, (_, i) => `<rect x="${1215 + i % 3 * 20}" y="${318 + (i / 3 | 0) * 23}" width="20" height="23" fill="${i % 2 ? TINTA : "#fff"}"/>`).join("");
    this.svg.innerHTML = `${fons(this.mon, 130, 190)}<path d="M-1500 310H2900V640H-1500Z" fill="#4DB6CF"/><path d="M-1500 303Q683 292 2900 303V322H-1500Z" fill="#6DBB55"/>
      <g class="onades" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round">${onades}</g><path d="M-1500 440H2900" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-dasharray="26 22"/>${quadres}
      <g class="rival"><g opacity=".55">${barca("#B9C6CC", dreta(0, 8, 112, { color: this.jugador.color }))}</g>${pindola(0, 3, this.vel ? `Ritme ${this.vel}` : this.marca ? "Tu, l'últim cop" : "Tu, a la pràctica", 16)}</g>
      <g class="meva">${barca("#E4483B", dreta(0, 8, 112, this.jugador, "content"))}<g class="estela" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M-118 18h-26"/><path d="M-150 11h-20"/><path d="M-182 4h-14"/></g></g>
      <path d="M-1500 575Q683 555 2900 575V1500H-1500Z" fill="#6DBB55"/>`;
    this.x = this.xr = SORTIDA; this.posa(this.totes[0]);
  }
  get velocitat() { return this.inici === null || this.escrites < 2 ? 0 : (this.escrites - 1) / Math.max(.3, this.tFi ?? this.temps - this.inici) * 60; }
  tecleja() { if (this.inici === null) this.inici = this.temps; this.escrites++; }
  motFet() { so("pop"); }
  liniaFeta() {
    so("pop");
    if (++this.li < this.totes.length) return this.posa(this.totes[this.li]);
    this.tFi = this.temps - this.inici;
    const vel = Math.round(this.velocitat), guanyat = this.velocitat >= this.rival;
    this.punts += Math.round(vel * this.be / (this.be + this.mal) * 5);
    this.avisa(guanyat ? "Has guanyat!" : "Has arribat!");
    this.acaba(true, 1.5, { vel, rival: Math.round(this.rival), guanyat, lletres: this.escrites - 1, tempsLletres: this.tFi });
  }
  pas(dt) {
    if (this.inici !== null) this.tRival += dt;
    this.t10 = (this.t10 || 0) + dt; if (this.t10 > .5) { this.t10 = 0; this.pintaMarcador(); }
  }
  mou(dt) {
    super.mou(dt);
    const lloc = k => SORTIDA + (META - SORTIDA) * Math.min(1, k), ona = this.temps * 2;
    this.x += (lloc(this.escrites / this.total) - this.x) * Math.min(1, dt * 6);
    this.xr = lloc(this.tRival * this.rival / 60 / this.total);
    this.q(".meva").setAttribute("transform", `translate(${this.x} ${532 + Math.sin(ona) * 3}) rotate(${Math.sin(ona * 1.3) * 1.5})`);
    this.q(".rival").setAttribute("transform", `translate(${this.xr} ${388 + Math.sin(ona + 2) * 3})`);
    this.q(".estela").style.opacity = this.objectiu && this.inici !== null ? 1 : 0;
  }
  fitxes() { return [`${this.linies?.length ? "Frase" : "Tram"} <b>${Math.min(this.totes.length, this.li + 1)}</b> de ${this.totes.length}`, `<b>${Math.round(this.velocitat)}</b> pulsacions/min`, `Rival: <b>${Math.round(this.rival)}</b>`]; }
}
