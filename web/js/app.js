import { MONS, LLICONS, llico, titolLlico, nomTecla, oberta, actual, exercicis, barreja, saber, curts, ronda, ES_MOT } from "./llicons.js";
import { Teclat, cops, explica } from "./teclat.js";
import { so, soActiu, canviaSo, digues, callaVeu } from "./so.js";
import { granota, paisatge, estrella, estrelles, IC, BARRETS, COLORS } from "./dibuixos.js";
import { escolta, compara } from "./entrada.js";
import { JOCS, NOMS, possibles, toca } from "./jocs.js";

const app = document.getElementById("app"), sobre = document.getElementById("sobre");
const $ = (s, e = app) => e.querySelector(s), $$ = (s, e = app) => [...e.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const META = 15; // minuts al dia
const OBJECTIU = 200; // pulsacions per minut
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
const monFet = m => m.llicons.some(l => l.repas && J.llicons[l.id]);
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
    <div class="dades"><button class="avui" type="button" title="Entrenament del dia: ${META} minuts amb el que més et costa" ${Object.keys(J.llicons).length ? "" : "disabled"}><b>Entrena</b><progress max="${META}" value="${Math.min(META, m)}" aria-hidden="true"></progress><small>${m >= META ? "Meta d'avui feta!" : `Avui: ${m} de ${META} min`}</small></button><span class="compte">${estrella(true)} ${total()}</span>${botoSo()}</div></header>`;
}
function lligaBarra() {
  $(".jo").onclick = qui; lligaSo(); $(".avui").onclick = () => entrena();
  $$("[data-nav]").forEach(b => { b.onclick = { mapa, granota: vestidor, progres }[b.dataset.nav]; });
}
const grups = m => m.llicons.reduce((a, l) => { l.part ? a[a.length - 1].push(l) : a.push([l]); return a; }, []);
const cartes = noms => noms.map(n => `<button type="button" class="carta" data-joc="${n}"><b>${JOCS[n].nom}</b><span>${JOCS[n].que}</span>${J.jocs[n]?.record ? `<small>Rècord: ${J.jocs[n].record.toLocaleString("ca")}</small>` : ""}</button>`).join("");
function materialLliure() {
  const s = saber(J.llicons), mots = [...new Set([...s.mots, ...s.curts])], ultima = LLICONS.filter(l => J.llicons[l.id]).pop();
  return { mots: mots.length >= 12 ? mots : [...new Set(LLICONS.filter(l => J.llicons[l.id]).flatMap(l => l.paraules))], linies: s.frases.length ? s.frases : null, reals: mots.length >= 12, exacte: s.exacte, mon: ultima.mon.id };
}
function possiblesLliure() {
  const m = materialLliure();
  // L'orquestra només pot fer servir lletres d'una sola pulsació.
  return NOMS.filter(n => n === "drac" || possibles({ ...m, mots: n === "orquestra" ? senzills(m.mots) : m.mots }).includes(n));
}
const senzills = mots => mots.filter(w => /^[a-zñç]+$/.test(w));
function mapa() {
  const ara = actual(J.llicons), sap = Object.keys(J.llicons).length > 0;
  pantalla(`${capcalera("mapa")}${MONS.map((m, i) => `<section class="mon mon-${m.id}">${paisatge(m.id)}
      <div class="titol-mon"><h2>${m.nom}</h2><p>${m.fila}</p></div>
      <div class="cami"><svg class="corda" aria-hidden="true"><path/></svg>${grups(m).map(g => {
        const seg = g.find(l => l.id === ara.id) || g.find(l => !J.llicons[l.id] && oberta(l, J.llicons)) || g[0];
        const ob = oberta(g[0], J.llicons), es = g.some(l => l.id === ara.id), fet = g.every(l => J.llicons[l.id]), un = g[0], sol = g.length === 1, nota = J.llicons[un.id];
        return `<div class="pas${fet ? " fet" : ""}${es ? " ara" : ""}${un.repas ? " repas" : ""}">${es ? `<span class="aqui">${granota(J)}</span>` : ""}
          <button type="button" class="pedra" data-obre="${seg.id}" ${ob ? "" : 'aria-disabled="true"'} aria-label="${esc(titolLlico(seg))}${ob ? "" : ", tancada"}">${ob ? esc(un.titolGrup) : IC.pany}</button>
          ${sol ? (nota ? estrelles(nota.estrelles) : `<small>${ob ? (es ? "Juga!" : un.repas ? "Ja en saps? Salta aquí" : "Nova") : esc(un.titolGrup)}</small>`)
            : ob ? `<div class="parts">${g.map((l, i) => { const f = J.llicons[l.id], o = oberta(l, J.llicons); return `<button type="button" class="part${f ? " fet" : ""}${l.id === ara.id ? " ara" : ""}" data-id="${l.id}" title="${esc(l.nomPart)}" aria-label="${esc(titolLlico(l))}${f ? `: ${f.estrelles} de 3 estrelles` : o ? "" : ", tancada"}" ${o ? "" : 'aria-disabled="true"'}>${f ? `${f.estrelles}${estrella(true)}` : i + 1}</button>`; }).join("")}</div>` : `<small>${esc(un.titolGrup)}</small>`}</div>`;
      }).join("")}</div></section>`).join("")}
    <footer class="sala"><h2>Sala de jocs</h2><p>${sap ? "Juga amb tot el que ja saps, fins que aguantis." : "S'obre quan acabis la primera lliçó."}</p><div class="cartes">${sap ? cartes(possiblesLliure()) : ""}</div></footer>`, "mapa");
  lligaBarra();
  $$(".pedra, .part").forEach(b => { b.onclick = () => {
    if (b.getAttribute("aria-disabled")) { const e = b.closest(".pas"); e.classList.remove("no"); void e.offsetWidth; e.classList.add("no"); so("wrong"); return; }
    so("click"); fesLlico(llico(b.dataset.id || b.dataset.obre));
  }; });
  $$(".carta").forEach(b => { b.onclick = () => { so("click"); jugaSol(b.dataset.joc, materialLliure(), mapa); }; });
  const cordes = () => $$(".cami").forEach(c => {
    const r = c.getBoundingClientRect();
    const pts = $$(".pedra", c).map(e => { const q = e.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; });
    $("path", c).setAttribute("d", pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1], mx = (a + x) / 2; return Math.abs(y - b) > 90 ? `L${x} ${y}` : `C${mx} ${b} ${mx} ${y} ${x} ${y}`; }).join(""));
  });
  cordes(); addEventListener("resize", cordes);
  neteja = () => removeEventListener("resize", cordes);
  $(".pas.ara .pedra").focus({ preventScroll: true }); $(".pas.ara").closest(".mon").scrollIntoView({ block: "center" });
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
const pitjors = () => Object.entries(J.paraules).filter(([w, [be, mal]]) => ES_MOT.has(w) && mal > 0 && mal / (be + mal) > .2)
  .sort((a, b) => b[1][1] / (b[1][0] + b[1][1]) - a[1][1] / (a[1][0] + a[1][1]) || b[1][1] - a[1][1]).map(([w]) => w);
// Mitjana mòbil de les últimes sessions, amb la ratlla de l'objectiu.
function grafic(r) {
  if (r.length < 4) return "";
  const u = r.slice(-60), m = u.map((_, i) => { const t = u.slice(Math.max(0, i - 2), i + 1); return t.reduce((a, b) => a + b, 0) / t.length; });
  const max = Math.max(OBJECTIU * 1.1, ...m), y = v => 100 - v / max * 96, pts = m.map((v, i) => `${(i / (m.length - 1) * 300).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return `<figure class="grafic"><svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="Pulsacions per minut de les últimes ${u.length} sessions"><path d="M0 ${y(OBJECTIU)}H300" class="fita"/><polyline points="${pts}"/></svg><figcaption>Últimes ${u.length} sessions. Ratlla de dalt: ${OBJECTIU} pulsacions.</figcaption></figure>`;
}
function progres() {
  const dificils = pitjors().slice(0, 12), t = Object.values(J.tecles).reduce((a, [b, m]) => [a[0] + b, a[1] + m], [0, 0]);
  const prec = t[0] + t[1] ? Math.round(t[0] / (t[0] + t[1]) * 100) : null, r = J.ritme.map(x => x * 5);
  const mitja = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  const base = new Date(J.avui + "T12:00:00");
  const dies = Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() - 13 + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; return { d, min: (J.dies[k] || 0) / 60 }; });
  const max = Math.max(META * 1.2, ...dies.map(d => d.min));
  pantalla(`${capcalera("progres")}<div class="progres">
    <section class="targeta"><h2>Com va cada tecla</h2><div class="lloc-teclat"></div><p class="llegenda"><span class="n3">La domines</span><span class="n2">Va bé</span><span class="n1">Cal practicar-la</span><span class="apagada">Encara poc usada</span></p></section>
    <section class="targeta xifres"><h2>Precisió i ritme</h2><div><p><b>${prec === null ? "–" : prec + " %"}</b>tecles encertades</p><p><b>${r.length ? mitja(r.slice(-3)) : "–"}</b>pulsacions per minut${r.length >= 6 ? `<small>Al principi: ${mitja(r.slice(0, 3))}</small>` : ""}</p></div>${grafic(r)}
      <h3>Medalles de velocitat</h3><p class="medalles">${[60, 80, 100, 120, 140, 160, 180, 200].map(n => `<span class="medalla${J.medalles.includes(n) ? " guanyada" : ""}" title="${J.medalles.includes(n) ? "Guanyada!" : `Fes ${n} pulsacions per minut al món El cel, amb un 90 % d'encerts`}">${n}</span>`).join("")}</p></section>
    <section class="targeta"><h2>Minuts dels últims 14 dies</h2><div class="barres" style="--meta:${META / max}">${dies.map(({ d, min }) => `<span title="${d.toLocaleDateString("ca", { weekday: "long", day: "numeric", month: "long" })}: ${Math.round(min)} min"><i class="${min >= META ? "fet" : ""}" style="height:${min / max * 100}%"></i><small>${d.toLocaleDateString("ca", { weekday: "narrow" })}</small></span>`).join("")}<em>Meta: ${META} min</em></div></section>
    <section class="targeta"><h2>Paraules que costen</h2>${dificils.length ? `<ul class="paraules">${dificils.map(w => `<li>${esc(w)}</li>`).join("")}</ul><button class="boto practica" type="button">Practica-les ara</button>` : "<p>De moment, cap! Quan una paraula se't resisteixi, la trobaràs aquí.</p>"}</section>
    <button class="esborra" type="button">Esborra el jugador ${esc(J.nom)}</button></div>`, "pagina");
  lligaBarra();
  new Teclat($(".lloc-teclat"), { ambMans: false }).mapa(J.tecles);
  if (dificils.length) $(".practica").onclick = () => {
    const extra = barreja(saber(J.llicons).mots).slice(0, Math.max(0, 10 - dificils.length));
    const w = [...new Set([...dificils, ...extra])], frases = w.filter(x => x.includes(" "));
    fesLlico({ id: "repas", tecles: [], exacte: w.some(x => x !== x.toLowerCase()), titol: "Paraules que costen", mon: MONS[0], mots: true, paraules: w, pluja: w.flatMap(x => (x.includes(" ") ? curts({ frases: true, paraules: [x] }) : [x])), liniesDe: frases.length > 2 ? frases : null });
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
const SENSE_ESTRELLES = ["repas", "dia"];
// Paraules i frases amb què es juga en una lliçó.
const materialDe = (l, practicades) => ({ mots: l.pluja || l.curts || (l.frases ? curts(l) : practicades || l.paraules), linies: l.liniesDe || (l.frases ? l.paraules : null), ordre: l.ordre, reals: l.mots, repas: l.repas && l.id !== "dia", vel: l.vel, exacte: l.exacte, mon: l.mon.id });
// L'entrenament del dia: rondes curtes fins a la meta, i més si en vol.
function entrena() { so("click"); fesLlico({ ...ronda(J), mon: LLICONS.filter(l => J.llicons[l.id]).pop().mon }); }
function fesLlico(l) {
  const fases = [...(l.tecles.length ? ["teoria"] : []), ...(l.tecles.length || l.escalfa ? ["tecles"] : []), "paraules", "joc"];
  const joc = toca(possibles(materialDe(l)), J.jocs), FASES = { teoria: "Dits", tecles: "Tecles", paraules: l.frases ? "Frases" : l.mots ? "Paraules" : "Combinacions", joc: JOCS[joc].nom };
  // compte = només paraules i pluja: els exercicis són per aprendre, no puntuen
  const R = { tecles: {}, paraules: {}, be: 0, mal: 0, segons: 0, lletres: 0, tempsEscriu: 0, punts: 0, vel: 0, desat: false };
  let fase = 0, viu = null, tocaPausa = null;
  pantalla(`<header class="cap-llico"><button class="rodo surt" type="button" aria-label="Surt de la lliçó">${IC.surt}</button><h1>${esc(titolLlico(l))}</h1>
    <ol class="fases">${fases.map(f => `<li data-f="${f}">${FASES[f]}</li>`).join("")}</ol>${botoSo()}</header><div class="escena"></div>`, `llico mon-${l.mon.id}`);
  lligaSo();
  const escena = $(".escena");
  const compta = (t, k, be) => { (R[t][k] ||= [0, 0])[be ? 0 : 1]++; };
  const envia = completa => {
    const n = R.be + R.mal;
    return api(`/${J.id}/resultats`, "POST", { llico: l.id, completa, precisio: n ? R.be / n : 0, ppm: R.tempsEscriu ? Math.min(400, R.lletres / 5 / (R.tempsEscriu / 60)) : 0, punts: R.punts, segons: Math.min(14400, R.segons), tecles: R.tecles, paraules: R.paraules, joc: completa ? joc : null, vel: Math.min(2000, R.vel) });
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
    ({ teoria, tecles: practicaTecles, paraules, joc: juga })[fases[i]]();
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
    viu = practica(escena, { items: l.escalfa || exercicis(l), titol: "Escalfem els dits", ajuda: "Sense pressa: aquí no hi ha rellotge ni punts.", exacte: l.exacte, onPausa: tocaPausa,
      onTecla: (c, be) => compta("tecles", c, be), onFi: r => { R.segons += r.segons; ves(fase + 1); }, onTemps: s => { R.segons += s; } });
  }
  function paraules() {
    const items = l.frases || l.id === "dia" ? l.paraules : barreja(l.paraules).slice(0, 14);
    R.practicades = items;
    viu = practica(escena, { items, titol: l.frases ? (l.ordre ? "Escriu el conte" : "Escriu les frases") : l.mots ? "Escriu les paraules" : "Escriu les combinacions", ajuda: l.vel ? `Prepara't: després cal anar a ${l.vel}.` : l.tecles.length || !l.consell ? `Després, ${JOCS[joc].nom}!` : esc(l.consell), exacte: l.exacte, parla: l.mots, repeteix: !l.ordre, onPausa: tocaPausa,
      onTecla: (c, be, w) => { compta("tecles", c, be); be ? R.be++ : R.mal++; },
      onItem: (w, net) => compta("paraules", w, net),
      onTemps: s => { R.segons += s; },
      onFi: r => { R.segons += r.segons; R.lletres += r.lletres; R.tempsEscriu += r.segons; ves(fase + 1); } });
  }
  function juga() {
    const ritme = R.tempsEscriu ? R.lletres / R.tempsEscriu : 1.2;
    jugaJoc(escena, { joc, material: materialDe(l, R.practicades), ritme, onPausa: tocaPausa, viuAra: v => { viu = v; },
      onTecla: (c, be, w) => { if (c) compta("tecles", c, be); if (w && !be) compta("paraules", w, false); },
      onPart: r => { R.segons += r.segons; R.be += r.be; R.mal += r.mal; R.punts = Math.max(R.punts, r.punts); R.vel = Math.max(R.vel, r.vel || 0); },
      onGuanya: r => {
        // Als graons de velocitat compta el que s'ha fet a la regata, no la pràctica.
        if (l.vel && r.lletres) { R.lletres = r.lletres; R.tempsEscriu = r.tempsLletres; R.be = r.be; R.mal = r.mal; }
        premi(r);
      }, enrere: ["Repassa les paraules", () => ves(fase - 1)] });
  }
  async function premi(r) {
    const abans = new Set(BARRETS.filter(barretObert).map(b => b.id)), medallesAbans = J.medalles, n = R.be + R.mal, prec = Math.round(R.be / n * 100);
    let res;
    try { res = await envia(true); } catch (e) { return avisError(e, () => premi(r)); }
    R.desat = true; J = res.jugador;
    const barret = BARRETS.find(b => barretObert(b) && !abans.has(b.id)), e = res.estrelles;
    const compta3 = !SENSE_ESTRELLES.includes(l.id), seg = compta3 && LLICONS[LLICONS.findIndex(x => x.id === l.id) + 1];
    const medalla = J.medalles.filter(m => !medallesAbans.includes(m)).pop(), m = minutsAvui(), altres = possibles({ ...materialDe(l, R.practicades), repas: false, vel: null }).filter(n => n !== joc);
    const frase = l.id === "repas" ? "Has repassat les difícils!" : l.id === "dia" ? (m >= META ? "Entrenament fet!" : "Bona ronda!") : e === 3 ? "Perfecte!" : e === 2 ? "Molt bé!" : "Ho has aconseguit!";
    const consell = l.id === "repas" ? "Aquestes paraules ja no et faran por." : l.id === "dia" ? (m >= META ? `Avui has practicat ${m} minuts. Fins demà!` : `Avui portes ${m} de ${META} minuts.`) : l.vel && !medalla && r.vel < l.vel ? `Has anat a ${r.vel} pulsacions per minut. Per a la medalla, arriba a ${l.vel}.` : l.vel && prec < 90 && !medalla ? "Has anat de pressa, però per a la medalla cal un 90 % d'encerts." : e === 3 ? "Has escrit gairebé sense errors." : `Per a ${e + 1} estrelles, arriba al ${e === 2 ? 95 : 85} % d'encerts. Més a poc a poc, surt millor.`;
    pantalla(`${paisatge(l.mon.id)}<div class="targeta premi"><div class="model gran">${granota(J, "content")}</div><h1>${frase}</h1>
      ${!compta3 ? "" : `<div class="tres-estrelles">${[1, 2, 3].map(i => `<span style="--i:${i}">${estrella(i <= e)}</span>`).join("")}</div>`}<p>${consell}</p>
      <dl><div><dt>Encerts</dt><dd>${prec} %</dd></div>${dadesJoc(joc, r)}<div><dt>Punts</dt><dd>${r.punts.toLocaleString("ca")}</dd></div></dl>
      ${barret ? `<div class="regal">${granota({ color: J.color, barret: barret.id })}<p><b>Nou per a la granota: ${barret.nom}!</b></p><button class="boto suau posa" type="button">Posa-li</button></div>` : ""}
      ${medalla ? `<div class="regal"><span class="medalla guanyada">${medalla}</span><p><b>Medalla de ${medalla} pulsacions per minut!</b></p></div>` : ""}
      <div class="botons"><button class="boto suau alMapa" type="button">Mapa</button><button class="boto suau torna" type="button">Torna-hi</button>${altres.length ? '<button class="boto suau altre" type="button">Un altre joc</button>' : ""}${seg ? `<button class="boto seg" type="button">Següent: ${esc(titolLlico(seg))}</button>` : l.id === "dia" ? '<button class="boto seg" type="button">Una altra ronda</button>' : ""}</div></div>`, `final mon-${l.mon.id}`);
    so("newBest", .2);
    $(".torna").onclick = () => (l.id === "dia" ? entrena() : fesLlico(l)); $(".alMapa").onclick = mapa;
    if ($(".altre")) $(".altre").onclick = () => triaJoc(altres, materialDe(l, R.practicades));
    if (l.id === "dia") $(".torna").remove();
    if ($(".seg")) $(".seg").onclick = () => (l.id === "dia" ? entrena() : fesLlico(seg));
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

/* ---------- Jocs ---------- */
const dadesJoc = (joc, r) => (joc === "regata"
  ? `<div><dt>Pulsacions/min</dt><dd>${r.vel}</dd></div><div><dt>${r.guanyat ? "Has guanyat a" : "Rival"}</dt><dd>${r.rival}</dd></div>`
  : `<div><dt>${joc === "orquestra" ? "Notes" : joc === "pluja" ? "Paraules caçades" : "Paraules"}</dt><dd>${r.cacades}</dd></div><div><dt>Més seguides</dt><dd>${r.ratxa}</dd></div>`);

// Explica el joc, el posa en marxa i, si es perd, deixa tornar-hi més a poc a poc.
function jugaJoc(escena, { joc, material: m, ritme, llarg = false, onPausa, viuAra, onTecla, onPart, onGuanya, enrere }) {
  const D = JOCS[joc]; let fre = 1;
  escena.innerHTML = `<div class="abans targeta"><div class="model">${granota(J, "content")}</div><div><h2>${D.nom}</h2><p>${m.vel ? `La barca grisa va a ${m.vel} pulsacions per minut. Atrapa-la, però sense errors!` : D.com}</p><button class="boto" type="button">${D.boto}</button></div></div>`;
  escolta({ tecla: e => e.key === "Escape" && (onPausa(), true) });
  const comenca = () => {
    const mots = joc === "orquestra" ? senzills(m.mots) : m.mots;
    const opcions = { mon: m.mon, jugador: J, exacte: m.exacte, onTecla, onPausa,
      onFi: r => {
        p.tanca(); viuAra(null); onPart?.(r);
        if (r.guanya || llarg) return onGuanya(r);
        dialeg(`<div class="model">${granota(J)}</div><h2>Gairebé!</h2><p>${D.perd}</p><div class="botons"><button class="boto suau" type="button">${enrere[0]}</button><button class="boto" type="button" data-primer>Torna-hi</button></div>`);
        const [a, b] = $$("button", sobre); a.onclick = () => { tancaDialeg(); enrere[1](); }; b.onclick = () => { tancaDialeg(); fre *= .8; comenca(); };
      } };
    const p = joc === "pluja" ? new D.classe(escena, { ...opcions, paraules: mots, ritme: ritme * fre, onades: llarg ? 0 : 3, dificils: pitjors() })
      : new D.classe(escena, { ...opcions, mots, linies: m.linies, ordre: m.ordre && !llarg, vel: m.vel, marca: J.regata, ritme, fre, llarg });
    viuAra(p);
  };
  $(".abans .boto").onclick = comenca; $(".abans .boto").focus();
}
function triaJoc(noms, material) {
  dialeg(`<h2>A què vols jugar?</h2><div class="cartes">${cartes(noms)}</div><div class="botons"><button class="boto suau" type="button">Enrere</button></div>`, { esc: tancaDialeg });
  $$(".carta", sobre).forEach(b => { b.onclick = () => { tancaDialeg(); jugaSol(b.dataset.joc, material, mapa); }; });
  $(".boto.suau", sobre).onclick = tancaDialeg;
}
// Partida de la sala de jocs: no dona estrelles, però sí rècords i minuts d'entrenament.
function jugaSol(joc, material, enrere) {
  const T = {}, P = {}, record = J.jocs[joc]?.record || 0, D = JOCS[joc];
  let p = null, desat = false;
  pantalla(`<header class="cap-llico"><button class="rodo surt" type="button" aria-label="Pausa">${IC.surt}</button><h1>${D.nom}</h1>${botoSo()}</header><div class="escena"></div>`, `llico mon-${material.mon}`);
  lligaSo();
  const envia = r => api(`/${J.id}/resultats`, "POST", { llico: "lliure", completa: true, precisio: r.be + r.mal ? r.be / (r.be + r.mal) : 0, ppm: 0, punts: r.punts, segons: Math.min(14400, r.segons), tecles: T, paraules: P, joc, vel: Math.min(2000, r.vel || 0) });
  const pausa = () => {
    if (sobre.innerHTML) return;
    p?.pausa();
    const continua = () => { tancaDialeg(); p?.repren(); };
    dialeg(`<div class="model">${granota(J)}</div><h2>Pausa</h2><div class="botons"><button class="boto suau" type="button">Acaba aquí</button><button class="boto" type="button" data-primer>Continua</button></div>`, { esc: continua });
    const [a, b] = $$("button", sobre); b.onclick = continua;
    // La regata a mitges no té marca: es surt sense desar rècord.
    a.onclick = () => { tancaDialeg(); const r = p?.resultat(); p?.tanca(); p = null; r && r.be && joc !== "regata" ? fi(r) : enrere(); };
  };
  const fi = async r => {
    if (desat) return;
    try { J = (await envia(r)).jugador; desat = true; } catch (e) { return avisError(e, () => fi(r)); }
    const nou = r.punts > record;
    pantalla(`${paisatge(material.mon)}<div class="targeta premi"><div class="model gran">${granota(J, "content")}</div><h1>${nou ? "Rècord nou!" : "Bona partida!"}</h1><p>${nou ? `És la teva millor partida de ${D.nom}.` : `El teu rècord: ${J.jocs[joc].record.toLocaleString("ca")} punts.`}</p>
      <dl><div><dt>Punts</dt><dd>${r.punts.toLocaleString("ca")}</dd></div>${dadesJoc(joc, r)}</dl>
      <div class="botons"><button class="boto suau alMapa" type="button">Mapa</button><button class="boto suau altre" type="button">Un altre joc</button><button class="boto torna" type="button">Torna-hi</button></div></div>`, `final mon-${material.mon}`);
    if (nou) so("newBest", .2);
    $(".alMapa").onclick = mapa; $(".altre").onclick = () => triaJoc(possiblesLliure(), materialLliure()); $(".torna").onclick = () => jugaSol(joc, material, enrere); $(".torna").focus();
  };
  $(".surt").onclick = pausa;
  const u = J.ritme.slice(-3), ritme = u.length ? u.reduce((a, b) => a + b, 0) / u.length * 5 / 60 : 1.2;
  jugaJoc($(".escena"), { joc, material: { ...material, vel: null }, ritme, llarg: true, onPausa: pausa, viuAra: v => { p = v; }, onGuanya: fi,
    onTecla: (c, be, w) => { if (c) (T[c] ||= [0, 0])[be ? 0 : 1]++; if (w && !be) (P[w] ||= [0, 0])[1]++; } });
  neteja = () => p?.tanca();
}

const recordat = llegeix("plou-jugador");
recordat ? entra(recordat) : qui();
