// La pluja de paraules. Mecànica basada en Keyfall (MIT, vegeu LICENSE).
import { so } from "./so.js";
import { granota, paisatge, IC } from "./dibuixos.js";
import { barreja } from "./llicons.js";
import { escolta, compara } from "./entrada.js";

const TAU = Math.PI * 2, TERRA = 58, COLORS = ["#FFC933", "#4FA9E0", "#6CC04A", "#F27BA5"];
const calma = matchMedia("(prefers-reduced-motion: reduce)");

export class Pluja {
  // ritme: lletres per segon que el jugador ha fet a la pràctica. onades: 0 = infinites.
  constructor(el, { paraules, dificils = [], mon, jugador, ritme, exacte = false, onades = 3, onTecla, onFi, onPausa }) {
    Object.assign(this, { el, mon, exacte, onades, onTecla, onFi, onPausa });
    this.bossa = [...new Set(paraules)]; this.dificils = dificils.filter(w => this.bossa.includes(w));
    this.cua = []; this.ritme = Math.min(9, Math.max(.7, ritme));
    el.innerHTML = `<div class="pluja mon-${mon}">${paisatge(mon)}<div class="heroi">${granota(jugador)}</div><canvas aria-hidden="true"></canvas>
      <div class="marcador"><span class="fitxa"><b data-m="punts">0</b> punts</span><span class="fitxa" data-m="ratxa" hidden></span><span class="fitxa vides" data-m="vides"></span></div>
      <p class="avis" aria-live="polite" hidden></p></div>`;
    this.arrel = el.firstElementChild; this.cv = el.querySelector("canvas"); this.ctx = this.cv.getContext("2d");
    this.heroi = el.querySelector(".heroi");
    this.reset();
    this.ro = new ResizeObserver(() => this.mida()); this.ro.observe(this.arrel); this.mida();
    this.perdFocus = () => this.estat === "juga" && this.onPausa();
    window.addEventListener("blur", this.perdFocus);
    this.gotes = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), v: .5 + Math.random() * .5 }));
    this.novaOnada(); this.repren();
    this.darrer = performance.now();
    const volta = t => { this.raf = requestAnimationFrame(volta); this.pas(Math.min(.05, (t - this.darrer) / 1000)); this.darrer = t; this.pinta(t / 1000); };
    this.raf = requestAnimationFrame(volta);
  }
  reset() {
    Object.assign(this, { estat: "juga", mots: [], parts: [], cercles: [], textos: [], llengua: null, objectiu: null, onada: 0, vides: 3, punts: 0, ratxa: 0, millorRatxa: 0, be: 0, mal: 0, cacades: 0, temps: 0, fre: 1, sacseja: 0 });
    this.pintaMarcador();
  }
  mida() {
    const d = Math.min(devicePixelRatio || 1, 2);
    this.W = this.arrel.clientWidth; this.H = this.arrel.clientHeight;
    this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d);
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    this.mots.forEach(m => { this.mesura(m); m.x = this.dins(m.x, m); });
  }
  lletra() { return this.W < 560 ? 19 : 25; }
  mesura(m) { this.ctx.font = `700 ${this.lletra()}px Andika`; m.mig = this.ctx.measureText(m.text).width / 2 + 18; }
  dins(x, m) { return Math.min(Math.max(x, m.mig + 10), Math.max(m.mig + 10, this.W - m.mig - 10)); }
  boca() { return { x: this.W / 2, y: this.H - 72 }; }

  novaOnada() {
    this.onada++; this.falten = 4 + Math.min(6, this.onada); this.espera = 1.6;
    this.avisa(this.onades ? (this.onada === this.onades ? "Última onada!" : `Onada ${this.onada}`) : `Nivell ${this.onada}`);
  }
  avisa(t) {
    const a = this.el.querySelector(".avis");
    a.textContent = t; a.hidden = false; a.style.animation = "none"; void a.offsetWidth; a.style.animation = "";
    clearTimeout(this.tAvis); this.tAvis = setTimeout(() => { a.hidden = true; }, 1500);
  }
  tria() {
    if (!this.cua.length) this.cua = barreja([...this.bossa, ...this.dificils]);
    const vives = this.mots.filter(m => !m.cacat), inicial = new Set(vives.map(m => m.text[0]));
    let i = this.cua.findIndex(w => !inicial.has(w[0]));
    if (i < 0) i = this.cua.findIndex(w => !vives.some(m => m.text === w));
    return this.cua.splice(Math.max(0, i), 1)[0];
  }
  neix() {
    const m = { text: this.tria(), fet: 0, y: -24, cop: 0, err: 0 };
    this.mesura(m);
    let millor = -1;
    for (let i = 0; i < 10; i++) {
      const x = this.dins(Math.random() * this.W, m);
      const lluny = this.mots.filter(o => o.y < 130).reduce((a, o) => Math.min(a, Math.abs(o.x - x) - o.mig - m.mig), 1e9);
      if (lluny > millor || i === 0) { millor = lluny; m.x = x; }
    }
    // Temps de caiguda i cadència surten del ritme real de cada nen, no d'una velocitat fixa.
    const acc = Math.pow(.9, Math.min(this.onada, 12) - 1), escriu = m.text.length / this.ritme;
    m.v = (this.H - TERRA + 24) / (Math.max(6.5, escriu * 3 + 5) * acc * this.fre);
    this.espera = Math.max(1.1, (escriu + 1) * 1.3) * acc * this.fre;
    this.mots.push(m); this.falten--;
  }

  text(s) {
    if (this.estat !== "juga") return;
    let o = this.objectiu;
    if (!o) {
      const cand = this.mots.filter(m => !m.cacat && compara(s, m.text, this.exacte)[0].be);
      if (!cand.length) {
        if (this.mots.some(m => !m.cacat)) this.falla(null, s);
        return;
      }
      o = this.objectiu = cand.reduce((a, b) => (b.y > a.y ? b : a));
    }
    for (const { c, be } of compara(s, o.text.slice(o.fet), this.exacte)) {
      const esperat = o.text[o.fet];
      if (!be) { this.falla(o, c); return; }
      o.fet++; o.cop = 26; this.be++; this.onTecla(esperat, true); so("click");
      this.esquitx(o.x - o.mig + 18 + this.ctx.measureText(o.text.slice(0, o.fet)).width, o.y, 3, 70);
      if (o.fet === o.text.length) { this.caca(o); return; }
    }
  }
  falla(o) {
    this.mal++; this.ratxa = 0; so("wrong");
    if (o) { o.err = .35; this.onTecla(o.text[o.fet], false, o.text); }
    else { this.heroi.classList.remove("no"); void this.heroi.offsetWidth; this.heroi.classList.add("no"); }
    this.pintaMarcador();
  }
  caca(o) {
    o.cacat = true; this.objectiu = null; this.cacades++; this.ratxa++;
    this.millorRatxa = Math.max(this.millorRatxa, this.ratxa);
    const bonus = Math.min(5, 1 + Math.floor(this.ratxa / 5)), punts = o.text.length * 10 * bonus;
    this.punts += punts; o.punts = punts;
    this.llengua = { o, t: 0 };
    this.heroi.classList.add("menja"); clearTimeout(this.tMenja);
    this.tMenja = setTimeout(() => this.heroi.classList.remove("menja"), 320);
    so("pop");
    if (this.ratxa % 5 === 0) this.avisa(`${this.ratxa} seguides!`);
    this.pintaMarcador();
  }
  esquitx(x, y, n, v = 200, colors = COLORS) {
    if (calma.matches) n = Math.min(n, 4);
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = v * (.3 + Math.random() * .7); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, vida: .4 + Math.random() * .4, r: 2 + Math.random() * 3, c: colors[i % colors.length] }); }
  }
  pintaMarcador() {
    const q = n => this.el.querySelector(`[data-m="${n}"]`);
    if (!q("punts")) return;
    q("punts").textContent = this.punts.toLocaleString("ca");
    q("ratxa").hidden = this.ratxa < 3; q("ratxa").innerHTML = `<b>${this.ratxa}</b> seguides`;
    q("vides").innerHTML = [0, 1, 2].map(i => IC.cor(i < this.vides)).join(""); q("vides").setAttribute("aria-label", `${this.vides} vides`);
  }

  pas(dt) {
    if (this.estat !== "juga") return;
    this.temps += dt;
    this.sacseja = Math.max(0, this.sacseja - dt * 30);
    if (this.falten > 0) { this.espera -= dt; if (this.espera <= 0 || (!this.mots.length && this.temps > 2 && this.espera > .6)) this.espera <= 0 ? this.neix() : (this.espera = .6); }
    else if (!this.mots.length) {
      if (this.onades && this.onada >= this.onades) return this.acaba(true);
      this.novaOnada();
    }
    const terra = this.H - TERRA;
    for (const m of this.mots) {
      m.err = Math.max(0, m.err - dt); m.cop = Math.max(0, m.cop - dt * 80);
      if (m.cacat) continue;
      m.y += (m.v - m.cop) * dt;
      if (m.y > terra - 14) {
        m.mort = true; this.vides--; this.ratxa = 0; this.fre *= 1.15; this.sacseja = calma.matches ? 0 : 8;
        if (this.objectiu === m) this.objectiu = null;
        this.onTecla(null, false, m.text);
        so("lifeLost"); this.esquitx(m.x, terra, 24, 190, ["#4FA9E0", "#8FD0F2", "#fff"]);
        this.cercles.push({ x: m.x, y: terra + 14, t: 0 }); this.pintaMarcador();
        if (this.vides <= 0) { this.mots = []; return this.acaba(false); }
      }
    }
    if (this.llengua) {
      const l = this.llengua, b = this.boca(); l.t += dt / .24;
      if (l.t > .5) { const k = Math.min(1, (l.t - .5) * 2); l.o.x += (b.x - l.o.x) * k; l.o.y += (b.y - l.o.y) * k; l.o.mida = 1 - k * .9; }
      if (l.t >= 1) { this.llengua = null; }
    }
    for (const m of this.mots) if (m.cacat && this.llengua?.o !== m && !m.mort) {
      m.mort = true; const b = this.boca();
      this.esquitx(b.x, b.y, 14); this.textos.push({ x: b.x, y: b.y - 70, t: "+" + m.punts, vida: 1 });
    }
    this.mots = this.mots.filter(m => !m.mort);
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vida -= dt; }
    this.parts = this.parts.filter(p => p.vida > 0);
    for (const c of this.cercles) c.t += dt; this.cercles = this.cercles.filter(c => c.t < .9);
    for (const t of this.textos) { t.y -= 40 * dt; t.vida -= dt; } this.textos = this.textos.filter(t => t.vida > 0);
    const ull = this.objectiu || this.mots[0], b = this.boca();
    const a = ull ? Math.atan2(ull.y - b.y, ull.x - b.x) : -Math.PI / 2;
    this.heroi.style.setProperty("--ux", `${Math.cos(a) * 6}px`); this.heroi.style.setProperty("--uy", `${Math.sin(a) * 6}px`);
  }
  acaba(guanya) {
    this.estat = "fi"; escolta(null);
    this.tFi = setTimeout(() => this.onFi(this.resultat(guanya)), guanya ? 700 : 500);
  }
  resultat(guanya = false) { return { guanya, punts: this.punts, be: this.be, mal: this.mal, segons: this.temps, cacades: this.cacades, ratxa: this.millorRatxa }; }
  pausa() { if (this.estat === "juga") { this.estat = "pausa"; escolta(null); } }
  repren() { if (this.estat === "pausa" || this.temps === 0) { this.estat = "juga"; escolta({ text: s => this.text(s), tecla: e => e.key === "Escape" && (this.onPausa(), true) }); } }
  tanca() { cancelAnimationFrame(this.raf); this.ro.disconnect(); clearTimeout(this.tFi); clearTimeout(this.tAvis); clearTimeout(this.tMenja); window.removeEventListener("blur", this.perdFocus); escolta(null); }

  pinta(t) {
    const x = this.ctx, { W, H } = this;
    x.clearRect(0, 0, W, H); x.save();
    if (this.sacseja) x.translate((Math.random() - .5) * this.sacseja, (Math.random() - .5) * this.sacseja);
    x.strokeStyle = this.mon === "poble" ? "rgba(255,255,255,.25)" : "rgba(40,110,150,.22)"; x.lineWidth = 2; x.lineCap = "round"; x.beginPath();
    for (const g of this.gotes) { const y = calma.matches ? g.y * H : (g.y * H + t * 340 * g.v) % (H - 30), px = g.x * W; x.moveTo(px, y); x.lineTo(px - 2, y + 13 * g.v); }
    x.stroke();
    for (const c of this.cercles) { x.strokeStyle = `rgba(255,255,255,${.9 - c.t})`; x.lineWidth = 4; x.beginPath(); x.ellipse(c.x, c.y, 20 + c.t * 90, 6 + c.t * 22, 0, 0, TAU); x.stroke(); }
    const ordre = [...this.mots].sort((a, b) => (a === this.objectiu) - (b === this.objectiu));
    if (this.llengua) {
      const b = this.boca(), l = this.llengua, k = Math.min(1, l.t * 2), fx = b.x + (l.o.x - b.x) * k, fy = b.y + (l.o.y - b.y) * k;
      x.strokeStyle = "#173642"; x.lineWidth = 17; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(fx, fy); x.stroke();
      x.strokeStyle = "#FF6F85"; x.lineWidth = 11; x.stroke();
      x.fillStyle = "#FF6F85"; x.beginPath(); x.arc(fx, fy, 11, 0, TAU); x.fill();
    }
    for (const m of ordre) this.pintaMot(m, m === this.objectiu);
    for (const p of this.parts) { x.globalAlpha = Math.min(1, p.vida * 3); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); }
    x.textAlign = "center";
    for (const s of this.textos) { x.globalAlpha = Math.min(1, s.vida * 2); x.font = "700 28px Fredoka"; x.lineWidth = 6; x.lineJoin = "round"; x.strokeStyle = "#fff"; x.strokeText(s.t, s.x, s.y); x.fillStyle = "#173642"; x.fillText(s.t, s.x, s.y); }
    x.restore(); x.globalAlpha = 1;
  }
  pintaMot(m, viu) {
    const x = this.ctx, mida = this.lletra(), h = mida * .95;
    x.save(); x.translate(m.x + (m.err ? Math.sin(m.err * 60) * 5 : 0), m.y); x.scale(m.mida ?? 1, m.mida ?? 1);
    // Gota: càpsula amb punxa a dalt
    x.beginPath(); x.moveTo(-14, -h + 1); x.quadraticCurveTo(-3, -h - 3, 0, -h - 15); x.quadraticCurveTo(3, -h - 3, 14, -h + 1);
    x.lineTo(m.mig - h, -h); x.arc(m.mig - h, 0, h, -Math.PI / 2, Math.PI / 2); x.lineTo(-m.mig + h, h); x.arc(-m.mig + h, 0, h, Math.PI / 2, Math.PI * 1.5); x.closePath();
    x.fillStyle = m.err ? "#FFE1DC" : "#fff"; x.fill();
    x.lineWidth = viu ? 5 : 3; x.strokeStyle = m.err ? "#D8412F" : viu ? "#FFB400" : "#4FA9E0"; x.stroke();
    x.font = `700 ${mida}px Andika`; x.textBaseline = "middle"; x.textAlign = "left";
    const fet = m.text.slice(0, m.fet), queda = m.text.slice(m.fet), ini = -m.mig + 18;
    x.fillStyle = "#8DB78A"; x.fillText(fet, ini, 2);
    x.fillStyle = "#173642"; x.fillText(queda, ini + x.measureText(fet).width, 2);
    x.restore();
  }
}
