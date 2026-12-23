// Tots els dibuixos del joc, en SVG.
export const COLORS = {
  verd: ["#6CC04A", "#4E9A33"], blau: ["#4FA9E0", "#2F7FB3"], taronja: ["#F58B3C", "#C9651C"],
  lila: ["#A57BE0", "#7B52B8"], rosa: ["#F27BA5", "#C9507C"], turquesa: ["#2FBFA8", "#1C9381"],
};
export const BARRETS = [
  { id: "cap", nom: "Sense res", com: "" },
  { id: "flor", nom: "Flor", com: "Venç el drac del prat" },
  { id: "gorra", nom: "Gorra", com: "Aconsegueix 10 estrelles", estrelles: 10 },
  { id: "barretina", nom: "Barretina", com: "Venç el drac de la muntanya" },
  { id: "busseig", nom: "Ulleres de bus", com: "Venç el drac del mar" },
  { id: "paraigua", nom: "Fulla paraigua", com: "Aconsegueix 40 estrelles", estrelles: 40 },
  { id: "corona", nom: "Corona", com: "Venç el drac del castell" },
  { id: "mag", nom: "Barret de mag", com: "Venç el drac del poble" },
  { id: "bolet", nom: "Bolet", com: "Venç el drac del bosc" },
  { id: "palla", nom: "Barret de palla", com: "Venç el drac del riu" },
  { id: "astronauta", nom: "Casc espacial", com: "Venç el drac del cel" },
];
const T = "#173642";
const DARRERE = {
  flor: `<g transform="translate(100 34)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-15" rx="10" ry="14" fill="#FF7FA8" stroke="${T}" stroke-width="3" transform="rotate(${a})"/>`).join("")}<circle r="9" fill="#FFD23F" stroke="${T}" stroke-width="3"/></g>`,
  gorra: `<path d="M62 50Q64 0 104 2Q140 4 142 50Z" fill="#E4483B" stroke="${T}" stroke-width="4"/><path d="M100 48Q150 30 176 46Q160 58 100 56Z" fill="#B9332A" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`,
  barretina: `<path d="M66 48Q56-26 112-34Q176-38 192 26Q198 54 182 58Q168 58 168 38Q160 8 134 48Z" fill="#D9342B" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M64 38H136V54H64Z" fill="#2B2B33" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`,
  corona: `<path d="M68 52L60 4L82 24L100-6L118 24L140 4L132 52Z" fill="#FFCB2E" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><circle cx="100" cy="34" r="6" fill="#E4483B"/><circle cx="80" cy="38" r="4" fill="#3E8EDE"/><circle cx="120" cy="38" r="4" fill="#3E8EDE"/>`,
  mag: `<path d="M64 50L108-40L136 50Z" fill="#5B3FA8" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="100" cy="50" rx="50" ry="10" fill="#46308A" stroke="${T}" stroke-width="4"/><g fill="#FFD23F"><path d="M100 4l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/><circle cx="114" cy="32" r="4"/><circle cx="86" cy="34" r="3"/></g>`,
};
DARRERE.bolet = `<path d="M44 52Q44-14 100-16Q156-14 156 52Q100 34 44 52Z" fill="#D9342B" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><g fill="#fff"><circle cx="100" cy="6" r="10"/><circle cx="70" cy="22" r="7"/><circle cx="131" cy="24" r="8"/></g>`;
DARRERE.palla = `<path d="M66 46Q66-4 100-4Q134-4 134 46Z" fill="#F2CF72" stroke="${T}" stroke-width="4"/><path d="M66 30H134V46H66Z" fill="#E4483B"/><ellipse cx="100" cy="48" rx="72" ry="12" fill="#F2CF72" stroke="${T}" stroke-width="4"/>`;
const DAVANT = {
  astronauta: `<ellipse cx="100" cy="74" rx="96" ry="82" fill="#CFEFFF" fill-opacity=".28" stroke="#fff" stroke-width="9"/><ellipse cx="100" cy="74" rx="101" ry="87" fill="none" stroke="${T}" stroke-width="3"/><path d="M36 38Q52 12 82 6" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M190 10V-22" stroke="${T}" stroke-width="5"/><circle cx="190" cy="-26" r="8" fill="#E4483B" stroke="${T}" stroke-width="3"/>`,
  busseig: `<rect x="30" y="24" width="140" height="50" rx="24" fill="#BDEBFF" fill-opacity=".45" stroke="#F2602B" stroke-width="8"/><path d="M178 96V10Q178-6 164-6" fill="none" stroke="#F2602B" stroke-width="10" stroke-linecap="round"/>`,
  paraigua: `<path d="M172 172Q182 90 150 12" fill="none" stroke="#3C7A2B" stroke-width="7" stroke-linecap="round"/><path d="M58 0Q100-52 176-26Q214-8 214 34Q190 14 164 20Q140 2 112 14Q84-4 58 0Z" fill="#8FD14F" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>`,
};
export function granota({ color = "verd", barret = "cap" } = {}, estat = "") {
  const [c, fosc] = COLORS[color] || COLORS.verd;
  const boca = estat === "content"
    ? `<path d="M64 98Q100 106 136 98Q132 136 100 136Q68 136 64 98Z" fill="#8E2B3A" stroke="${T}" stroke-width="4" stroke-linejoin="round"/><path d="M82 128Q100 112 118 128Q110 135 100 135Q90 135 82 128Z" fill="#FF7F8F"/>`
    : `<path d="M60 100Q100 130 140 100" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`;
  const ull = x => `<circle cx="${x}" cy="48" r="25" fill="${c}" stroke="${T}" stroke-width="4"/><circle cx="${x}" cy="48" r="16" fill="#fff"/><g class="nineta"><circle cx="${x}" cy="48" r="9" fill="${T}"/><circle cx="${x + 3}" cy="44" r="3" fill="#fff"/></g>`;
  return `<svg class="granota" viewBox="-6 -56 224 256" aria-hidden="true">
    <ellipse cx="56" cy="190" rx="28" ry="9" fill="${fosc}" stroke="${T}" stroke-width="4"/><ellipse cx="144" cy="190" rx="28" ry="9" fill="${fosc}" stroke="${T}" stroke-width="4"/>
    <path d="M40 186Q34 118 100 118Q166 118 160 186Z" fill="#FFC933" stroke="${T}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M100 136V186" stroke="${T}" stroke-width="3"/><circle cx="110" cy="154" r="4" fill="${T}"/><circle cx="110" cy="172" r="4" fill="${T}"/>
    ${DARRERE[barret] || ""}
    <ellipse cx="100" cy="92" rx="74" ry="47" fill="${c}" stroke="${T}" stroke-width="4"/>
    ${ull(62)}${ull(138)}<path d="M66 68Q100 56 134 68L130 80H70Z" fill="${c}"/>
    <circle cx="48" cy="104" r="9" fill="#FF8D8D" opacity=".55"/><circle cx="152" cy="104" r="9" fill="#FF8D8D" opacity=".55"/>
    <circle cx="93" cy="84" r="2.5" fill="${T}"/><circle cx="107" cy="84" r="2.5" fill="${T}"/>${boca}${DAVANT[barret] || ""}</svg>`;
}

const arbre = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-26" width="10" height="30" fill="#7A5230"/><circle cy="-48" r="30" fill="#3E8E41"/><circle cx="-18" cy="-34" r="18" fill="#3E8E41"/><circle cx="18" cy="-34" r="18" fill="#357C39"/></g>`;
const flor = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0V-16" stroke="#2F7A35" stroke-width="3"/><circle cx="-5" cy="-20" r="5" fill="${c}"/><circle cx="5" cy="-20" r="5" fill="${c}"/><circle cy="-26" r="5" fill="${c}"/><circle cy="-20" r="3.5" fill="#FFD23F"/></g>`;
const casa = (x, w, h, c, t) => `<g transform="translate(${x} 170)"><rect y="${-h}" width="${w}" height="${h + 30}" fill="${c}"/><path d="M-8 ${-h}L${w / 2} ${-h - 40}L${w + 8} ${-h}Z" fill="${t}"/><rect x="${w * .2}" y="${-h + 16}" width="16" height="20" rx="3" fill="#FFD86B"/><rect x="${w * .6}" y="${-h + 16}" width="16" height="20" rx="3" fill="#FFD86B"/></g>`;
const torre = (x, w, h) => `<path d="M${x} 200V${200 - h}h${w / 5}v10h${w / 5}v-10h${w / 5}v10h${w / 5}v-10h${w / 5}V200Z" fill="#B57A5C"/><rect x="${x + w / 2 - 6}" y="${230 - h}" width="12" height="24" rx="6" fill="#5E3527"/>`;
const PAISATGES = {
  prat: `<path d="M0 130Q200 60 460 120T960 90T1200 120V200H0Z" fill="#A5D98A"/>${arbre(170, 116)}${arbre(1010, 106, 1.15)}${arbre(1080, 116, .8)}<path d="M0 165Q300 120 640 160T1200 150V200H0Z" fill="#6DBB55"/>${flor(90, 176, "#fff")}${flor(330, 160, "#FF7FA8")}${flor(480, 172, "#fff")}${flor(760, 178, "#FF7FA8")}${flor(900, 168, "#fff")}${flor(1130, 172, "#FF7FA8")}`,
  muntanya: `<path d="M0 200L160 60L270 150L430 20L620 170L760 70L900 160L1040 40L1200 170V200Z" fill="#8FA3D6"/><path d="M430 20L382 59L410 70L432 56L456 72L482 61Z M160 60L128 88L150 96L166 84L192 86Z M1040 40L996 78L1026 88L1044 72L1070 84L1088 79Z M760 70L732 92L758 100L784 87Z" fill="#fff"/><path d="M0 170Q300 130 620 165T1200 155V200H0Z" fill="#5F78B8"/>`,
  mar: `<path d="M0 110Q50 96 100 110T200 110T300 110T400 110T500 110T600 110T700 110T800 110T900 110T1000 110T1100 110T1200 110V200H0Z" fill="#6CCFDB"/><g transform="translate(900 112)"><path d="M-46 0H46L30 24H-30Z" fill="#E4572E"/><path d="M-2-6V-74L40-6Z" fill="#fff"/><path d="M-8-6V-58L-36-6Z" fill="#FFE3A3"/></g><path d="M0 138Q50 124 100 138T200 138T300 138T400 138T500 138T600 138T700 138T800 138T900 138T1000 138T1100 138T1200 138V200H0Z" fill="#35AFC4"/><path d="M0 178Q300 150 640 174T1200 166V200H0Z" fill="#F0D38C"/>`,
  castell: `<path d="M0 160Q300 80 620 120T1200 130V200H0Z" fill="#E9A98A"/>${torre(500, 60, 150)}${torre(640, 60, 150)}${torre(560, 80, 110)}${torre(700, 50, 100)}${torre(450, 50, 100)}<path d="M572 110V84l24 9z" fill="#E4483B"/><path d="M0 172Q300 140 640 168T1200 160V200H0Z" fill="#A2603F"/>`,
  poble: `<circle cx="1050" cy="42" r="26" fill="#FFF1C2"/><g fill="#fff"><circle cx="120" cy="30" r="2.5"/><circle cx="320" cy="60" r="2"/><circle cx="560" cy="24" r="2.5"/><circle cx="780" cy="50" r="2"/></g>${casa(120, 84, 60, "#F1C9A5", "#B9473B")}${casa(215, 74, 90, "#E8E1D3", "#7B52B8")}${casa(300, 90, 54, "#BFD8E0", "#B9473B")}${casa(780, 80, 74, "#F6D88A", "#2F7FB3")}${casa(870, 90, 50, "#F1C9A5", "#B9473B")}${casa(970, 70, 84, "#E8E1D3", "#1C9381")}<path d="M0 172Q300 146 640 170T1200 160V200H0Z" fill="#2B6B5B"/>`,
  bosc: `<path d="M0 130Q300 90 620 120T1200 110V200H0Z" fill="#6FA56B"/>${[40, 130, 210, 330, 420, 560, 650, 790, 880, 980, 1090, 1170].map((x, i) => `<path d="M${x - 34} ${138 + i % 3 * 6}L${x} ${20 + i % 4 * 14}L${x + 34} ${138 + i % 3 * 6}Z" fill="${i % 2 ? "#2F6B45" : "#3A7F50"}"/>`).join("")}<path d="M0 162Q300 130 640 156T1200 150V200H0Z" fill="#3F7A45"/>${[260, 730, 1040].map(x => `<g transform="translate(${x} 168)"><rect x="-6" y="-16" width="12" height="20" rx="5" fill="#F6E9CF"/><path d="M-20-12Q-18-34 0-34Q18-34 20-12Z" fill="#D9342B"/><circle cx="-6" cy="-22" r="3" fill="#fff"/><circle cx="7" cy="-19" r="2.5" fill="#fff"/></g>`).join("")}`,
  riu: `<path d="M0 120Q240 60 520 112T1200 96V200H0Z" fill="#A9D98F"/>${arbre(120, 122)}${arbre(1060, 112, 1.1)}<path d="M560 108Q700 130 610 152T520 200H760Q700 170 760 146T640 106Z" fill="#4DB6CF"/><path d="M0 168Q260 140 540 172L520 200H0ZM760 200Q730 172 790 160Q1000 140 1200 160V200Z" fill="#6DBB55"/><path d="M548 158Q640 112 760 156" fill="none" stroke="#8A6242" stroke-width="12"/><path d="M548 140Q640 94 760 138M580 126V146M640 114V134M705 119V139" fill="none" stroke="#8A6242" stroke-width="5"/>`,
  cel: `<g fill="#fff"><circle cx="90" cy="30" r="2.5"/><circle cx="300" cy="66" r="2"/><circle cx="520" cy="20" r="3"/><circle cx="840" cy="44" r="2.5"/><circle cx="1130" cy="24" r="2"/></g><circle cx="980" cy="60" r="34" fill="#F6C56B"/><ellipse cx="980" cy="62" rx="62" ry="12" fill="none" stroke="#E58F6B" stroke-width="7" transform="rotate(-14 980 62)"/><circle cx="220" cy="54" r="22" fill="#8FD3E8"/><g fill="#C9C4EE"><circle cx="80" cy="190" r="62"/><circle cx="190" cy="196" r="76"/><circle cx="330" cy="200" r="58"/><circle cx="760" cy="204" r="70"/><circle cx="900" cy="196" r="64"/><circle cx="1080" cy="200" r="78"/></g><path d="M0 170Q60 140 130 164Q210 130 300 166Q400 140 480 170Q580 146 680 170Q780 140 880 168Q980 140 1080 166Q1150 146 1200 168V200H0Z" fill="#F1EEFF"/>`,
};
export const paisatge = mon => `<svg class="paisatge" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PAISATGES[mon]}</svg>`;

export const estrella = plena => `<svg class="estrella${plena ? " plena" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4L7 14.1 1.8 9.2l7.1-.9z"/></svg>`;
export const estrelles = n => `<span class="estrelles" role="img" aria-label="${n} de 3 estrelles">${[1, 2, 3].map(i => estrella(i <= n)).join("")}</span>`;
const ic = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC = {
  so: ic('<path d="M4 9.5v5h3.5L12 18.500V5.500L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),
  mut: ic('<path d="M4 9.5v5h3.5L12 18.500V5.500L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5"/>'),
  surt: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
  torna: ic('<path d="M15 5l-7 7 7 7"/>'),
  pany: ic('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  mes: ic('<path d="M12 5v14M5 12h14"/>'),
  cor: p => `<svg class="cor${p ? "" : " buit"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21S3 15 3 8.700A4.7 4.7 0 0 1 12 6.500a4.7 4.7 0 0 1 9 2.200C21 15 12 21 12 21z"/></svg>`,
};
