// Sons fets al navegador amb Web Audio. El sintetitzador ve de Keyfall (MIT, vegeu LICENSE).
const LEVEL = 0.36;
let ac = null, sfx = null, actiu = true;
try { actiu = localStorage.getItem("plou-so") !== "no"; } catch { /* sense emmagatzematge */ }
const darrer = {};

function makeSounds() {
  const sr = ac.sampleRate;
  const rand = (a, b) => a + Math.random() * (b - a);
  const out = ac.createGain(), bus = ac.createGain(), drive = ac.createGain(), shaper = ac.createWaveShaper();
  const send = ac.createGain(), room = ac.createConvolver();

  /* Gentle saturation: quiet sounds pass unchanged and loud peaks are rounded off instead of clipped. */
  const curve = new Float32Array(2048);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh((i / (curve.length - 1) * 2 - 1) * 2);
  shaper.curve = curve;
  shaper.oversample = "2x";
  drive.gain.value = 0.5;

  /* A small stereo room: decaying noise, different in each ear. */
  const ir = ac.createBuffer(2, Math.round(sr * 0.7), sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / sr / 0.11);
  }
  room.buffer = ir;
  send.gain.value = 1.1;

  const noise = ac.createBuffer(1, sr, sr), nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  bus.connect(drive).connect(shaper).connect(out);
  bus.connect(send).connect(room).connect(out);
  out.gain.value = LEVEL;
  out.connect(ac.destination);

  const env = (g, at, peak, attack, tau, hold = 0) => {
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.setTargetAtTime(0, at + attack + hold, tau);
    return at + attack + hold + tau * 8;
  };
  const filter = (node, [type, freq, q = 0.707]) => {
    const f = ac.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    node.connect(f);
    return f;
  };
  const tone = ({ at, freq, to, glide = 0.05, type = "sine", peak, attack = 0.002, hold = 0, tau, lowpass }) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + glide);
    const end = env(g, at, peak, attack, tau, hold);
    (lowpass ? filter(o, ["lowpass", lowpass]) : o).connect(g).connect(bus);
    o.start(at); o.stop(end);
  };
  const hiss = ({ at, peak, attack = 0.0005, tau, shape }) => {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = noise;
    const end = env(g, at, peak, attack, tau);
    filter(s, shape).connect(g).connect(bus);
    s.start(at, Math.random() * 0.5); s.stop(end);
  };

  return {
    out,
    /* Marimba suau per a l'orquestra. */
    nota: (at, freq) => {
      tone({ at, freq, peak: 0.5, attack: 0.004, hold: 0.03, tau: 0.16 });
      tone({ at, freq: freq * 4, peak: 0.1, attack: 0.001, tau: 0.03 });
      hiss({ at, peak: 0.05, tau: 0.004, shape: ["bandpass", 1800, 1] });
    },
    /* A 150 Hz thump, a tick whose pitch changes on every press, and a snap of high noise. */
    click: at => {
      const tick = rand(1700, 2300);
      tone({ at, freq: 150, peak: 0.36, attack: 0.0005, hold: 0.005, tau: 0.015 });
      tone({ at, freq: tick, to: tick * 0.95, glide: 0.03, peak: 0.22, attack: 0.001, tau: 0.007 });
      hiss({ at, peak: 0.65, tau: 0.0025, shape: ["highpass", 2500] });
    },
    /* Built like the click, but low and dull with a quick downward bend. */
    wrong: at => {
      tone({ at, freq: 240, to: 150, glide: 0.09, type: "triangle", peak: 0.3, attack: 0.003, tau: 0.04, lowpass: 1000 });
      tone({ at, freq: 110, peak: 0.28, tau: 0.025 });
      hiss({ at, peak: 0.09, tau: 0.003, shape: ["lowpass", 1500] });
    },
    /* A rising pop with a small sparkle on two notes of the chime. */
    pop: at => {
      const k = rand(0.97, 1.03);
      tone({ at, freq: 420 * k, to: 1100 * k, glide: 0.035, peak: 0.6, attack: 0.001, tau: 0.02 });
      hiss({ at, peak: 0.42, tau: 0.003, shape: ["bandpass", 3000 * k, 1] });
      tone({ at: at + 0.015, freq: 1567.98, peak: 0.14, tau: 0.08 });
      tone({ at: at + 0.015, freq: 2349.32, peak: 0.1, tau: 0.07 });
    },
    /* A soft tone falling an octave over a low thud. */
    lifeLost: at => {
      tone({ at, freq: 440, to: 220, glide: 0.4, type: "triangle", peak: 0.21, attack: 0.01, hold: 0.1, tau: 0.15, lowpass: 1400 });
      tone({ at, freq: 95, to: 55, glide: 0.15, peak: 0.31, attack: 0.003, tau: 0.06 });
      hiss({ at, peak: 0.1, tau: 0.03, shape: ["lowpass", 400] });
    },
    /* C5 E5 G5 D6, each a pair of tones 2.8 Hz apart whose beating makes the shimmer. */
    newBest: at => {
      for (const f of [523.25, 659.26, 783.99, 1174.66]) for (const d of [-1.4, 1.4]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f + d;
        g.gain.setValueAtTime(0, at);
        g.gain.setTargetAtTime(0.186, at, 0.01);
        g.gain.setTargetAtTime(0, at + 0.045, 0.42);
        g.gain.setValueAtTime(0.186 * Math.exp(-(1.2 - 0.045) / 0.42), at + 1.2);
        g.gain.linearRampToValueAtTime(0, at + 1.55);
        o.connect(g).connect(bus);
        o.start(at); o.stop(at + 1.6);
      }
    }
  };
}

function audio() {
  if (sfx === null) {
    try { ac = new AudioContext(); sfx = makeSounds(); } catch { sfx = false; }
  }
  if (sfx && ac.state !== "running") ac.resume().catch(() => {});
  return sfx;
}
export function so(nom, retard = 0) {
  if (!actiu || !audio()) return;
  const ara = performance.now();
  if (nom in darrer && ara - darrer[nom] < 30) return;
  darrer[nom] = ara;
  sfx[nom](ac.currentTime + retard);
}
export function sonaNota(freq) { if (actiu && audio()) sfx.nota(ac.currentTime, freq); }
export const soActiu = () => actiu;
export function canviaSo() {
  actiu = !actiu;
  try { localStorage.setItem("plou-so", actiu ? "si" : "no"); } catch { /* sense emmagatzematge */ }
  if (sfx) sfx.out.gain.setTargetAtTime(actiu ? LEVEL : 0, ac.currentTime, 0.015);
  if (actiu) so("click"); else callaVeu();
  return actiu;
}

// Veu: només si l'ordinador té una veu catalana instal·lada.
const veus = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []);
veus();
export function digues(text) {
  const veu = veus().find(v => /^ca\b/i.test(v.lang));
  if (!actiu || !veu) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = veu; u.lang = veu.lang; u.rate = .9;
  speechSynthesis.speak(u);
}
export function callaVeu() { window.speechSynthesis?.cancel(); }
