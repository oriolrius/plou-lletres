// Catàleg de jocs i rotació: a cada lliçó toca el joc adequat que fa més temps que no surt.
import { Pluja } from "./pluja.js";
import { Castell } from "./castell.js";
import { Orquestra } from "./orquestra.js";
import { Nenufars } from "./nenufars.js";
import { Cuques } from "./cuques.js";
import { Regata } from "./regata.js";
import { Drac } from "./drac.js";

export const JOCS = {
  castell: { nom: "Castell", classe: Castell, que: "Cada paraula fa pujar una granota.", com: "Aquí no hi ha pressa. Si t'equivoques, el castell trontolla. Escriu net i arriba a dalt!", boto: "Amunt!", perd: "El castell ha caigut tres cops. Més a poc a poc, surt millor." },
  orquestra: { nom: "Orquestra", classe: Orquestra, que: "Toca les lletres a temps.", com: "Prem cada lletra quan passi pel requadre groc. Si ho fas a temps, sona una melodia.", boto: "Música!", perd: "S'han escapat moltes notes. Ara la música anirà més lenta." },
  nenufars: { nom: "Nenúfars", classe: Nenufars, que: "Tria camí i creua l'estany.", com: "Escriu una de les dues paraules per saltar. La més llarga té més mosques. No t'encantis, que el nenúfar s'enfonsa!", boto: "Salta!", perd: "Quina mullada! Ara els nenúfars s'enfonsaran més a poc a poc." },
  cuques: { nom: "Cuques de llum", classe: Cuques, que: "Recorda la paraula i escriu-la.", com: "Les cuques fan una paraula i s'apaguen. Escriu-la de memòria, sense mirar el teclat.", boto: "Llum!", perd: "S'han escapat les cuques. Torna-hi!" },
  regata: { nom: "Regata", classe: Regata, que: "Corre contra tu mateix.", com: "La barca avança amb cada lletra. La barca grisa ets tu: prova de passar-te!", boto: "A remar!", perd: "" },
  pluja: { nom: "Pluja", classe: Pluja, que: "Caça paraules abans que caiguin.", com: "Escriu cada paraula abans que toqui a terra. La granota se la menjarà.", boto: "Som-hi!", perd: "Quin xàfec! Ara plourà una mica més a poc a poc." },
  drac: { nom: "El drac", classe: Drac, que: "Atura el foc amb l'escut.", com: "Acaba cada línia abans que el drac tregui foc. Cinc escuts parats i es rendirà!", boto: "Endavant!", perd: "Quina escalfor! Ara el drac trigarà més a treure foc." },
};
export const NOMS = Object.keys(JOCS);

// material: { mots, linies, reals, repas, vel }
export function possibles({ mots, linies, reals, repas, vel }) {
  if (vel) return ["regata"];
  if (repas) return ["drac"];
  const n = ["castell", "nenufars", "pluja"];
  if (mots.every(w => /^[a-zñç]+$/.test(w))) n.push("orquestra");
  if (reals && mots.filter(w => !w.includes(" ") && w.length > 2).length >= 8) n.push("cuques");
  if (reals || linies) n.push("regata");
  return NOMS.filter(x => n.includes(x));
}
export const toca = (noms, jocs) => noms.reduce((a, b) => ((jocs[b]?.darrer || 0) < (jocs[a]?.darrer || 0) ? b : a));
