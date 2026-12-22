import test from "node:test";
import assert from "node:assert/strict";
import { LLICONS, exercicis, oberta, actual } from "../web/js/llicons.js";
import { cops } from "../web/js/teclat.js";

test("cada text només fa servir tecles ja apreses i existents", () => {
  const sap = new Set();
  let maj = false;
  for (const l of LLICONS) {
    l.tecles.forEach(c => sap.add(c));
    if (l.id === "4-4") maj = true;
    const textos = [...l.paraules, ...(l.pluja || []), ...(l.tecles.length ? exercicis(l) : [])];
    assert.ok(new Set(l.pluja || l.paraules).size >= 9, `${l.id}: poques paraules per a la pluja`);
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
