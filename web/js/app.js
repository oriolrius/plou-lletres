import { MONS, LLICONS, llico, titolLlico, nomTecla, oberta, actual, exercicis, barreja } from "./llicons.js";
import { Teclat, cops, explica } from "./teclat.js";
import { so, soActiu, canviaSo, digues, callaVeu } from "./so.js";
import { granota, paisatge, estrella, estrelles, IC, BARRETS, COLORS } from "./dibuixos.js";
import { escolta, compara } from "./entrada.js";
import { Pluja } from "./pluja.js";

const app = document.getElementById("app"), sobre = document.getElementById("sobre");
const $ = (s, e = app) => e.querySelector(s), $$ = (s, e = app) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const META = 10; // minuts al dia
let J = null, neteja = () => {};

async function api(cami, metode = "GET", dades) {
  let r;
  try {
    r = await fetch("api/jugadors" + cami, { method: metode, headers: dades ? { "Content-Type": "application/json" } : {}, body: dades && JSON.stringify(dades) });
  } catch { throw new Error("No puc parlar amb el servidor. Comprova que estigui engegat."); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || "Alguna cosa ha fallat"), { codi: r.status });
  return d;
}
const desa = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* res */ } };
const llegeix = k => { try { return sessionStorage.getItem(k); } catch { return null; } };

function pantalla(html, classe) {
  neteja(); neteja = () => {}; escolta(null); callaVeu(); tancaDialeg();
  app.className = classe; app.innerHTML = html; scrollTo(0, 0);
}
let tornaFocus = null;
function dialeg(html, { esc: enEsc } = {}) {
  tornaFocus = document.activeElement;
  sobre.innerHTML = `<div class="vel"><div class="dialeg" role="dialog" aria-modal="true" tabindex="-1">${html}</div></div>`;
  app.inert = true;
  ($("[data-primer]", sobre) || $(".dialeg", sobre)).focus();
  sobre.onkeydown = e => { if (e.key === "Escape" && enEsc) { e.stopPropagation(); enEsc(); } };
}
function tancaDialeg() { if (!sobre.innerHTML) return; sobre.innerHTML = ""; app.inert = false; tornaFocus?.isConnected && tornaFocus.focus?.(); }
function avisError(e, reintenta) {
  dialeg(`<h2>Ui!</h2><p>${esc(e.message)}</p><div class="botons"><button class="boto" data-primer>Torna-ho a provar</button></div>`);
  $("button", sobre).onclick = () => { tancaDialeg(); reintenta(); };
}
const botoSo = () => `<button class="rodo so" type="button" aria-pressed="${soActiu()}" aria-label="So">${soActiu() ? IC.so : IC.mut}</button>`;
function lligaSo() { $$(".so").forEach(b => { b.onclick = () => { const a = canviaSo(); b.innerHTML = a ? IC.so : IC.mut; b.setAttribute("aria-pressed", a); b.blur(); }; }); }

/* ---------- Qui ets? ---------- */
async function qui() {
  J = null; desa("plou-jugador", null);
  let tots;
  try { tots = await api(""); } catch (e) { return avisError(e, qui); }
  if (!tots.length) return nou(true);
  pantalla(`${paisatge("prat")}<div class="pluja-fons" aria-hidden="true"></div>
    <header class="portada"><h1>Plou lletres</h1><p>Qui juga avui?</p></header>
    <div class="jugadors">${tots.map(j => `<button class="jugador" type="button" data-id="${j.id}">${granota(j)}<b>${esc(j.nom)}</b><span class="compte">${estrella(true)} ${j.estrelles}</span></button>`).join("")}
      <button class="jugador nou" type="button"><span class="mes">${IC.mes}</span><b>Algú nou</b></button></div>`, "qui mon-prat");
  $$(".jugador[data-id]").forEach(b => { b.onclick = () => entra(b.dataset.id); });
  $(".jugador.nou").onclick = () => nou(false);
}
async function entra(id) {
  try { J = await api("/" + id); } catch (e) {
    if (e.codi === 404) return qui();
    return avisError(e, () => entra(id));
  }
  desa("plou-jugador", J.id); mapa();
}
function nou(primer) {
  let color = Object.keys(COLORS)[0];
  pantalla(`${paisatge("prat")}<div class="pluja-fons" aria-hidden="true"></div>
    <form class="targeta crea"><div class="model">${granota({ color }, "content")}</div>
      <div><h1>${primer ? "Benvinguts a Plou lletres!" : "Hola! Com et dius?"}</h1>
      ${primer ? "<p>Aquesta granota caça paraules quan plou. Com et dius?</p>" : ""}
      <label for="nom">El teu nom</label><input id="nom" maxlength="16" autocomplete="off" spellcheck="false" required>
      <fieldset><legend>Color de la granota</legend>${Object.entries(COLORS).map(([c, [h]], i) => `<label class="mostra" style="--c:${h}"><input type="radio" name="color" value="${c}" ${i ? "" : "checked"}><span>${c}</span></label>`).join("")}</fieldset>
      <p class="error" role="alert" hidden></p>
      <div class="botons">${primer ? "" : '<button class="boto suau" type="button">Enrere</button>'}<button class="boto" type="submit">Comença</button></div></div></form>`, "qui mon-prat");
  $("#nom").focus();
  $$("[name=color]").forEach(r => { r.onchange = () => { color = r.value; $(".model").innerHTML = granota({ color }, "content"); }; });
  if (!primer) $(".boto.suau").onclick = qui;
  $("form").onsubmit = async e => {
    e.preventDefault();
    const b = $("[type=submit]"); b.disabled = true;
    try { J = await api("", "POST", { nom: $("#nom").value, color }); desa("plou-jugador", J.id); mapa(); }
    catch (er) { b.disabled = false; const p = $(".error"); p.textContent = er.message; p.hidden = false; }
  };
}

/* ---------- Mapa ---------- */
const total = () => Object.values(J.llicons).reduce((a, l) => a + l.estrelles, 0);
const monFet = m => m.llicons.every(l => J.llicons[l.id]);
function barretObert(b) {
  if (b.id === "cap") return true;
  if (b.estrelles) return total() >= b.estrelles;
  return monFet(MONS.find(m => m.premi === b.id));
}
const minutsAvui = () => Math.floor((J.dies[J.avui] || 0) / 60);

function capcalera(actiu) {
  const m = minutsAvui();
  return `<header class="barra"><button class="jo" type="button" aria-label="Canvia de jugador">${granota(J)}<span><b>${esc(J.nom)}</b><small>Canvia de jugador</small></span></button>
    <nav>${[["mapa", "Mapa"], ["granota", "La meva granota"], ["progres", "Progrés"]].map(([id, t]) => `<button type="button" data-nav="${id}" ${id === actiu ? 'aria-current="page"' : ""}>${t}</button>`).join("")}</nav>
    <div class="dades"><span class="avui" title="Meta d'avui: ${META} minuts"><progress max="${META}" value="${Math.min(META, m)}"></progress>${m >= META ? "Meta d'avui feta!" : `Avui: ${m} de ${META} min`}</span><span class="compte">${estrella(true)} ${total()}</span>${botoSo()}</div></header>`;
}
function lligaBarra() {
  $(".jo").onclick = qui; lligaSo();
  $$("[data-nav]").forEach(b => { b.onclick = { mapa, granota: vestidor, progres }[b.dataset.nav]; });
}
function mapa() {
  const ara = actual(J.llicons);
  pantalla(`${capcalera("mapa")}${MONS.map((m, i) => `<section class="mon mon-${m.id}">${paisatge(m.id)}
      <div class="titol-mon"><h2>${m.nom}</h2><p>${m.fila}</p></div>
      <div class="cami"><svg class="corda" aria-hidden="true"><path/></svg>${m.llicons.map(l => {
        const fet = J.llicons[l.id], ob = oberta(l, J.llicons), es = l.id === ara.id;
        return `<button type="button" class="pas${fet ? " fet" : ""}${es ? " ara" : ""}${l.repas ? " repas" : ""}" data-id="${l.id}" ${ob ? "" : "aria-disabled=\"true\""}>
          ${es ? `<span class="aqui">${granota(J)}</span>` : ""}<span class="pedra">${ob ? esc(titolLlico(l)) : IC.pany}</span>
          ${fet ? estrelles(fet.estrelles) : `<small>${ob ? (es ? "Juga!" : l.repas ? "Ja en saps? Salta aquí" : "Nova") : esc(titolLlico(l))}</small>`}</button>`;
      }).join("")}</div></section>`).join("")}
    <footer class="lliure"><div><h2>Pluja lliure</h2><p>Totes les paraules que ja saps, fins que aguantis.${J.record ? ` El teu rècord: <b>${J.record.toLocaleString("ca")}</b> punts.` : ""}</p></div><button class="boto" type="button">Juga</button></footer>`, "mapa");
  lligaBarra();
  $$(".pas").forEach(b => { b.onclick = () => {
    if (b.getAttribute("aria-disabled")) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); so("wrong"); return; }
    so("click"); fesLlico(llico(b.dataset.id));
  }; });
  const sabudes = LLICONS.filter(l => J.llicons[l.id] && l.id > "1-3");
  const bl = $(".lliure .boto"); bl.disabled = !sabudes.length;
  if (!sabudes.length) $(".lliure p").textContent = "S'obre quan acabis la lliçó A Ñ.";
  bl.onclick = () => lliure(sabudes);
  const cordes = () => $$(".cami").forEach(c => {
    const r = c.getBoundingClientRect();
    const pts = $$(".pedra", c).map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; });
    $("path", c).setAttribute("d", pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], mx = (a + x) / 2; return Math.abs(y - b) > 90 ? `L${x} ${y}` : `C${mx} ${b} ${mx} ${y} ${x} ${y}`; }).join(""));
  });
  cordes(); addEventListener("resize", cordes);
  neteja = () => removeEventListener("resize", cordes);
  $(".pas.ara").focus({ preventScroll: true }); $(".pas.ara").closest(".mon").scrollIntoView({ block: "center" });
}

/* ---------- Vestidor ---------- */
function vestidor() {
  pantalla(`${capcalera("granota")}<div class="vestidor"><div class="model gran">${granota(J, "content")}</div>
    <div class="targeta"><h1>La granota de ${esc(J.nom)}</h1><h2>Color</h2><div class="colors">${Object.entries(COLORS).map(([c, [h]]) => `<button type="button" class="color" style="--c:${h}" data-color="${c}" aria-label="${c}" aria-pressed="${c === J.color}"></button>`).join("")}</div>
    <h2>Barrets</h2><div class="barrets">${BARRETS.map(b => { const ob = barretObert(b); return `<button type="button" class="barret" data-barret="${b.id}" aria-pressed="${b.id === J.barret}" ${ob ? "" : "disabled"}>${granota({ color: J.color, barret: b.id })}<b>${b.nom}</b>${ob ? "" : `<small>${IC.pany}${b.com}</small>`}</button>`; }).join("")}</div></div></div>`, "pagina");
  lligaBarra();
  const canvia = async d => { try { J = await api("/" + J.id, "PATCH", d); so("pop"); vestidor(); } catch (e) { avisError(e, vestidor); } };
  $$("[data-color]").forEach(b => { b.onclick = () => canvia({ color: b.dataset.color }); });
  $$("[data-barret]").forEach(b => { b.onclick = () => canvia({ barret: b.dataset.barret }); });
}

/* ---------- Progrés ---------- */
const pitjors = () => Object.entries(J.paraules).filter(([, [be, mal]]) => mal > 0 && mal / (be + mal) > .2)
  .sort((a, b) => b[1][1] / (b[1][0] + b[1][1]) - a[1][1] / (a[1][0] + a[1][1]) || b[1][1] - a[1][1]).map(([w]) => w);
function progres() {
  const dificils = pitjors().slice(0, 12), t = Object.values(J.tecles).reduce((a, [b, m]) => [a[0] + b, a[1] + m], [0, 0]);
  const prec = t[0] + t[1] ? Math.round(t[0] / (t[0] + t[1]) * 100) : null, r = J.ritme;
  const mitja = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const base = new Date(J.avui + "T12:00:00");
  const dies = Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() - 13 + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; return { d, min: (J.dies[k] || 0) / 60 }; });
  const max = Math.max(META * 1.2, ...dies.map(d => d.min));
  pantalla(`${capcalera("progres")}<div class="progres">
    <section class="targeta"><h2>Com va cada tecla</h2><div class="lloc-teclat"></div><p class="llegenda"><span class="n3">La domines</span><span class="n2">Va bé</span><span class="n1">Cal practicar-la</span><span class="apagada">Encara poc usada</span></p></section>
    <section class="targeta xifres"><h2>Precisió i ritme</h2><div><p><b>${prec === null ? "–" : prec + " %"}</b>tecles encertades</p><p><b>${r.length ? mitja(r.slice(-3)) : "–"}</b>paraules per minut${r.length >= 6 ? `<small>Al principi: ${mitja(r.slice(0, 3))}</small>` : ""}</p></div></section>
    <section class="targeta"><h2>Minuts dels últims 14 dies</h2><div class="barres" style="--meta:${META / max}">${dies.map(({ d, min }) => `<span title="${d.toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long" })}: ${Math.round(min)} min"><i class="${min >= META ? "fet" : ""}" style="height:${min / max * 100}%"></i><small>${d.toLocaleDateString("ca", { weekday: "narrow" })}</small></span>`).join("")}<em>Meta: ${META} min</em></div></section>
    <section class="targeta"><h2>Paraules que costen</h2>${dificils.length ? `<ul class="paraules">${dificils.map(w => `<li>${esc(w)}</li>`).join("")}</ul><button class="boto practica" type="button">Practica-les ara</button>` : "<p>De moment, cap! Quan una paraula se't resisteixi, la trobaràs aquí.</p>"}</section>
    <button class="esborra" type="button">Esborra el jugador ${esc(J.nom)}</button></div>`, "pagina");
  lligaBarra();
  new Teclat($(".lloc-teclat"), { ambMans: false }).mapa(J.tecles);
  if (dificils.length) $(".practica").onclick = () => {
    const mon = MONS[0], extra = barreja(LLICONS.filter(l => J.llicons[l.id] && l.id > "1-3" && !l.pluja).flatMap(l => l.paraules)).slice(0, Math.max(0, 10 - dificils.length));
    const w = [...new Set([...dificils, ...extra])];
    fesLlico({ id: "repas", tecles: [], repas: true, exacte: w.some(x => x !== x.toLowerCase()), titol: "Paraules que costen", mon, paraules: w, pluja: w.flatMap(x => (x.length > 16 ? x.split(" ") : [x])) });
  };
  $(".esborra").onclick = () => {
    dialeg(`<h2>Esborrar ${esc(J.nom)}?</h2><p>Es perdran totes les estrelles i no es podran recuperar. Per confirmar-ho, escriu el nom.</p><input id="conf" aria-label="Nom del jugador" autocomplete="off" data-primer><div class="botons"><button class="boto suau" type="button">No, enrere</button><button class="boto perill" type="button" disabled>Esborra</button></div>`, { esc: tancaDialeg });
    const [no, si] = $$("button", sobre), camp = $("#conf", sobre);
    camp.oninput = () => { si.disabled = camp.value.trim().toLowerCase() !== J.nom.toLowerCase(); };
    no.onclick = tancaDialeg;
    si.onclick = async () => { try { await api("/" + J.id, "DELETE"); qui(); } catch (e) { avisError(e, progres); } };
  };
}

/* ---------- Lliçó ---------- */
const FASES = { teoria: "Dits", tecles: "Tecles", paraules: "Paraules", pluja: "Pluja" };
function fesLlico(l) {
  const fases = l.tecles.length ? ["teoria", "tecles", "paraules", "pluja"] : ["paraules", "pluja"];
  // compte = només paraules i pluja: els exercicis són per aprendre, no puntuen
  const R = { tecles: {}, paraules: {}, be: 0, mal: 0, segons: 0, lletres: 0, tempsEscriu: 0, punts: 0, desat: false };
  let fase = 0, viu = null, tocaPausa = null;
  pantalla(`<header class="cap-llico"><button class="rodo surt" type="button" aria-label="Surt de la lliçó">${IC.surt}</button><h1>${esc(titolLlico(l))}</h1>
    <ol class="fases">${fases.map(f => `<li data-f="${f}">${FASES[f]}</li>`).join("")}</ol>${botoSo()}</header><div class="escena"></div>`, `llico mon-${l.mon.id}`);
  lligaSo();
  const escena = $(".escena");
  const compta = (t, k, be) => { (R[t][k] ||= [0, 0])[be ? 0 : 1]++; };
  const envia = completa => {
    const n = R.be + R.mal;
    return api(`/${J.id}/resultats`, "POST", { llico: l.id, completa, precisio: n ? R.be / n : 0, ppm: R.tempsEscriu ? Math.min(400, R.lletres / 5 / (R.tempsEscriu / 60)) : 0, punts: R.punts, segons: Math.min(14400, R.segons), tecles: R.tecles, paraules: R.paraules });
  };
  const surt = async () => { tancaDialeg(); viu?.tanca?.(); viu = null; if (R.segons > 3 && !R.desat) { R.desat = true; try { J = (await envia(false)).jugador; } catch { /* la pràctica parcial no és crítica */ } } l.id === "repas" ? progres() : mapa(); };
  const pausa = () => {
    if (sobre.innerHTML) return;
    viu?.pausa?.(); callaVeu();
    const continua = () => { tancaDialeg(); viu?.repren?.(); };
    dialeg(`<div class="model">${granota(J)}</div><h2>Pausa</h2><div class="botons"><button class="boto suau" type="button">Surt al mapa</button><button class="boto" type="button" data-primer>Continua</button></div>`, { esc: continua });
    const [a, b] = $$("button", sobre); a.onclick = surt; b.onclick = continua;
  };
  tocaPausa = pausa; $(".surt").onclick = pausa;
  neteja = () => { viu?.tanca?.(); viu = null; };

  const ves = i => {
    viu?.tanca?.(); viu = null; fase = i;
    $$(".fases li").forEach((e, k) => { e.className = k < i ? "fet" : k === i ? "ara" : ""; k === i ? e.setAttribute("aria-current", "step") : e.removeAttribute("aria-current"); });
    ({ teoria, tecles: practicaTecles, paraules, pluja })[fases[i]]();
  };

  function teoria() {
    const passos = l.id === "1-1" ? [null, ...l.tecles] : l.tecles;
    let i = 0, cops3 = 0;
    const pinta = () => {
      const c = passos[i]; cops3 = 0;
      escena.innerHTML = `<div class="explica targeta"><div class="model">${granota(J)}</div><div class="text"></div></div><div class="lloc-teclat"></div>`;
      const tec = new Teclat($(".lloc-teclat"));
      if (c === null) {
        $(".text").innerHTML = `<h2>Primer, posa't bé</h2><ul class="postura"><li>Esquena recta i peus a terra.</li><li>Índex esquerre a la <b>F</b> i índex dret a la <b>J</b>.</li><li>Els altres dits, al costat. Els polzes, a l'espai.</li><li>Mira la pantalla, no els dits!</li></ul><button class="boto" type="button">Ja estic a punt</button>`;
        "asdfjklñ".split("").forEach(k => $(`[data-codi="${cops(k)[0].codi}"]`).classList.add("ara")); $$(".dit").forEach(e => e.classList.add("ara"));
        escolta({ tecla: e => e.key === "Escape" && (tocaPausa(), true) });
        $(".text .boto").onclick = () => { i++; pinta(); }; $(".text .boto").focus();
        return;
      }
      $(".text").innerHTML = `<div class="nova"><span class="tecla-gran">${esc(nomTecla(c))}</span><div><p class="com">${explica(c)}.</p><p>${esc(l.consell)}</p><p class="tres"><span>Prem-la 3 vegades</span><i></i><i></i><i></i></p><p class="pista" aria-live="polite"></p></div></div>`;
      tec.mostra(c); digues(nomTecla(c));
      const reactiva = () => escolta({
        tecla: e => e.key === "Escape" && (tocaPausa(), true),
        maj: on => { if (on && !l.exacte) $(".pista").textContent = "Tens el Bloq Maj encès. Apaga'l!"; },
        morta: () => tec.mostra(c, 1),
        text: s => {
          const { c: ha, be } = compara(s, c, !!l.exacte && c !== c.toLowerCase())[0];
          tec.pica(be ? c : ha, be); tec.mostra(c); compta("tecles", c, be);
          so(be ? "click" : "wrong");
          $(".pista").textContent = be ? "" : pistaDe(c, ha);
          if (!be) return;
          $$(".tres i")[cops3++].className = "ple";
          if (cops3 === 3) { escolta(null); so("pop"); const t = setTimeout(() => { if (viu !== eu) return; i++; if (i < passos.length) pinta(); else ves(fase + 1); }, 550); eu.t = t; }
        },
      });
      const eu = { t: 0, pausa: () => escolta(null), repren: () => { if (cops3 < 3) reactiva(); }, tanca: () => clearTimeout(eu.t) };
      viu?.tanca?.(); viu = eu; reactiva();
    };
    pinta();
  }

  function practicaTecles() {
    viu = practica(escena, { items: exercicis(l), titol: "Escalfem els dits", ajuda: "Sense pressa: aquí no hi ha rellotge ni punts.", exacte: l.exacte, onPausa: tocaPausa,
      onTecla: (c, be) => compta("tecles", c, be), onFi: r => { R.segons += r.segons; ves(fase + 1); }, onTemps: s => { R.segons += s; } });
  }
  function paraules() {
    const items = l.pluja && l.id !== "repas" ? l.paraules : barreja(l.paraules).slice(0, 12);
    R.practicades = items;
    const enganxades = R.enganxades = new Set();
    viu = practica(escena, { items, titol: l.pluja && l.id !== "repas" ? "Escriu les frases" : "Escriu les paraules", ajuda: "Després plouran aquestes mateixes!", exacte: l.exacte, parla: l.id > "1-3", repeteix: true, onPausa: tocaPausa,
      onTecla: (c, be, w) => { compta("tecles", c, be); be ? R.be++ : R.mal++; if (!be) enganxades.add(w); },
      onItem: (w, net) => compta("paraules", w, net),
      onTemps: s => { R.segons += s; },
      onFi: r => { R.segons += r.segons; R.lletres += r.lletres; R.tempsEscriu += r.segons; ves(fase + 1); } });
  }
  function pluja(fre = 1) {
    escena.innerHTML = `<div class="abans targeta"><div class="model">${granota(J, "content")}</div><div><h2>Ara plou!</h2><p>Escriu cada paraula abans que toqui a terra. La granota se la menjarà.</p><button class="boto" type="button">Som-hi!</button></div></div>`;
    escolta({ tecla: e => e.key === "Escape" && (tocaPausa(), true) });
    const comenca = () => {
      const ritme = (R.tempsEscriu ? R.lletres / R.tempsEscriu : 1.2) * fre;
      const plou = l.pluja || R.practicades, trossos = [...R.enganxades].filter(w => plou.includes(w));
      const p = viu = new Pluja(escena, { paraules: plou, dificils: trossos, mon: l.mon.id, jugador: J, ritme, exacte: l.exacte, onPausa: tocaPausa,
        onTecla: (c, be, w) => { if (c) compta("tecles", c, be); if (w && !be) compta("paraules", w, false); },
        onFi: r => {
          R.segons += r.segons; R.be += r.be; R.mal += r.mal; R.punts = Math.max(R.punts, r.punts); p.tanca(); viu = null;
          if (r.guanya) return premi(r);
          dialeg(`<div class="model">${granota(J)}</div><h2>Quin xàfec!</h2><p>Has caçat ${r.cacades} ${r.cacades === 1 ? "paraula" : "paraules"}. Ara plourà una mica més a poc a poc.</p><div class="botons"><button class="boto suau" type="button">Repassa les paraules</button><button class="boto" type="button" data-primer>Torna-hi</button></div>`);
          const [a, b] = $$("button", sobre); a.onclick = () => { tancaDialeg(); ves(fase - 1); }; b.onclick = () => { tancaDialeg(); fre *= .8; comenca(); };
        } });
    };
    $(".abans .boto").onclick = comenca; $(".abans .boto").focus();
  }
  async function premi(r) {
    const abans = new Set(BARRETS.filter(barretObert).map(b => b.id)), n = R.be + R.mal, prec = Math.round(R.be / n * 100);
    let res;
    try { res = await envia(true); } catch (e) { return avisError(e, () => premi(r)); }
    R.desat = true; J = res.jugador;
    const barret = BARRETS.find(b => barretObert(b) && !abans.has(b.id)), e = res.estrelles;
    const seg = LLICONS[LLICONS.findIndex(x => x.id === l.id) + 1];
    const frase = l.id === "repas" ? "Has repassat les difícils!" : e === 3 ? "Perfecte!" : e === 2 ? "Molt bé!" : "Ho has aconseguit!";
    const consell = l.id === "repas" ? "Aquestes paraules ja no et faran por." : e === 3 ? "Has escrit gairebé sense errors." : `Per a ${e + 1} estrelles, arriba al ${e === 2 ? 95 : 85} % d'encerts. Més a poc a poc, surt millor.`;
    pantalla(`${paisatge(l.mon.id)}<div class="targeta premi"><div class="model gran">${granota(J, "content")}</div><h1>${frase}</h1>
      ${l.id === "repas" ? "" : `<div class="tres-estrelles">${[1, 2, 3].map(i => `<span style="--i:${i}">${estrella(i <= e)}</span>`).join("")}</div>`}<p>${consell}</p>
      <dl><div><dt>Encerts</dt><dd>${prec} %</dd></div><div><dt>Paraules caçades</dt><dd>${r.cacades}</dd></div><div><dt>Més seguides</dt><dd>${r.ratxa}</dd></div><div><dt>Punts</dt><dd>${r.punts.toLocaleString("ca")}</dd></div></dl>
      ${barret ? `<div class="regal">${granota({ color: J.color, barret: barret.id })}<p><b>Nou per a la granota: ${barret.nom}!</b></p><button class="boto suau posa" type="button">Posa-li</button></div>` : ""}
      <div class="botons"><button class="boto suau torna" type="button">Torna-hi</button><button class="boto suau alMapa" type="button">Mapa</button>${seg && l.id !== "repas" ? `<button class="boto seg" type="button">Següent: ${esc(titolLlico(seg))}</button>` : ""}</div></div>`, `final mon-${l.mon.id}`);
    so("newBest", .2);
    $(".torna").onclick = () => fesLlico(l); $(".alMapa").onclick = mapa;
    if ($(".seg")) $(".seg").onclick = () => fesLlico(seg);
    ($(".seg") || $(".alMapa")).focus();
    if (barret) $(".posa").onclick = async ev => { ev.target.disabled = true; try { J = await api("/" + J.id, "PATCH", { barret: barret.id }); $(".model.gran").innerHTML = granota(J, "content"); ev.target.textContent = "Posat!"; so("pop"); } catch { ev.target.disabled = false; } };
  }
  ves(0);
}

function pistaDe(esperat, ha) {
  if (/^[`´^¨]$/.test(ha)) return "";
  const seq = cops(esperat);
  if (seq?.length === 2 && ha.toLowerCase() === esperat.normalize("NFD")[0].toLowerCase()) return "Primer l'accent, després la lletra.";
  if (ha !== esperat && ha.toLowerCase() === esperat.toLowerCase()) return esperat === esperat.toLowerCase() ? "Aquesta va en minúscula." : "Aquesta va en majúscula: aguanta la tecla Majúscules.";
  return `Busca ${nomTecla(esperat)}: ${explica(esperat).replace(/<\/?b>/g, "")}.`;
}

/* Pràctica guiada: un text cada vegada, sense rellotge. L'error no avança i les paraules fallades tornen al final. */
function practica(el, { items, titol, ajuda, exacte, parla, repeteix, onTecla, onItem, onFi, onTemps, onPausa }) {
  const cua = [...items], repetides = new Set();
  let i = 0, pos = 0, errors = 0, seguits = 0, segons = 0, lletres = 0, darrera = 0, fi = false;
  el.innerHTML = `<div class="feina"><p class="titol-fase"><b>${titol}</b> ${ajuda}</p><div class="paper"><div class="text-gran"></div></div><p class="pista" aria-live="polite"></p><progress class="avanc" max="1" value="0" aria-label="Progrés"></progress></div><div class="lloc-teclat"></div>`;
  const q = s => el.querySelector(s), tec = new Teclat(q(".lloc-teclat"));
  const pinta = () => {
    const w = cua[i];
    q(".text-gran").classList.toggle("llarg", w.length > 16);
    // Les lletres d'una paraula van juntes perquè el salt de línia només caigui als espais.
    let k = 0;
    q(".text-gran").innerHTML = w.split(/( )/).map(t => `<span class="mot">${[...t].map(c => { const s = k++; return `<span class="ll${s < pos ? " fet" : s === pos ? " ara" : ""}${c === " " ? " esp" : ""}">${esc(c)}</span>`; }).join("")}</span>`).join("");
    tec.mostra(w[pos]); q(".avanc").value = (i + pos / w.length) / cua.length;
  };
  const comenca = () => { pos = 0; errors = 0; seguits = 0; const t = q(".text-gran"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = ""; pinta(); if (parla) digues(cua[i]); };
  const rep = {
    tecla: e => e.key === "Escape" && (onPausa(), true),
    morta: () => tec.mostra(cua[i][pos], 1),
    maj: on => { if (on && !exacte) q(".pista").textContent = "Tens el Bloq Maj encès. Apaga'l!"; },
    text: s => {
      const ara = performance.now();
      if (darrera) segons += Math.min(4, (ara - darrera) / 1000);
      darrera = ara;
      for (const { c, be } of compara(s, cua[i].slice(pos), exacte)) {
        const w = cua[i], esp = w[pos];
        onTecla(esp, be, w); tec.pica(be ? esp : c, be); so(be ? "click" : "wrong");
        if (!be) { errors++; seguits++; pinta(); const e = q(".ll.ara"); e.classList.add("mal"); if (seguits >= 2 || cops(esp)?.length === 2) q(".pista").textContent = pistaDe(esp, c); return; }
        seguits = 0; q(".pista").textContent = ""; pos++; lletres++;
        if (pos < w.length) { pinta(); continue; }
        onItem?.(w, errors === 0); so("pop");
        if (repeteix && errors && !repetides.has(w)) { repetides.add(w); cua.push(w); }
        if (++i >= cua.length) { fi = true; escolta(null); q(".avanc").value = 1; onFi({ segons, lletres }); return; }
        comenca(); return;
      }
    },
  };
  comenca(); escolta(rep);
  return { pausa: () => { darrera = 0; escolta(null); }, repren: () => { if (!fi) escolta(rep); }, tanca: () => { if (!fi) onTemps?.(segons); fi = true; escolta(null); } };
}

/* ---------- Pluja lliure ---------- */
function lliure(sabudes) {
  const mots = sabudes.flatMap(l => l.pluja || l.paraules), exacte = sabudes.some(l => l.exacte), mon = sabudes[sabudes.length - 1].mon.id;
  const T = {}, P = {}, record = J.record;
  let p;
  pantalla(`<header class="cap-llico"><button class="rodo surt" type="button" aria-label="Pausa">${IC.surt}</button><h1>Pluja lliure</h1>${botoSo()}</header><div class="escena"></div>`, `llico mon-${mon}`);
  lligaSo();
  const envia = r => api(`/${J.id}/resultats`, "POST", { llico: "lliure", completa: true, precisio: r.be + r.mal ? r.be / (r.be + r.mal) : 0, ppm: 0, punts: r.punts, segons: Math.min(14400, r.segons), tecles: T, paraules: P });
  const pausa = () => {
    if (sobre.innerHTML) return;
    p.pausa();
    const continua = () => { tancaDialeg(); p.repren(); };
    dialeg(`<div class="model">${granota(J)}</div><h2>Pausa</h2><div class="botons"><button class="boto suau" type="button">Acaba aquí</button><button class="boto" type="button" data-primer>Continua</button></div>`, { esc: continua });
    const [a, b] = $$("button", sobre); b.onclick = continua;
    a.onclick = () => { tancaDialeg(); fi({ punts: p.punts, be: p.be, mal: p.mal, segons: p.temps, cacades: p.cacades, ratxa: p.millorRatxa }); };
  };
  const fi = async r => {
    p.tanca();
    try { J = (await envia(r)).jugador; } catch (e) { return avisError(e, () => fi(r)); }
    const nou = r.punts > record;
    pantalla(`${paisatge(mon)}<div class="targeta premi"><div class="model gran">${granota(J, "content")}</div><h1>${nou ? "Rècord nou!" : "Bona cacera!"}</h1><p>${nou ? "Has superat la teva millor pluja." : `El teu rècord: ${J.record.toLocaleString("ca")} punts.`}</p>
      <dl><div><dt>Punts</dt><dd>${r.punts.toLocaleString("ca")}</dd></div><div><dt>Paraules caçades</dt><dd>${r.cacades}</dd></div><div><dt>Més seguides</dt><dd>${r.ratxa}</dd></div></dl>
      <div class="botons"><button class="boto suau alMapa" type="button">Mapa</button><button class="boto torna" type="button">Torna-hi</button></div></div>`, `final mon-${mon}`);
    if (nou) so("newBest", .2);
    $(".alMapa").onclick = mapa; $(".torna").onclick = () => lliure(sabudes); $(".torna").focus();
  };
  $(".surt").onclick = pausa;
  const ritme = J.ritme.length ? J.ritme.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, J.ritme.length) * 5 / 60 : 1.2;
  p = new Pluja($(".escena"), { paraules: mots, dificils: pitjors(), mon, jugador: J, ritme, exacte, onades: 0, onPausa: pausa, onFi: fi,
    onTecla: (c, be, w) => { if (c) (T[c] ||= [0, 0])[be ? 0 : 1]++; if (w && !be) (P[w] ||= [0, 0])[1]++; } });
  neteja = () => p.tanca();
}

const recordat = llegeix("plou-jugador");
recordat ? entra(recordat) : qui();
