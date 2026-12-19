// Reglene i spillet, uten tegning eller lyd.
// Høyder måles oppover fra veien (0 = på bakken), x mot høyre.

export const TYNGDE = 2300;
export const HOPP = 820;
const KUTT = 380; // slipper man tidlig, blir hoppet lavere
const START_FART = 240;
const MAKS_FART = 430;
const FARTSOKNING = 3.2; // per sekund
const BUFFER = 0.12; // trykk rett før landing teller

export const SPILLER = { bredde: 30, hoyde: 62 };
export const POENG_PER_NOTE = 10;
export const MELODIBONUS = 100;

export const HINDRE = {
  kjegle: { bredde: 26, hoyde: 34 },
  bom: { bredde: 50, hoyde: 40 },
  hoyttaler: { bredde: 36, hoyde: 56 },
};

export function nyttSpill(bredde, melodilengde, tilfeldig = Math.random) {
  return {
    bredde,
    melodilengde,
    tilfeldig,
    tid: 0,
    fart: START_FART,
    avstand: 0,
    noterTatt: 0,
    bonus: 0,
    y: 0,
    vy: 0,
    holder: false,
    buffer: 0,
    hindringer: [],
    noter: [],
    tilNeste: START_FART * 1.2,
    slutt: false,
  };
}

export const spillerX = (s) => Math.min(s.bredde * 0.2, 130);
export const poeng = (s) => Math.floor(s.avstand / 40) + s.noterTatt * POENG_PER_NOTE + s.bonus;

export function trykk(s) {
  s.holder = true;
  s.buffer = BUFFER;
}

export function slipp(s) {
  s.holder = false;
}

// Flytter spillet dt sekunder frem. Returnerer hendelser til lyd og effekter.
export function oppdater(s, dt) {
  const hendelser = [];
  if (s.slutt) return hendelser;

  s.tid += dt;
  s.fart = Math.min(MAKS_FART, START_FART + s.tid * FARTSOKNING);
  const flytt = s.fart * dt;
  s.avstand += flytt;

  // Hopp
  s.buffer -= dt;
  if (s.y === 0 && s.buffer > 0) {
    s.vy = HOPP;
    s.buffer = 0;
    hendelser.push({ type: 'hopp' });
  }
  if (!s.holder && s.vy > KUTT) s.vy = KUTT;
  if (s.y > 0 || s.vy > 0) {
    s.vy -= TYNGDE * dt;
    s.y += s.vy * dt;
    if (s.y <= 0) {
      s.y = 0;
      s.vy = 0;
      hendelser.push({ type: 'landet' });
    }
  }

  for (const h of s.hindringer) h.x -= flytt;
  for (const n of s.noter) n.x -= flytt;
  s.hindringer = s.hindringer.filter((h) => h.x > -80);
  s.noter = s.noter.filter((n) => n.x > -40);

  s.tilNeste -= flytt;
  if (s.tilNeste <= 0) lagBolk(s);

  const px = spillerX(s);

  s.noter = s.noter.filter((n) => {
    const dx = Math.max(0, Math.abs(n.x - px) - SPILLER.bredde / 2);
    const dy = Math.max(0, s.y - n.y, n.y - (s.y + SPILLER.hoyde));
    if (Math.hypot(dx, dy) > 18) return true;
    const nummer = s.noterTatt % s.melodilengde;
    s.noterTatt++;
    hendelser.push({ type: 'note', nummer, x: n.x, y: n.y });
    if (nummer === s.melodilengde - 1) {
      s.bonus += MELODIBONUS;
      hendelser.push({ type: 'melodi' });
    }
    return false;
  });

  // Litt snille treffbokser, så nesten-treff går bra.
  const truffet = s.hindringer.some((h) => {
    const { bredde, hoyde } = HINDRE[h.type];
    return Math.abs(h.x - px) < (bredde + SPILLER.bredde) / 2 - 7 && s.y < hoyde - 7;
  });
  if (truffet) {
    s.slutt = true;
    hendelser.push({ type: 'krasj' });
  }
  return hendelser;
}

// Ett hinder, ofte med noter i bue over eller på rekke etterpå.
function lagBolk(s) {
  const r = s.tilfeldig;
  const x = s.bredde + 60;
  const typer = s.tid < 8 ? ['kjegle'] : s.tid < 20 ? ['kjegle', 'bom'] : Object.keys(HINDRE);
  s.hindringer.push({ type: typer[Math.floor(r() * typer.length)], x });

  const pause = s.fart * (1.25 + r() * 0.7);

  if (r() < 0.6) {
    for (const t of [-0.15, 0, 0.15]) {
      s.noter.push({ x: x + t * s.fart, y: 135 - (TYNGDE * t * t) / 2 });
    }
  }
  if (r() < 0.65) {
    const antall = 2 + Math.floor(r() * 2);
    const midt = x + pause / 2;
    for (let i = 0; i < antall; i++) s.noter.push({ x: midt + (i - (antall - 1) / 2) * 42, y: 34 });
  }
  s.tilNeste += pause;
}
