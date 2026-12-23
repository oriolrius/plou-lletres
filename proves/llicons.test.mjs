import test from "node:test";
import assert from "node:assert/strict";
import { MONS, LLICONS, exercicis, oberta, actual, curts, ronda, saber, titolLlico } from "../web/js/llicons.js";
import { MOTS } from "../web/js/mots.js";
import { cops } from "../web/js/teclat.js";

test("cada text només fa servir tecles ja apreses i existents", () => {
  const sap = new Set();
  let maj = false;
  for (const l of LLICONS) {
    l.tecles.forEach(c => sap.add(c));
    if (l.id === "4-4") maj = true;
    const textos = [...l.paraules, ...curts(l), ...(l.tecles.length ? exercicis(l) : [])];
    assert.ok(new Set(curts(l)).size >= 9, `${l.id}: poques paraules per a la pluja`);
    assert.equal(new Set(l.paraules).size, l.paraules.length, `${l.id}: paraula repetida`);
    for (const t of textos) for (const c of t) {
      assert.ok(sap.has(c) || (maj && sap.has(c.toLowerCase())), `${l.id}: «${c}» de «${t}» encara no s'ha après`);
      assert.ok(cops(c), `«${c}» no és al teclat`);
    }
    for (const c of l.tecles) assert.ok(textos.join("").includes(c), `${l.id}: «${c}» no es practica`);
  }
});

test("l'ordre s'obre amb estrelles i els repassos permeten saltar", () => {
  assert.equal(oberta(LLICONS[0], {}), true);
  assert.equal(oberta(LLICONS[1], {}), false);
  assert.equal(oberta(LLICONS[1], { "1-1": {} }), true);
  assert.equal(oberta(LLICONS.find(l => l.id === "2-1"), { "1-6": {} }), true);
  assert.equal(actual({}).id, "1-1");
  assert.equal(actual({ "1-6": { estrelles: 1 } }).id, "2-1");
});

test("els identificadors de la v0.1.0 continuen existint i cap no es repeteix", () => {
  const ids = LLICONS.map(l => l.id), vells = [6, 6, 5, 6, 5].flatMap((n, m) => Array.from({ length: n }, (_, i) => `${m + 1}-${i + 1}`));
  for (const id of vells) assert.ok(ids.includes(id), id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9-]{1,20}$/);
  assert.ok(LLICONS.length >= 100);
  assert.equal(new Set(LLICONS.map(titolLlico).filter(t => t !== "Repàs")).size, LLICONS.filter(l => titolLlico(l) !== "Repàs").length, "títols repetits");
});

test("qui venia de la v0.1.0 no perd cap lliçó oberta", () => {
  const fetes = { "1-1": { estrelles: 3 }, "1-2": { estrelles: 2 }, "1-3": { estrelles: 2 } };
  for (const id of ["1-1b", "1-1c", "1-2b", "1-3b"]) assert.ok(oberta(LLICONS.find(l => l.id === id), fetes), id);
  assert.equal(actual(fetes).id, "1-3b");
});

test("cada món acaba amb un repàs i té un premi diferent", () => {
  for (const m of MONS) assert.equal(m.llicons.filter(l => l.repas).length, 1, m.id), assert.ok(m.llicons.at(-1).repas, m.id);
  assert.equal(new Set(MONS.map(m => m.premi)).size, MONS.length);
});

test("la bossa de paraules és neta", () => {
  assert.ok(MOTS.length > 900);
  assert.equal(new Set(MOTS).size, MOTS.length);
  for (const w of MOTS) assert.match(w, /^[a-zàèéíòóúïüç·-]+$/, w);
});

test("l'entrenament només fa servir tecles apreses, a qualsevol punt del curs", () => {
  const fetes = {};
  for (const l of LLICONS) {
    fetes[l.id] = { estrelles: 1 };
    const sap = new Set(saber(fetes).tecles), maj = LLICONS.findIndex(x => x.id === "4-4") <= LLICONS.indexOf(l);
    const r = ronda({ llicons: fetes, tecles: { f: [3, 7], j: [50, 1] }, paraules: { gat: [1, 3] } });
    assert.ok(r.paraules.length >= 9, `${l.id}: ronda curta`);
    assert.ok(r.escalfa.length >= 6);
    for (const t of [...r.paraules, ...r.escalfa]) for (const c of t) assert.ok(sap.has(c) || maj && sap.has(c.toLowerCase()), `${l.id}: «${c}» de «${t}»`);
  }
});
