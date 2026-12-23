// Contingut del curs. `tecles` = tecles noves; cada paraula només fa servir tecles ja apreses
// (ho comprova proves/llicons.test.mjs).
// Cada grup té parts: «1-4» (Aprèn), «1-4b» i «1-4c». El que no s'escriu aquí a `b` i `c` ho fa `amplia`.
// Els identificadors són a la base de dades dels jugadors: no els canvieu mai.
import { MOTS } from "./mots.js";

const p = s => s.trim().split(/\s+/);
const f = s => s.trim().split(/\s*\|\s*/);

// Constructors dels mons de frases.
const bosc = (id, titol, consell, mots, frases) => ({ id, titol, tecles: [], exacte: true, consell, paraules: p(mots), b: { frases: true, paraules: f(frases) } });
const conte = (id, titol, consell, un, dos) => ({ id, titol, tecles: [], exacte: true, frases: true, ordre: true, consell, paraules: f(un), b: { frases: true, ordre: true, paraules: f(dos) } });
const vel = (n, consell, frases) => ({ id: `v-${n}`, titol: String(n), tecles: [], exacte: true, frases: true, vel: n, consell, paraules: f(frases) });

export const barreja = (a, atzar = Math.random) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = atzar() * (i + 1) | 0; [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
// Atzar repetible: les lliçons generades són sempre iguals per a tothom.
function atzarDe(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x9E3779B9 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; };
}

export const MONS = [
  {
    id: "prat", nom: "El prat", fila: "La fila del mig", premi: "flor",
    llicons: [
      { id: "1-1", tecles: ["f", "j"], consell: "La F i la J tenen un ratllet que es nota amb el dit. Així les trobes sense mirar!", paraules: p("fj jf ffj jjf fjf jfj ffjj jjff fjj jff") },
      { id: "1-2", tecles: ["d", "k"], consell: "Els dits del mig descansen just al costat dels índexs.", paraules: p("dk kd fdk jkd dfj kjf fkd jdk dkdk kfjd") },
      { id: "1-3", tecles: ["s", "l"], consell: "Ara els anulars. Mou només un dit: els altres es queden a casa.", paraules: p("sl ls lsd fls skl dsl jls kls sldk flsj") },
      { id: "1-4", tecles: ["a", "ñ"], consell: "La Ñ no surt en català, però és la casa del dit petit dret. Amb la A ja pots escriure paraules!", c: { paraules: p("ja fa la as sal ala sala fals falsa falla fallada dalla dallada salada salsa alada") }, paraules: p("ala sal sala la fa falda fada falla salsa all alls fals dada alada salada") },
      { id: "1-5", tecles: ["g", "h"], consell: "L'índex s'estira cap al mig i torna de seguida a casa.", c: { paraules: p("gasa gala gallada galda gla saga sagal sagals daga ha has hala alga gags agafa agafada llaga gall galls") }, paraules: p("gas gall galls gala alga daga saga hala agafa agafada sagal llaga gasa salada") },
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
      { id: "4-4", tecles: ["A", "J"], exacte: true, consell: "Una mà aguanta Majúscules i l'altra prem la lletra. Sempre mans diferents!", b: { paraules: p("Anna Joan Pau Laia Nil Roc Jana Marc Aina Biel Pol Ona Quim Berta Dídac Queralt Xavi Zoe") }, c: { paraules: p("Sabadell Terrassa Badalona Reus Tortosa Olot Berga Solsona Puigcerdà Vielha Tremp Balaguer Sitges Cadaqués Empordà Garraf Pallars Garrotxa Europa Terra Mart Venus") }, paraules: p("Barcelona Girona Lleida Tarragona Catalunya Montserrat Pirineus Mallorca Nadal Figueres Manresa Vic Segre Ebre Montseny") },
      { id: "4-5", titol: "L·L", tecles: ["·"], exacte: true, consell: "El punt volat viu a la tecla del 3, amb Majúscules. Només surt entre dues eles.", exercicis: p("l·l al·l il·l el·l l·la l·le col·l l·li"), b: { paraules: p("al·la el·le il·la ol·lo ul·la col·la pel·le mil·la sal·lo cal·le tel·la bel·la nul·la fal·le") }, c: { paraules: p("goril·la libèl·lula col·laborar instal·lar il·lustrar col·lecciona al·ludir tranquil·la medul·la paral·lela mol·lusc satèl·lit intel·ligència pàl·lid nul·la") }, paraules: p("col·legi col·lecció pel·lícula novel·la til·la intel·ligent il·lusió excel·lent síl·laba al·lèrgia cel·la paral·lel mil·límetre aquarel·la") },
      { id: "4-6", tecles: [], repas: true, exacte: true, paraules: p("àguila dofí pingüí Barcelona pel·lícula màgia lleó raïm Montserrat col·legi història ratolí aigües Girona novel·la príncep") },
    ],
  },
  {
    id: "poble", nom: "El poble", fila: "Frases senceres", premi: "mag",
    llicons: [
      { id: "5-1", tecles: [" ", ",", "."], exacte: true, consell: "L'espai el fa el polze, sense moure la mà.", b: { paraules: f("El gos corre pel prat.|La nena llegeix un conte.|Avui fa sol i vent.|Tinc un gat gris.|El tren arriba tard.|A casa tenim dos peixos.") }, c: { paraules: f("Al matí, bec llet amb cacau.|El pagès cull pomes, peres i figues.|La meva àvia fa una sopa molt bona.|Quan plou, les granotes canten.|El vaixell surt del port de nit.|Em poso les botes, la bufanda i els guants.") }, exercicis: f("a s|d f|j k l|sol, mar|la, fa.|un, dos.|mar. sol.|gat, gos."), paraules: f("Plou i fa sol.|Bon dia, granota.|El gat dorm al sol.|Tinc pa, formatge i raïm.|La lluna surt de nit.|Un, dos, tres, pluja."), pluja: f("fa sol|bon dia|bona nit|el gat|la lluna|pa i raïm|un, dos|de nit|al sol|la pluja") },
      { id: "5-2", tecles: ["?", "!"], exacte: true, consell: "Tots dos signes necessiten Majúscules. En català només van al final.", b: { paraules: f("Com et dius?|Quin fred!|Qui ha vingut?|Quants anys tens?|Que bonic!|Espera, ja vinc!") }, c: { paraules: f("Has vist el meu barret?|Compte, que hi ha un bassal!|Per què canta el gall?|Quina granota tan verda!|On van les formigues?|Ja és hora de sopar!") }, exercicis: f("sí?|no!|eh?|ei!|què?|va!|ara?|ja!"), paraules: f("Quina hora és?|Quina pluja!|Vols jugar amb mi?|Mira, un dofí!|On és el paraigua?|Hem guanyat!"), pluja: f("vols jugar?|quina pluja!|on és?|mira!|un dofí!|quina hora?|bravo!|qui ets?|visca!") },
      { id: "5-3", tecles: ["'", "-"], exacte: true, consell: "L'apòstrof és a la dreta del zero. El guionet, a la dreta del punt.", b: { paraules: f("L'os dorm a l'hivern.|M'agrada l'olor de pluja.|Dona-li l'abric.|D'aquí es veu l'illa.|Seu-hi, que t'explico un conte.|L'oca s'amaga darrere l'arbre.") }, c: { paraules: f("Agafa'l abans que s'escapi!|L'amic d'en Pau viu a l'altra banda.|Porta'm l'escombra i ajuda'm.|N'hi ha vint-i-dos a l'armari.|Qui s'ha menjat l'última galeta?|Vine-hi, que l'aigua és calenta!") }, exercicis: f("l'a|d'e|n'hi|s'ha|m'ho|vés-hi|som-hi|mira-la"), paraules: f("L'àvia riu molt.|Vine a l'hort.|Dona'm la mà.|S'ha fet de nit.|Som-hi, a l'aigua!|Mira-la, és l'estrella."), pluja: f("l'àvia|l'hort|dona'm|som-hi|mira-la|l'estrella|d'aigua|s'ha fet|vés-hi|l'arbre") },
      { id: "5-4", tecles: [], exacte: true, titol: "Embarbussaments", paraules: f("Paula, para la taula.|Duc pa sec al sac.|Plou poc, però pel poc que plou, plou prou.|Tres tristos tigres.|Setze jutges d'un jutjat mengen fetge d'un penjat."), pluja: f("para la taula|pa sec|al sac|plou poc|plou prou|tres tigres|setze jutges|d'un jutjat|mengen fetge|d'un penjat") },
      { id: "5-5", tecles: [], repas: true, exacte: true, titol: "Refranys", paraules: f("Cel rogent, pluja o vent.|Qui canta, els mals espanta.|Any de neu, any de Déu.|Qui matina, fa farina.|A l'estiu, tota cuca viu.|De mica en mica s'omple la pica."), pluja: f("cel rogent|pluja o vent|qui canta|any de neu|any de Déu|fa farina|a l'estiu|tota cuca viu|s'omple|de mica en mica") },
    ],
  },
  {
    id: "bosc", nom: "El bosc", fila: "Trossos que surten a tot arreu", premi: "bolet",
    llicons: [
      bosc("6-1", "Qu", "«Que», «qui» i «quan» surten a cada pàgina. Que els dits les facin d'un sol cop!", "que qui quan quin quina quatre quinze aquí aquest aquell perquè esquirol paquet màquina quadre raqueta", "Qui és aquest que ve?|Aquí hi ha quatre esquirols.|Quan surt el sol, el bosc es desperta.|No sé què hi ha dins del paquet.|Aquella màquina fa quinze galetes.|Perquè plou, ens quedem aquí."),
      bosc("6-2", "El la", "Les paraules petites es fan de pressa i sense pensar.", "el la els les un una i de del en a amb per al si no com més molt hi ha és", "El pa i la mel són a la taula.|Un gos i una gata van pel camí.|No hi ha res com el riu a l'estiu.|Per al berenar, pa amb oli.|Les fulles són al terra del bosc.|Si no plou, anem amb els avis."),
      bosc("6-3", "Ll", "Dues eles seguides: el mateix dit pica dues vegades.", "lluna llum llop fulla ell ella llibre llit bullir cella poll cavall vell ampolla rovell llebre", "La lluna il·lumina la fulla.|El llop udola a la vall.|En Guillem llegeix al llit.|Ella omple l'ampolla de llet.|El cavall vell corre lluny.|Mira quin rovell d'ou tan groc!"),
      bosc("6-4", "Ny", "La N i la Y van juntes: índex avall i índex amunt.", "muntanya castanya canya aranya any bany senyora senyal guanyar pinya lluny puny llenya banya codony juny", "A la muntanya hi ha castanyes.|L'aranya puja per la canya.|Enguany hem guanyat el premi.|La senyora porta llenya seca.|El juny és lluny del gener.|Quin bany més bo a la platja!"),
      bosc("6-5", "Ix tx", "La X la fa l'anular esquerre. Ajuda'l amb un ritme tranquil.", "peix caixa coix guix mateix cotxe fitxa dutxa despatx motxilla maduixa calaix metxa bruixa coixí cartutx", "El peix neda dins la caixa.|La bruixa guarda el guix al calaix.|Posa la motxilla al cotxe.|Aquesta fitxa és la mateixa.|Les maduixes creixen al jardí.|Després de la dutxa, un sandvitx."),
      bosc("6-6", "Ció ment", "Són finals de paraula molt llargs, però sempre iguals.", "acció cançó estació atenció lliçó emoció direcció posició moment lentament ràpidament document aliment vestiment finalment fortament", "La cançó sona lentament.|Posa atenció a la lliçó.|El tren arriba a l'estació.|Finalment ha sortit el sol.|En aquest moment no plou.|La granota salta ràpidament."),
      bosc("6-7", "Ss rr", "Lletres dobles: el dit no s'aixeca gaire.", "passar tassa rossa classe pissarra carrer terra torre barret córrer arribar serra massa passeig aferrar guitarra", "La classe surt a córrer.|Hi ha una tassa a la terrassa.|El carrer passa per la torre.|Agafa el barret i la guitarra.|A la pissarra hi ha un os rosset.|La serra arriba fins al mar."),
      bosc("6-8", "Ig tj", "Sonen gairebé igual, però s'escriuen amb dits diferents.", "maig faig raig vaig puig roig passeig platja fetge jutge viatge formatge metge paisatge coratge garatge", "Al maig vaig a la platja.|El metge té molt de coratge.|Un raig de sol toca el puig.|Faig un viatge amb el veler roig.|El formatge és al garatge?|Quin paisatge més bonic!"),
      { id: "6-9", tecles: [], repas: true, exacte: true, titol: "Repàs", frases: true, paraules: f("Qui viu en aquest bosc?|Hi ha quatre bolets sota la fulla.|La senyora mussol canta una cançó.|L'aranya arriba lentament al calaix.|Al maig, el paisatge és molt verd.|Un raig de lluna passa per la muntanya.") },
    ],
  },
  {
    id: "riu", nom: "El riu", fila: "Contes per escriure sencers", premi: "palla",
    llicons: [
      conte("7-1", "La gota", "Escriu el conte frase a frase. Si et perds, respira i continua.", "La Gota vivia dalt d'un núvol gris.|Un dia va fer vent i va caure.|Quin viatge més llarg cap avall!|Va aterrar sobre el nas d'una granota.|La granota va riure i va saltar al riu.|Així va començar l'aventura.", "El riu portava la Gota entre pedres rodones.|Va passar per sota d'un pont molt vell.|Una truita li va ensenyar el camí del mar.|A la platja feia sol i molta calor.|La Gota es va tornar lleugera i va pujar.|Dalt del cel, el núvol l'esperava."),
      conte("7-2", "El drac refredat", "Mira la paraula que ve mentre els dits acaben la d'ara.", "Hi havia un drac que esternudava foc.|Cada esternut cremava una mica el bosc.|Els animals estaven molt espantats.|La guineu va dir que necessitava un metge.|El mussol va portar xarop de mel.|El drac se'l va beure tot d'un glop.", "Aquella nit, el drac va dormir calentet.|L'endemà ja no treia foc pel nas.|Ara, quan esternuda, li surten roses.|Les abelles en van fer una mel boníssima.|I cada primavera li porten un pot.|El drac diu que és el millor xarop!"),
      conte("7-3", "La sabata perduda", "Les comes i els punts també compten: són petites pauses.", "En Martí va perdre una sabata al parc.|La va buscar sota els bancs i els gronxadors.|Va preguntar a un gos, a un colom i a un senyor.|Ningú no l'havia vista.|De sobte, va sentir una rialla petita.|Venia de dins d'un arbust!", "Era un eriçó que hi feia la migdiada.|La sabata era el seu llit nou.|En Martí no el va voler despertar.|Va tornar a casa saltant amb un sol peu.|L'endemà li va portar un mitjó de llana.|Ara l'eriçó també té manta."),
      conte("7-4", "El far", "Torna els dits a casa després de cada lletra que quedi lluny.", "Al final del poble hi ha un far molt alt.|La Júlia hi puja cada tarda amb el seu avi.|Són cent vint graons i un replà.|Des de dalt es veuen totes les barques.|L'avi neteja els vidres amb un drap.|La Júlia encén el llum quan es fa fosc.", "Una nit de boira, el llum es va apagar.|Una barca perduda tocava la botzina.|La Júlia va agafar totes les llanternes.|Les van encendre una al costat de l'altra.|La barca va trobar el port a poc a poc.|Els pescadors li van regalar una gorra!"),
      conte("7-5", "Viatge a la lluna", "Un text llarg es fa com un camí: pas a pas i sense córrer.", "La Neus va fer un coet amb capses de cartó.|Hi va posar un volant, tres botons i un coixí.|Va comptar enrere, cinc, quatre, tres.|El coet va sortir per la finestra.|Va passar entre dos núvols i un avió.|La lluna era plena de pols blanca.", "A la lluna tot pesava molt poc.|La Neus feia salts més alts que una casa.|Va dibuixar una granota a la pols.|Després va veure la Terra, blava i rodona.|Quina gana, va pensar, ja deu ser hora de sopar.|I va tornar just quan la sopa era calenta."),
      { id: "7-6", tecles: [], repas: true, exacte: true, titol: "Repàs", frases: true, paraules: f("La granota va escriure un conte molt llarg.|Hi sortien una gota, un drac i un eriçó.|Tots vivien a la vora del riu.|Quan plovia, es trobaven sota el pont.|El far els il·luminava cada nit.|Voleu saber com s'acaba?") },
    ],
  },
  {
    id: "cel", nom: "El cel", fila: "De 60 a 200 pulsacions per minut", premi: "astronauta",
    llicons: [
      vel(60, "Avui corres contra un rellotge tranquil. Si t'equivoques molt, vas massa de pressa.", "El sol surt.|La gata dorm.|Plou a poc a poc.|El riu va al mar.|Tinc un llibre nou.|Bon dia a tothom."),
      vel(80, "Mantén el mateix ritme tota la frase, com un tambor.", "El tren surt a les tres.|La lluna és rodona.|Avui dinem macarrons.|El gos espera a la porta.|A la tarda anem al parc.|La neu cau sense soroll."),
      vel(100, "No miris mai el teclat: els dits ja saben on viuen.", "La granota espera que comenci la pluja.|El forner fa pa cada matí.|Pinto un vaixell de color blau.|Les orenetes tornen a la primavera.|Al mercat venen fruita i flors.|Quan bufa el vent, vola l'estel."),
      vel(120, "Llegeix sempre una paraula per endavant.", "Els núvols passen de pressa per sobre del castell.|La meva cosina toca el violí i el piano.|A l'hort creixen tomàquets, enciams i cebes.|El pescador torna quan surt el sol.|Hem fet una cabana amb branques i fulles.|Dissabte anirem a veure els castellers."),
      vel(140, "Relaxa les espatlles. Els dits tensos van més lents.", "Aquest estiu hem après a nedar sota l'aigua.|El tramvia passa cada deu minuts per la plaça.|La mestra ens llegeix un capítol cada tarda.|Quan fa fred, l'àvia prepara xocolata desfeta.|Els coets de colors il·luminen la nit de Sant Joan.|Un bon equip juga i s'ajuda fins al final."),
      vel(160, "Si una paraula se't resisteix, practica-la sola i torna-hi.", "Des de la finestra veig com la boira cobreix la vall.|El tren de muntanya puja a poc a poc entre els pins.|M'agrada escoltar la pluja quan soc dins del llit.|Els esquirols guarden avellanes per a l'hivern.|Vam trobar una petxina enorme a la vora del mar.|Qui escriu cada dia una mica, aprèn molt de pressa."),
      vel(180, "Ja escrius més de pressa que molts adults. Precisió primer!", "La biblioteca del barri obre a les deu i tanca a les vuit.|Els planetes giren al voltant del Sol sense fer soroll.|Hem plantat un roure petit que viurà més de cent anys.|El rellotge del campanar toca les hores des de fa segles.|Amb una mica de farina, ous i sucre farem un pastís.|La granota ja no mira els dits, només mira la pantalla."),
      vel(200, "L'últim graó! Tranquil·litat, ritme i bona postura.", "Quan vaig començar, cada lletra em costava una estona.|Ara els dits corren sols i jo només penso en les paraules.|Puc escriure un conte sencer abans que s'acabi la tarda.|La pluja pica als vidres i les tecles li responen.|Cada frase és un camí que els meus dits ja coneixen.|He arribat al cel, i des d'aquí tot es veu molt petit!"),
      { id: "8-9", tecles: [], repas: true, exacte: true, titol: "Gran final", frases: true, paraules: f("La granota ha travessat el prat i la muntanya.|Ha nedat al mar i ha entrat al castell.|Al poble ha après frases, i al bosc, paraules.|El riu li ha explicat els seus contes.|Des del cel, ha vist tot el camí que ha fet.|I tu, què escriuràs demà?") },
    ],
  },
];

const VOCAL = /[aeiouàèéíòóúïü]/, LLETRA = /^[a-zñçàèéíòóúïü]$/;
const LLEIG = /cul|put|merd|caga|cac|pix|tit|poll|cony|fot|nazi|sex|pen|porc|mor|mat|pet|kk|(.)\1\1/;
const NOMS_PART = { tecles: ["Aprèn", "Combina", "Paraules"], frases: ["Aprèn", "Frases", "Més frases"], bosc: ["Paraules", "Frases"], conte: ["Primera part", "Segona part"] };

// Síl·labes inventades amb les tecles noves: s'escriuen com paraules, però no se'n sap cap de memòria.
export function combina(noves, sabudes, n = 14, atzar = Math.random) {
  const bones = noves.filter(c => LLETRA.test(c)), totes = [...new Set([...sabudes.filter(c => LLETRA.test(c)), ...bones])];
  const base = bones.length ? bones : totes, vocals = totes.filter(c => VOCAL.test(c) && c < "z"), cons = totes.filter(c => !VOCAL.test(c));
  const tria = a => a[atzar() * a.length | 0], fetes = new Set();
  for (let k = 0; fetes.size < n && k < 4000; k++) {
    const nova = base[k % base.length], llarg = 3 + (k % 5 > 2) + (k % 7 > 5);
    let t = "";
    if (vocals.length && cons.length) {
      const pos = atzar() * llarg | 0, novaVocal = VOCAL.test(nova);
      for (let i = 0; i < llarg; i++) t += i === pos ? nova : (Math.abs(i - pos) % 2 === 0) === novaVocal ? tria(vocals) : tria(cons);
    } else for (let i = 0, pos = atzar() * llarg | 0; i < llarg; i++) t += i === pos ? nova : tria(totes);
    if (!LLEIG.test(t)) fetes.add(t);
  }
  return [...fetes];
}
// Paraules de la bossa que es poden escriure amb `sabudes` i que porten alguna de les `noves`.
export function busca(noves, sabudes) {
  const s = new Set(sabudes);
  return MOTS.filter(w => [...w].every(c => s.has(c)) && (!noves.length || noves.some(c => w.includes(c))));
}

function amplia(mon) {
  const surt = [];
  for (const l of mon.llicons) {
    const { b, c, ...base } = l, tipus = mon.id === "bosc" ? "bosc" : l.ordre ? "conte" : l.tecles.includes(" ") || mon.id === "poble" ? "frases" : "tecles";
    const mots = !/^1-[123]$/.test(l.id);
    if (mon.id === "poble") base.frases = true;
    l.tecles.forEach(t => apreses.push(t));
    const parts = [{ ...base, mots }];
    if (tipus !== "tecles") for (const [x, q] of [["b", b], ["c", c]]) q && parts.push({ exacte: true, mots: true, frases: true, ...q, tecles: [], id: l.id + x });
    else if (l.tecles.length) {
      const atzar = atzarDe(l.id), comb = b?.paraules || combina(l.tecles, apreses, 14, atzar);
      parts.push({ id: l.id + "b", tecles: [], exacte: l.exacte, mots: l.id === "4-4", paraules: comb });
      let w = c?.paraules;
      if (!w && mots) {
        // Alterna les tecles noves perquè totes surtin, i evita repetir les paraules de la primera part.
        const munts = l.tecles.map(t => barreja(busca([t], apreses).filter(x => !l.paraules.includes(x)), atzar));
        w = [...new Set(Array.from({ length: 24 }, (_, i) => munts.map(m => m[i])).flat().filter(Boolean))].slice(0, 24);
        if (w.length < 12) w = [...w, ...barreja(l.paraules, atzar).slice(0, 12 - w.length)];
      }
      parts.push({ id: l.id + "c", tecles: [], exacte: l.exacte, mots, paraules: w || combina(l.tecles, apreses, 30, atzar).slice(14) });
    }
    parts.forEach((q, i) => surt.push({ ...q, grup: l.id, part: i, parts: parts.length, titolGrup: titolBase(l), nomPart: parts.length > 1 ? NOMS_PART[tipus][i] : "" }));
  }
  return surt;
}
export const nomTecla = c => (c === " " ? "espai" : c.toLocaleUpperCase("ca"));
const titolBase = l => l.titol || (l.repas ? "Repàs" : l.id === "4-4" ? "Majúscules" : l.tecles.map(nomTecla).join(" "));
const apreses = [];
for (const m of MONS) m.llicons = amplia(m);

export const LLICONS = MONS.flatMap((m, i) => m.llicons.map(l => ({ ...l, mon: m, numMon: i + 1 })));
export const llico = id => LLICONS.find(l => l.id === id);
export const titolLlico = l => (l.titolGrup || titolBase(l)) + (l.nomPart ? ` · ${l.nomPart}` : "");

// L'últim lloc on ha arribat el jugador. Tot el que queda abans és obert, també les lliçons afegides més tard.
export const darrera = fetes => LLICONS.reduce((a, l, i) => (fetes[l.id] ? i : a), -1);
// Els repassos sempre són oberts: qui ja en sap, pot saltar de món.
export function oberta(l, fetes) { return !!l.repas || LLICONS.findIndex(x => x.id === l.id) <= darrera(fetes) + 1; }
export function actual(fetes) {
  return LLICONS[darrera(fetes) + 1] || LLICONS.find(l => (fetes[l.id]?.estrelles || 0) < 3) || LLICONS[LLICONS.length - 1];
}

// Trossos curts d'una frase, per als jocs on les paraules es mouen.
export function trossos(frase) {
  const surt = [];
  for (const m of frase.split(" ")) {
    const u = surt[surt.length - 1];
    if (u && !/[,.?!]$/.test(u) && (u.length < 4 || m.length < 3) && u.length + m.length < 14) surt[surt.length - 1] = `${u} ${m}`; else surt.push(m);
  }
  return surt;
}
export const curts = l => l.pluja || (l.frases ? [...new Set(l.paraules.flatMap(trossos))] : l.paraules);

// Material per a l'entrenament i la sala de jocs, amb tot el que el jugador ja sap.
export function saber(fetes) {
  const fins = LLICONS.slice(0, darrera(fetes) + 1), tecles = [...new Set(fins.flatMap(l => l.tecles))];
  const mots = [...new Set([...fins.filter(l => l.mots && !l.frases && !l.exacte).flatMap(l => l.paraules), ...(fins.some(l => l.id === "1-4") ? busca([], tecles) : [])])];
  const frases = fins.filter(l => l.frases).flatMap(l => l.paraules);
  return { tecles, mots, frases, curts: fins.filter(l => l.frases).flatMap(curts), exacte: frases.length > 0, combinacions: mots.length < 12 };
}
export const ES_MOT = new Set([...MOTS, ...LLICONS.filter(l => l.mots).flatMap(l => [...l.paraules, ...curts(l)])]);

// Una ronda de l'entrenament: insisteix en les tecles i les paraules que més costen.
export function ronda(j) {
  const s = saber(j.llicons), pes = ([b, m]) => m / (b + m);
  const fluixes = Object.entries(j.tecles).filter(([c, [b, m]]) => LLETRA.test(c) && s.tecles.includes(c) && b + m >= 5 && m / (b + m) > .04).sort((a, b) => pes(b[1]) - pes(a[1])).slice(0, 4).map(([c]) => c);
  const lletres = s.tecles.filter(c => LLETRA.test(c));
  while (fluixes.length < Math.min(3, lletres.length)) { const c = lletres[Math.random() * lletres.length | 0]; if (!fluixes.includes(c)) fluixes.push(c); }
  const dificils = Object.entries(j.paraules).filter(([w, [, m]]) => m && s.mots.includes(w)).sort((a, b) => pes(b[1]) - pes(a[1])).slice(0, 12).map(([w]) => w);
  const amb = s.mots.filter(w => fluixes.some(c => w.includes(c)));
  const comb = s.combinacions ? combina(fluixes, lletres, 14) : [];
  const paraules = [...new Set([...barreja(dificils).slice(0, 4), ...barreja(amb).slice(0, 6), ...barreja(s.mots), ...comb])].slice(0, 14);
  const frases = barreja(s.frases).slice(0, 3);
  return { id: "dia", titol: "Entrenament del dia", tecles: [], repas: true, exacte: s.exacte, mots: !s.combinacions, escalfa: exercicisDe(fluixes, lletres), paraules: [...barreja(paraules), ...frases], curts: paraules, liniesDe: frases.length ? barreja(s.frases) : null };
}

// Grups de tecles: primer les noves soles, després barrejades amb les que ja saben.
export function exercicis(l) {
  return l.exercicis || exercicisDe(l.tecles, LLICONS.slice(0, LLICONS.findIndex(x => x.id === l.id)).flatMap(x => x.tecles).filter(c => /^[a-zç]$/.test(c)));
}
function exercicisDe(n, sabudes) {
  const segueix = i => n[i % n.length], grups = n.map(c => c.repeat(3));
  n.forEach((c, i) => n.length > 1 && grups.push(c + segueix(i + 1) + c, segueix(i + 1) + c + c));
  const tria = a => a[Math.random() * a.length | 0], s = sabudes.length ? sabudes : n;
  for (let i = 0; i < 6; i++) grups.push(barreja([segueix(i), segueix(i + 1), tria(s), tria(s)]).join(""));
  return grups.slice(0, 16);
}
