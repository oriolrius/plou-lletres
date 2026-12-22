// Contingut del curs. `tecles` = tecles noves; cada paraula només fa servir tecles ja apreses
// (ho comprova proves/llicons.test.mjs).
const p = s => s.trim().split(/\s+/);
const f = s => s.trim().split(/\s*\|\s*/);

export const MONS = [
  {
    id: "prat", nom: "El prat", fila: "La fila del mig", premi: "flor",
    llicons: [
      { id: "1-1", tecles: ["f", "j"], consell: "La F i la J tenen un ratllet que es nota amb el dit. Així les trobes sense mirar!", paraules: p("fj jf ffj jjf fjf jfj ffjj jjff fjj jff") },
      { id: "1-2", tecles: ["d", "k"], consell: "Els dits del mig descansen just al costat dels índexs.", paraules: p("dk kd fdk jkd dfj kjf fkd jdk dkdk kfjd") },
      { id: "1-3", tecles: ["s", "l"], consell: "Ara els anulars. Mou només un dit: els altres es queden a casa.", paraules: p("sl ls lsd fls skl dsl jls kls sldk flsj") },
      { id: "1-4", tecles: ["a", "ñ"], consell: "La Ñ no surt en català, però és la casa del dit petit dret. Amb la A ja pots escriure paraules!", paraules: p("ala sal sala la fa falda fada falla salsa all alls fals dada alada salada") },
      { id: "1-5", tecles: ["g", "h"], consell: "L'índex s'estira cap al mig i torna de seguida a casa.", paraules: p("gas gall galls gala alga daga saga hala agafa agafada sagal llaga gasa salada") },
      { id: "1-6", tecles: [], repas: true, paraules: p("falda gall sala fada alga salsa agafa fals saga falla alls sagal alada flassada gala dada") },
    ],
  },
  {
    id: "muntanya", nom: "La muntanya", fila: "La fila de dalt", premi: "barretina",
    llicons: [
      { id: "2-1", tecles: ["e", "i"], consell: "Els dits del mig pugen una fila i tornen a casa.", paraules: p("dia idea illa fill filla gel gelada sis seda ella ells fades didal fidel ideal lleial deia feia") },
      { id: "2-2", tecles: ["r", "u"], consell: "Els índexs també saben pujar.", paraules: p("aigua riu ull ulls fulla grill regal jugar llegir rialla figura ulleres guia rei gris girafa alegria ferradura") },
      { id: "2-3", tecles: ["t", "y"], consell: "Estira els índexs cap al mig i amunt. La Y vindrà sovint amb la N, com a «muntanya».", paraules: p("tigre gat gata tres taula teulada estel estrella gelat llet festa lletra dit dits tarda iaia") },
      { id: "2-4", tecles: ["w", "o"], consell: "Pugen els anulars. La O la faràs servir moltíssim!", paraules: p("gos gossa gota got sol lloro flor rosa roda tortuga tresor tisores orella joia wifi kiwi hola") },
      { id: "2-5", tecles: ["q", "p"], consell: "Els dits petits són els més mandrosos. Fes-los treballar a poc a poc.", paraules: p("pluja plou porta paraigua equip quatre esquirol pera pilota raqueta paper pallasso esport gripau paquet") },
      { id: "2-6", tecles: [], repas: true, paraules: p("pluja paraigua tigre estrella esquirol tortuga girafa tresor gripau rialla teulada flor aigua pilota lloro equip") },
    ],
  },
  {
    id: "mar", nom: "El mar", fila: "La fila de baix", premi: "busseig",
    llicons: [
      { id: "3-1", tecles: ["v", "m"], consell: "Els índexs baixen una fila, com si es capbussessin.", paraules: p("mar vela moto poma vol volar ovella formiga llum medusa mapa vuit tempesta meravella mosquit primavera") },
      { id: "3-2", tecles: ["b", "n"], consell: "La B és lluny: estira bé l'índex esquerre.", paraules: p("neu nas nit balena bota barba arbre tambor granota sirena lluna muntanya papallona tren aranya elefant bombolla") },
      { id: "3-3", tecles: ["c", "ç"], consell: "La Ç és a la dreta de tot, a la fila del mig. Hi arriba el dit petit.", paraules: p("cel casa cuc cargol cranc barca pirata dolç plaça llaç feliç caçador puça força peça cangur") },
      { id: "3-4", tecles: ["x", "z"], consell: "L'anular i el dit petit esquerres baixen cap a dins.", paraules: p("peix xai xocolata xarxa caixa maduixa bruixa zebra zero onze dotze zoo xiulet vaixell motxilla cotxe dutxa") },
      { id: "3-5", tecles: [], repas: true, paraules: p("vaixell balena pirata cranc medusa peixos sirena tresor zebra papallona xocolata plaça muntanya bruixa caçador onze") },
    ],
  },
  {
    id: "castell", nom: "El castell", fila: "Accents i majúscules", premi: "corona",
    llicons: [
      { id: "4-1", tecles: ["à", "è", "ò"], consell: "Primer l'accent, després la lletra. Quan prems l'accent sembla que no passi res: és normal!", paraules: p("mà demà català però això què cafè història ràdio pàgina màgia àvia àguila ciència plàtan mòbil germà") },
      { id: "4-2", tecles: ["é", "í", "ó", "ú"], consell: "L'accent tancat és al costat de la Ñ. Primer l'accent, després la lletra.", paraules: p("més camí jardí dofí núvol avió lleó camió cançó ratolí música príncep església tauró bolígraf balcó") },
      { id: "4-3", tecles: ["ï", "ü"], consell: "Els dos puntets es fan amb Majúscules i l'accent tancat. Després, la lletra.", paraules: p("raïm països pingüí aigües llengües veïna ruïna oïda diürn bilingüe següent qüestió paraigües traïdor") },
      { id: "4-4", tecles: ["A", "J"], exacte: true, consell: "Una mà aguanta Majúscules i l'altra prem la lletra. Sempre mans diferents!", paraules: p("Barcelona Girona Lleida Tarragona Catalunya Montserrat Pirineus Mallorca Nadal Figueres Manresa Vic Segre Ebre Montseny") },
      { id: "4-5", titol: "L·L", tecles: ["·"], exacte: true, consell: "El punt volat viu a la tecla del 3, amb Majúscules. Només surt entre dues eles.", exercicis: p("l·l al·l il·l el·l l·la l·le col·l l·li"), paraules: p("col·legi col·lecció pel·lícula novel·la til·la intel·ligent il·lusió excel·lent síl·laba al·lèrgia cel·la paral·lel mil·límetre aquarel·la") },
      { id: "4-6", tecles: [], repas: true, exacte: true, paraules: p("àguila dofí pingüí Barcelona pel·lícula màgia lleó raïm Montserrat col·legi història ratolí aigües Girona novel·la príncep") },
    ],
  },
  {
    id: "poble", nom: "El poble", fila: "Frases senceres", premi: "mag",
    llicons: [
      { id: "5-1", tecles: [" ", ",", "."], exacte: true, consell: "L'espai el fa el polze, sense moure la mà.", exercicis: f("a s|d f|j k l|sol, mar|la, fa.|un, dos.|mar. sol.|gat, gos."), paraules: f("Plou i fa sol.|Bon dia, granota.|El gat dorm al sol.|Tinc pa, formatge i raïm.|La lluna surt de nit.|Un, dos, tres, pluja."), pluja: f("fa sol|bon dia|bona nit|el gat|la lluna|pa i raïm|un, dos|de nit|al sol|la pluja") },
      { id: "5-2", tecles: ["?", "!"], exacte: true, consell: "Tots dos signes necessiten Majúscules. En català només van al final.", exercicis: f("sí?|no!|eh?|ei!|què?|va!|ara?|ja!"), paraules: f("Quina hora és?|Quina pluja!|Vols jugar amb mi?|Mira, un dofí!|On és el paraigua?|Hem guanyat!"), pluja: f("vols jugar?|quina pluja!|on és?|mira!|un dofí!|quina hora?|bravo!|qui ets?|visca!") },
      { id: "5-3", tecles: ["'", "-"], exacte: true, consell: "L'apòstrof és a la dreta del zero. El guionet, a la dreta del punt.", exercicis: f("l'a|d'e|n'hi|s'ha|m'ho|vés-hi|som-hi|mira-la"), paraules: f("L'àvia riu molt.|Vine a l'hort.|Dona'm la mà.|S'ha fet de nit.|Som-hi, a l'aigua!|Mira-la, és l'estrella."), pluja: f("l'àvia|l'hort|dona'm|som-hi|mira-la|l'estrella|d'aigua|s'ha fet|vés-hi|l'arbre") },
      { id: "5-4", tecles: [], exacte: true, titol: "Embarbussaments", paraules: f("Paula, para la taula.|Duc pa sec al sac.|Plou poc, però pel poc que plou, plou prou.|Tres tristos tigres.|Setze jutges d'un jutjat mengen fetge d'un penjat."), pluja: f("para la taula|pa sec|al sac|plou poc|plou prou|tres tigres|setze jutges|d'un jutjat|mengen fetge|d'un penjat") },
      { id: "5-5", tecles: [], repas: true, exacte: true, titol: "Refranys", paraules: f("Cel rogent, pluja o vent.|Qui canta, els mals espanta.|Any de neu, any de Déu.|Qui matina, fa farina.|A l'estiu, tota cuca viu.|De mica en mica s'omple la pica."), pluja: f("cel rogent|pluja o vent|qui canta|any de neu|any de Déu|fa farina|a l'estiu|tota cuca viu|s'omple|de mica en mica") },
    ],
  },
];

export const LLICONS = MONS.flatMap((m, i) => m.llicons.map(l => ({ ...l, mon: m, numMon: i + 1 })));
export const llico = id => LLICONS.find(l => l.id === id);

export const nomTecla = c => (c === " " ? "espai" : c.toLocaleUpperCase("ca"));
export const titolLlico = l => l.titol || (l.repas ? "Repàs" : l.id === "4-4" ? "Majúscules" : l.tecles.map(nomTecla).join(" "));

// Oberta si l'anterior té estrella. Els repassos sempre són oberts: qui ja en sap, pot saltar de món.
export function oberta(l, fetes) {
  const i = LLICONS.findIndex(x => x.id === l.id);
  return i === 0 || !!l.repas || !!fetes[l.id] || !!fetes[LLICONS[i - 1].id];
}
export function actual(fetes) {
  let darrera = -1;
  LLICONS.forEach((l, i) => { if (fetes[l.id]) darrera = i; });
  return LLICONS[darrera + 1] || LLICONS.find(l => (fetes[l.id]?.estrelles || 0) < 3) || LLICONS[LLICONS.length - 1];
}

export const barreja = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

// Grups de tecles: primer les noves soles, després barrejades amb les que ja saben.
export function exercicis(l) {
  if (l.exercicis) return l.exercicis;
  const n = l.tecles, segueix = i => n[i % n.length];
  const grups = n.map(c => c.repeat(3));
  n.forEach((c, i) => grups.push(c + segueix(i + 1) + c, segueix(i + 1) + c + c));
  const sabudes = LLICONS.slice(0, LLICONS.findIndex(x => x.id === l.id)).flatMap(x => x.tecles).filter(c => /^[a-zç]$/.test(c));
  const tria = a => a[Math.random() * a.length | 0];
  for (let i = 0; i < 4; i++) {
    const s = sabudes.length ? sabudes : n;
    grups.push(barreja([segueix(i), segueix(i + 1), tria(s), tria(s)]).join(""));
  }
  return grups.slice(0, 11);
}
