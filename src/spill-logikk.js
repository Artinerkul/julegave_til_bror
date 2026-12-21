// Reglene i spillet, uten tegning eller lyd.
//
// Sangen er klokken: alt på banen har en plass målt i slag, og når spilleren
// akkurat på det slaget. Hopp måles også i slag, så banen er like rettferdig
// i alle tempo. Det som blir vanskeligere, er reaksjonstiden.
// Høyder måles oppover fra veien (0 = på bakken).

export const PX_PER_SLAG = 132;
export const INTRO = 4; // slag før melodien starter

const HOPP = 292; // px per slag: fullt hopp varer 2 slag og når 146 px
const TYNGDE = 292; // px per slag²
const KUTT = 110; // fart oppover når man slipper tidlig
const BUFFER = 0.1; // sekunder: trykk rett før landing teller

const TEMPO_PER_RUNDE = 16;
const MAKS_TEMPO = 216;

export const SPILLER = { bredde: 30, hoyde: 62 };
export const POENG_PER_NOTE = 10;
export const PERFEKT_BONUS = 500;
const NOTER_PER_GANGER = 12;
const MAKS_GANGER = 4;
const REKKEVIDDE = 8;

const WHEELIE_SLAG = 3; // så lenge kan man holde før man tipper bakover
export const WHEELIE_GANGER = 2;

// hopp: 'kort' og 'langt' må hoppes over, 'under' må man holde seg på bakken for.
export const HINDRE = {
  kjegle: { bredde: 26, hoyde: 34, bunn: 0, hopp: 'kort' },
  bom: { bredde: 100, hoyde: 40, bunn: 0, hopp: 'langt' },
  hoyttaler: { bredde: 36, hoyde: 88, bunn: 0, hopp: 'langt' },
  drone: { bredde: 34, hoyde: 112, bunn: 82, hopp: 'under' },
};
const MIDT = { kort: 0.6, langt: 1, under: 0.5 };
const LENGDE = { kort: 1, langt: 2, under: 1 };
const LUFTTID = { kort: 1.4, langt: 2 }; // et vanlig, kort trykk er oppe i 1,2–1,5 slag

export function nyttSpill(bredde, melodi, tilfeldig = Math.random, boost = 1) {
  const s = {
    boost,
    bredde,
    melodi,
    tilfeldig,
    takt: 0,
    avstand: 0,
    poengsum: 0,
    noterTatt: 0,
    noterBommet: 0,
    rekke: 0,
    runde: 0,
    rundeStart: INTRO,
    bommetIRunden: 0,
    planlagtTil: INTRO,
    planlagteRunder: 0,
    y: 0,
    vy: 0,
    holder: false,
    buffer: 0,
    holderWheelie: false,
    wheelie: 0, // 0 = begge hjul på bakken, 1 = tipper
    hindringer: [],
    noter: [],
    slutt: false,
  };
  planleggRunde(s);
  plasser(s);
  return s;
}

export const spillerX = (s) => Math.min(s.bredde * 0.18, 130);
export const tempo = (s) => Math.min(MAKS_TEMPO, s.melodi.tempo + s.runde * TEMPO_PER_RUNDE);
export const ganger = (s) => Math.min(MAKS_GANGER, 1 + Math.floor(s.rekke / NOTER_PER_GANGER));
export const poeng = (s) => s.poengsum;

export function trykk(s) {
  s.holder = true;
  s.buffer = BUFFER;
}

export function slipp(s) {
  s.holder = false;
}

export function wheelie(s, pa) {
  s.holderWheelie = pa;
}

export const iWheelie = (s) => s.holderWheelie && s.y === 0 && s.wheelie > 0;

// Flytter spillet dt sekunder frem. Returnerer hendelser til lyd og effekter.
export function oppdater(s, dt) {
  const hendelser = [];
  if (s.slutt) return hendelser;

  const ds = (dt * tempo(s)) / 60;
  const forrigeTakt = s.takt;
  s.takt += ds;
  s.avstand = s.takt * PX_PER_SLAG;

  // Komp: ett signal per halve slag
  const halv = Math.floor(s.takt * 2);
  if (halv !== Math.floor(forrigeTakt * 2) || forrigeTakt === 0) {
    const { akkorder, taktslag } = s.melodi;
    const fraStart = halv - INTRO * 2;
    const perTakt = taktslag * 2;
    const nr = Math.max(0, Math.floor(fraStart / perTakt));
    hendelser.push({
      type: 'komp',
      halv: ((fraStart % perTakt) + perTakt) % perTakt,
      taktslag,
      akkord: akkorder[nr % akkorder.length],
    });
  }

  // Hopp
  s.buffer -= dt;
  if (s.y === 0 && s.buffer > 0) {
    s.vy = HOPP;
    s.buffer = 0;
    hendelser.push({ type: 'hopp' });
  }
  if (!s.holder && s.vy > KUTT) s.vy = KUTT;
  if (s.y > 0 || s.vy > 0) {
    s.y += s.vy * ds - (TYNGDE * ds * ds) / 2;
    s.vy -= TYNGDE * ds;
    if (s.y <= 0) {
      s.y = 0;
      s.vy = 0;
    }
  }

  // Balansen synker seks ganger så fort som den stiger. I lufta teller ikke wheelie.
  if (s.holderWheelie && s.y === 0) s.wheelie += ds / WHEELIE_SLAG;
  else s.wheelie = Math.max(0, s.wheelie - (6 * ds) / WHEELIE_SLAG);
  if (s.wheelie >= 1) {
    s.slutt = true;
    hendelser.push({ type: 'krasj', arsak: 'wheelie' });
    return hendelser;
  }

  // Noter avgjøres akkurat på slaget, så de alltid klinger i takt.
  s.noter = s.noter.filter((n) => {
    if (n.slag > s.takt) return true;
    if (n.y >= s.y - REKKEVIDDE && n.y <= s.y + SPILLER.hoyde + REKKEVIDDE) {
      const verdi = Math.round(POENG_PER_NOTE * ganger(s) * (iWheelie(s) ? WHEELIE_GANGER : 1) * s.boost);
      s.noterTatt++;
      s.rekke++;
      s.poengsum += verdi;
      hendelser.push({ type: 'note', midi: n.midi, y: n.y, verdi });
    } else {
      hendelser.push({ type: 'bom', midi: n.midi });
      if (s.rekke >= NOTER_PER_GANGER) hendelser.push({ type: 'rekkeBrutt' });
      s.noterBommet++;
      s.bommetIRunden++;
      s.rekke = 0;
    }
    return false;
  });

  if (s.takt >= s.rundeStart + s.melodi.lengde) {
    const perfekt = s.bommetIRunden === 0;
    if (perfekt) s.poengsum += Math.round(PERFEKT_BONUS * s.boost);
    s.runde++;
    s.rundeStart += s.melodi.lengde;
    s.bommetIRunden = 0;
    hendelser.push({ type: 'runde', nummer: s.runde + 1, perfekt });
  }
  if (s.planlagtTil - s.takt < 16) planleggRunde(s);
  plasser(s);
  s.hindringer = s.hindringer.filter((h) => h.x > -80);

  // Litt snille treffbokser, så nesten-treff går bra.
  const px = spillerX(s);
  const truffet = s.hindringer.some((h) => {
    const { bredde, hoyde, bunn } = HINDRE[h.type];
    return (
      Math.abs(h.x - px) < (bredde + SPILLER.bredde) / 2 - 7 &&
      s.y < hoyde - 7 &&
      s.y + SPILLER.hoyde > bunn + 7
    );
  });
  if (truffet) {
    s.slutt = true;
    hendelser.push({ type: 'krasj', arsak: 'hinder' });
  }
  return hendelser;
}

function plasser(s) {
  const px = spillerX(s);
  for (const ting of [...s.hindringer, ...s.noter]) ting.x = px + (ting.slag - s.takt) * PX_PER_SLAG;
}

// Legger ut hindre og noter for en hel runde av melodien.
function planleggRunde(s) {
  const runde = s.planlagteRunder++;
  const start = s.planlagtTil;
  const slutt = start + s.melodi.lengde;
  const velg = (liste) => liste[Math.floor(s.tilfeldig() * liste.length)];
  const hopp = [];

  let slag = start + 1;
  while (slag <= slutt - 2) {
    const halvveis = slag - start > s.melodi.lengde / 4;
    const type = velg(
      runde === 0
        ? halvveis
          ? ['kjegle', 'bom', 'hoyttaler']
          : ['kjegle', 'kjegle', 'bom']
        : ['kjegle', 'bom', 'hoyttaler', 'hoyttaler', 'drone'],
    );
    const slags = HINDRE[type].hopp;
    s.hindringer.push({ type, slag: slag + MIDT[slags], fra: slag });
    if (slags !== 'under') hopp.push({ fra: slag, slags });

    let pause;
    if (runde === 0) pause = velg([1, 2]);
    else if (runde === 1) pause = velg([1, 1, 1.5]);
    else pause = slags === 'kort' ? 1 : velg([0.5, 1]);
    slag += LENGDE[slags] + pause;
  }

  for (const n of s.melodi.noter) {
    const ved = start + n.slag;
    const h = hopp.find((k) => ved > k.fra && ved < k.fra + LUFTTID[k.slags]);
    s.noter.push({ slag: ved, midi: n.midi, y: 33 + (h ? hoppHoyde(h.slags, ved - h.fra) : 0) });
  }
  s.planlagtTil = slutt;
}

// Høyden t slag ut i et ideelt hopp. Notene legges langs denne buen.
function hoppHoyde(slags, t) {
  if (slags === 'langt') return Math.max(0, HOPP * t - (TYNGDE * t * t) / 2);
  return Math.max(0, 62 * (1 - ((t - 0.7) / 0.7) ** 2));
}
