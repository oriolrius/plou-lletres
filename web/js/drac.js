// El drac: cada frase acabada a temps atura el foc. Quan es cansa, treu roses.
import { JocPaper, TINTA, dreta, fons } from "./joc.js";
import { so } from "./so.js";

const PELL = { prat: ["#4FA85A", "#2F7A44"], muntanya: ["#6F86D6", "#4A5FA8"], mar: ["#2FA7A0", "#1C7A78"], castell: ["#4FA85A", "#2F7A44"], poble: ["#A57BE0", "#7B52B8"], bosc: ["#8A9A3B", "#5F6D22"], riu: ["#4FA9E0", "#2F7FB3"], cel: ["#E07AA0", "#B34E76"] };
const TERRES = { prat: "#6DBB55", muntanya: "#5F78B8", mar: "#F0D38C", castell: "#A2603F", poble: "#2B6B5B", bosc: "#3F7A45", riu: "#6DBB55", cel: "#8E86C9" };
const drac = ([v, f]) => `<g stroke="${TINTA}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M1190 540Q1330 560 1335 450Q1337 400 1300 380L1340 372L1330 330Q1390 400 1366 500Q1330 625 1180 600Z" fill="${v}"/>
  <path d="M985 590V640H1050V595ZM1130 595V640H1195V575Z" fill="${f}"/>
  <path class="ala" d="M1090 400Q1080 210 1290 180Q1250 230 1290 265Q1230 270 1240 320Q1190 320 1180 400ZM1120 380Q1150 300 1290 265" fill="#F2A25C"/>
  <ellipse cx="1090" cy="490" rx="150" ry="118" fill="${v}"/><path d="M985 480Q900 420 905 330L985 300Q1000 390 1080 400Z" fill="${v}"/>
  <path d="M975 520Q1010 430 1095 430Q1150 520 1090 603Q1010 600 975 520Z" fill="#F6E3A1"/><path d="M985 495Q1060 475 1118 490M978 530Q1060 515 1124 530M1000 565Q1060 555 1112 568" fill="none" stroke-width="4"/>
  <path d="M985 300L1012 280L1000 325L1034 325L1012 362L1050 372L1034 400" fill="#E4483B"/><path d="M960 225L985 160L1000 235ZM905 218L912 150L945 220Z" fill="#F6E3A1"/>
  <path d="M1000 250Q1010 335 930 345Q830 350 795 315Q780 285 815 270Q850 262 870 235Q940 190 1000 250Z" fill="${v}"/>
  <path d="M800 312Q860 330 925 300" fill="none"/><path d="M835 319l8 16l10-14M870 318l8 16l10-18" fill="#fff" stroke-width="4"/>
  <circle cx="918" cy="250" r="22" fill="#fff"/><circle cx="911" cy="252" r="10" fill="${TINTA}" stroke="none"/><path class="cella" d="M890 222L940 232" fill="none" stroke-width="8"/><circle cx="820" cy="288" r="5" fill="${TINTA}" stroke="none"/></g>`;
const FOC = `<path d="M110-48Q30-78-20-28Q-100-33-120 22Q-60 12-50 52Q10 62 30 12Q80 17 110-48Z" fill="#F2602B" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M70-38Q20-48-5-8Q-50-8-65 14Q-20 12-10 30Q20 22 30-6Q60-8 70-38Z" fill="#FFD23F"/>`;
const rosa = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0V44M0 22q14-10 18 2q-10 8-18-2" fill="#3C8A44" stroke="#2F6B36" stroke-width="4"/><circle r="17" fill="#D9342B" stroke="${TINTA}" stroke-width="3"/><path d="M-8-2q8-10 14 0q-2 10-10 6q-6-6 2-8" fill="none" stroke="#8E1F18" stroke-width="3"/></g>`;

export class Drac extends JocPaper {
  get nom() { return "drac"; }
  get ambPaper() { return "baix"; }
  munta() {
    this.svg.innerHTML = `${fons(this.mon, 400, 230)}<path d="M-1500 600Q683 575 2900 600V1500H-1500Z" fill="${TERRES[this.mon]}"/>
      <g class="bestia">${drac(PELL[this.mon])}</g><g class="heroi-drac">${dreta(330, 610, 190, this.jugador)}</g>
      <g class="escut"><path d="M385 470Q440 480 485 455Q500 560 440 610Q385 565 385 470Z" fill="#FFC933" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round"/><path d="M405 474V575M427 477V600M449 473V600M470 464V565" stroke="#D9342B" stroke-width="8"/></g>
      <g class="foc">${FOC}</g><g class="roses"></g>
      <rect x="433" y="82" width="500" height="26" rx="13" fill="#fff"/><rect class="energia" x="433" y="82" width="500" height="26" rx="13" fill="#E4483B"/><text x="683" y="138" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="20" class="sobre-cel">Força del drac</text>`;
    this.foc = this.q(".foc"); this.atacs = this.llarg ? 6 : 5; this.fets = 0; this.ronda = 1; this.atac();
  }
  atac() {
    this.volant = false; this.carrega = 0; const l = this.ferLinia();
    this.durada = (l.join("").length / this.ritme * 1.9 + 6) * (this.llarg ? Math.max(.5, Math.pow(.85, this.ronda - 1)) : 1) / this.fre;
    this.posa(l); this.pintaMarcador();
  }
  situaFoc(x, y, m, a = 0) { this.foc.setAttribute("transform", `translate(${x} ${y}) scale(${m}) rotate(${a})`); }
  pas(dt) {
    if (this.volant) return;
    this.carrega += dt / this.durada;
    const m = .15 + Math.min(1, this.carrega) * .85;
    this.situaFoc(770 - m * 100, 330 + Math.sin(this.temps * 14) * 4 * this.carrega, m);
    this.arrel.classList.toggle("perill-foc", this.carrega > .75);
    if (this.carrega >= 1) this.crema();
  }
  error(o, c) { super.error(o, c); this.carrega = Math.min(.99, this.carrega + .03); }
  vola(x, y, fi) { this.volant = true; const m = .15 + Math.min(1, this.carrega) * .85, x0 = 770 - m * 100; this.arrel.classList.remove("perill-foc"); this.anima(.35, k => this.situaFoc(x0 + (x - x0) * k, 330 + (y - 330) * k, m), fi); }
  crema() {
    // La frase no es perd: es continua pel mateix lloc.
    this.vola(330, 500, () => {
      this.situaFoc(0, 0, 0); this.sacseja(this.q(".heroi-drac"));
      if (this.perdVida()) return;
      this.avisa("Ai, que crema!"); this.carrega = 0; this.volant = false;
    });
  }
  motFet() { so("pop"); }
  liniaFeta() {
    if (this.liniaNeta) this.punts += 50;
    this.fets++; so("pop");
    this.q(".energia").setAttribute("width", 500 * (1 - this.fets / this.atacs));
    const final = this.fets >= this.atacs;
    this.vola(450, 520, () => { this.situaFoc(0, 0, 0); this.sacseja(this.q(".escut")); this.sacseja(this.q(".bestia")); if (final) this.floreix(); else if (this.estat === "juga") this.atac(); });
    if (final && !this.llarg) this.acaba(true, 2.6);
  }
  floreix() {
    this.avisa(this.llarg ? "Torna, i més enfadat!" : "El drac treu roses!"); so("newBest"); this.q(".bestia").classList.add("content");
    const g = this.q(".roses"), n = 14; g.innerHTML = Array.from({ length: n }, () => `<g>${rosa(0, 0, Math.random() * 80 - 40)}</g>`).join("");
    [...g.children].forEach((e, i) => { const x = 180 + i * 42, y = 560 + (i % 3) * 14; this.anima(.6 + i * .05, k => e.setAttribute("transform", `translate(${790 + (x - 790) * k} ${310 + (y - 310) * k - Math.sin(k * Math.PI) * 130})`)); });
    if (this.llarg) this.anima(1.8, () => {}, () => { if (this.estat !== "juga") return; g.innerHTML = ""; this.q(".bestia").classList.remove("content"); this.fets = 0; this.ronda++; this.q(".energia").setAttribute("width", 500); this.atac(); });
  }
  fitxes() { return [`Atac <b>${Math.min(this.atacs, this.fets + 1)}</b> de ${this.atacs}`, this.llarg && this.ronda > 1 && `Drac <b>${this.ronda}</b>`, `<b>${this.punts.toLocaleString("ca")}</b> punts`]; }
}
