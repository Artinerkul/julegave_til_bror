import { HINDRE, spillerX } from './spill-logikk.js';

const NEON = '#3df5d0';
const ROSA = '#ff4d8d';
const GUL = '#ffd23f';
const LYS = '#eef1ff';
const MORK = '#0b0d1a';

// Fast «tilfeldig» tall per hus, så byen ser lik ut hele tiden.
const fast = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

export function tegnSpill(c, s, { bredde, hoyde, skala, effekter, rist, utseende = {} }) {
  c.setTransform(skala, 0, 0, skala, 0, 0);
  const bakke = Math.round(hoyde * 0.7);

  const himmel = c.createLinearGradient(0, 0, 0, bakke);
  himmel.addColorStop(0, MORK);
  himmel.addColorStop(0.65, '#1c1a48');
  himmel.addColorStop(1, '#5b2a6e');
  c.fillStyle = himmel;
  c.fillRect(0, 0, bredde, hoyde);

  if (rist) c.translate(Math.sin(rist * 40) * 7 * rist, Math.cos(rist * 33) * 5 * rist);

  c.fillStyle = '#ffb3c8';
  c.beginPath();
  c.arc(bredde * 0.74, bakke - 215, 34, 0, Math.PI * 2);
  c.fill();

  by(c, bredde, bakke, s.avstand * 0.12, 58, 190, '#2a2358', null, 1);
  by(c, bredde, bakke, s.avstand * 0.3, 74, 120, '#15152f', '#ffd98a', 50);
  vei(c, bredde, hoyde, bakke, s.avstand);

  for (const n of s.noter) if (n.x < bredde + 30) note(c, n.x, bakke - n.y, s.takt);
  for (const h of s.hindringer) if (h.x < bredde + 80) hinder(c, h, bakke, s.takt);
  syklist(c, spillerX(s), bakke - s.y, s, SYKLER[utseende.sykkel] ?? SYKLER.neon);
  if (utseende.tittel) tittel(c, spillerX(s), bakke - s.y, utseende.tittel, utseende.tittel === 'Kongen av konger');

  c.textAlign = 'center';
  for (const e of effekter) {
    const t = Math.max(0, e.alder) / 0.8;
    c.globalAlpha = 1 - t;
    c.fillStyle = GUL;
    c.font = '800 20px system-ui, sans-serif';
    c.fillText(e.tekst, e.x, bakke - e.y - 20 - t * 40);
  }
  c.globalAlpha = 1;
}

function by(c, bredde, bakke, forskyvning, b, maksHoyde, farge, vindu, fro) {
  const forste = Math.floor(forskyvning / b);
  for (let i = forste; i * b - forskyvning < bredde; i++) {
    const x = i * b - forskyvning;
    const h = maksHoyde * (0.4 + fast(i + fro) * 0.6);
    c.fillStyle = farge;
    c.fillRect(x, bakke - h, b - 6, h);
    if (!vindu) continue;
    c.fillStyle = vindu;
    for (let r = 0; r * 18 < h - 26; r++) {
      for (let k = 0; k < 4; k++) {
        if (fast(i * 31 + r * 7 + k + fro) > 0.68) c.fillRect(x + 9 + k * 14, bakke - h + 10 + r * 18, 6, 8);
      }
    }
  }
}

// Veien er et klaviatur sett ovenfra. To svarte, tre svarte, som på et piano.
function vei(c, bredde, hoyde, bakke, avstand) {
  const t = 46;
  const dybde = hoyde - bakke;
  c.fillStyle = '#cfd6f5';
  c.fillRect(-10, bakke, bredde + 20, dybde + 10);
  const forste = Math.floor(avstand / t) - 1;
  for (let i = forste; i * t - avstand < bredde + t; i++) {
    const x = i * t - avstand;
    c.fillStyle = '#6a73a6';
    c.fillRect(x - 1, bakke, 2, dybde + 10);
    if (![2, 6].includes(((i % 7) + 7) % 7)) {
      c.fillStyle = MORK;
      c.beginPath();
      c.roundRect(x + t - 13, bakke, 26, Math.min(dybde * 0.58, 120), [0, 0, 5, 5]);
      c.fill();
    }
  }
  c.fillStyle = NEON;
  c.fillRect(-10, bakke - 1, bredde + 20, 5);
}

// Notene dunker på slaget.
function note(c, x, y, takt) {
  c.save();
  c.translate(x, y);
  const dunk = 1 + 0.22 * (1 - (takt % 1)) ** 3;
  c.scale(dunk, dunk);
  c.fillStyle = 'rgba(255,210,63,.2)';
  c.beginPath();
  c.arc(0, 0, 19, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = GUL;
  c.beginPath();
  c.ellipse(-4, 8, 7, 5, -0.4, 0, Math.PI * 2);
  c.fill();
  c.fillRect(0.5, -13, 2.6, 21);
  c.beginPath();
  c.moveTo(1, -13);
  c.quadraticCurveTo(13, -8, 10, 3);
  c.quadraticCurveTo(8, -4, 1, -5);
  c.fill();
  c.restore();
}

function hinder(c, h, bakke, takt) {
  const { bredde: b, hoyde } = HINDRE[h.type];
  c.save();
  c.translate(h.x, bakke);
  if (h.type === 'kjegle') {
    c.fillStyle = '#ff7a2f';
    c.beginPath();
    c.moveTo(-4, -hoyde);
    c.lineTo(4, -hoyde);
    c.lineTo(11, -4);
    c.lineTo(-11, -4);
    c.fill();
    c.fillStyle = LYS;
    c.beginPath();
    c.moveTo(-6.3, -hoyde + 10);
    c.lineTo(6.3, -hoyde + 10);
    c.lineTo(8.6, -hoyde + 19);
    c.lineTo(-8.6, -hoyde + 19);
    c.fill();
    c.fillStyle = '#c9501a';
    c.fillRect(-b / 2, -5, b, 5);
  } else if (h.type === 'bom') {
    c.fillStyle = '#8d95c4';
    c.fillRect(-b / 2 + 5, -hoyde, 5, hoyde);
    c.fillRect(-2, -hoyde, 5, hoyde);
    c.fillRect(b / 2 - 10, -hoyde, 5, hoyde);
    c.beginPath();
    c.roundRect(-b / 2, -hoyde, b, 19, 3);
    c.fillStyle = LYS;
    c.fill();
    c.clip();
    c.fillStyle = ROSA;
    for (let x = -b / 2 - 10; x < b / 2 + 10; x += 18) {
      c.beginPath();
      c.moveTo(x, -hoyde + 19);
      c.lineTo(x + 9, -hoyde + 19);
      c.lineTo(x + 19, -hoyde);
      c.lineTo(x + 10, -hoyde);
      c.fill();
    }
  } else if (h.type === 'drone') {
    // Må kjøres under
    c.strokeStyle = LYS;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-b / 2, -hoyde + 6);
    c.lineTo(b / 2, -hoyde + 6);
    c.stroke();
    c.fillStyle = 'rgba(238,241,255,.6)';
    const vinge = 4 + Math.abs(Math.sin(takt * 25)) * 8;
    for (const side of [-1, 1]) c.fillRect((side * b) / 2 - vinge, -hoyde, vinge * 2, 3);
    c.fillStyle = ROSA;
    c.beginPath();
    c.roundRect(-12, -hoyde + 5, 24, 21, 7);
    c.fill();
    c.fillStyle = takt % 1 < 0.4 ? GUL : MORK;
    c.beginPath();
    c.arc(0, -hoyde + 16, 5, 0, Math.PI * 2);
    c.fill();
  } else {
    c.fillStyle = '#272c52';
    c.strokeStyle = ROSA;
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-b / 2 + 1, -hoyde + 1, b - 2, hoyde - 1, 4);
    c.fill();
    c.stroke();
    for (const [y, r] of [[-hoyde + 15, 6], [-hoyde + 40, 11], [-17, 11]]) {
      c.fillStyle = MORK;
      c.beginPath();
      c.arc(0, y, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }
  c.restore();
}

// Fargene til hver sykkel. hale = hva som henger etter den.
export const SYKLER = {
  neon: { ramme: NEON, styre: LYS, hjul: LYS },
  lyn: { ramme: GUL, styre: '#7cf3ff', hjul: '#7cf3ff', hale: 'lyn' },
  gull: { ramme: '#ffcf4a', styre: '#fff2b0', hjul: '#ffcf4a', hale: 'glitter' },
  regnbue: { ramme: 'regnbue', styre: LYS, hjul: LYS, hale: 'regnbue' },
};

// Tittelen svever over hodet, i gull for kongen.
function tittel(c, x, y, tekst, konge) {
  c.save();
  c.font = `800 ${konge ? 13 : 12}px system-ui, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const b = c.measureText(tekst).width + 16;
  // Hold skiltet innenfor skjermen når spilleren står langt til venstre.
  x = Math.max(b / 2 + 4, x);
  const ty = y - 98;
  c.fillStyle = konge ? 'rgba(60,40,0,.85)' : 'rgba(11,13,26,.75)';
  c.strokeStyle = konge ? GUL : 'rgba(238,241,255,.35)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.roundRect(x - b / 2, ty - 11, b, 22, 11);
  c.fill();
  c.stroke();
  if (konge) {
    c.fillStyle = GUL;
    c.beginPath();
    c.moveTo(x - 9, ty - 14);
    c.lineTo(x - 9, ty - 23);
    c.lineTo(x - 4.5, ty - 18);
    c.lineTo(x, ty - 25);
    c.lineTo(x + 4.5, ty - 18);
    c.lineTo(x + 9, ty - 23);
    c.lineTo(x + 9, ty - 14);
    c.fill();
  }
  c.fillStyle = konge ? GUL : LYS;
  c.fillText(tekst, x, ty + 0.5);
  c.restore();
}

function hale(c, type, x, y, takt) {
  if (!type) return;
  c.save();
  if (type === 'regnbue') {
    ['#ff4d6d', '#ffa63d', '#ffe14d', '#4dff9a', '#4dc3ff', '#9a6bff'].forEach((farge, i) => {
      c.fillStyle = farge;
      c.globalAlpha = 0.85;
      for (let k = 0; k < 7; k++) {
        const bolge = Math.sin(takt * Math.PI * 2 - k * 0.9) * 2;
        c.fillRect(x - 26 - k * 12, y - 34 + i * 4 + bolge, 12.5, 4);
      }
    });
  } else if (type === 'lyn') {
    c.strokeStyle = '#7cf3ff';
    c.lineWidth = 2.5;
    c.lineJoin = 'round';
    for (const [dy, fase] of [[-14, 0], [-30, 0.5]]) {
      c.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin((takt + fase) * Math.PI * 2));
      c.beginPath();
      c.moveTo(x - 22, y + dy);
      for (let k = 1; k <= 5; k++) c.lineTo(x - 22 - k * 11, y + dy + (k % 2 ? -6 : 6));
      c.stroke();
    }
  } else if (type === 'glitter') {
    c.fillStyle = '#fff2b0';
    for (let k = 0; k < 9; k++) {
      const alder = (takt * 2 + k / 9) % 1;
      const gx = x - 24 - alder * 70;
      const gy = y - 10 - ((k * 37) % 40) + alder * 8;
      const r = 3.5 * (1 - alder);
      c.globalAlpha = 1 - alder;
      c.beginPath();
      c.moveTo(gx, gy - r * 2);
      c.lineTo(gx + r * 0.6, gy);
      c.lineTo(gx, gy + r * 2);
      c.lineTo(gx - r * 0.6, gy);
      c.fill();
    }
  }
  c.restore();
}

export function syklist(c, x, y, s, farger = SYKLER.neon) {
  hale(c, farger.hale, x, y, s.takt ?? 0);
  c.save();
  c.translate(x, y);
  c.rotate(s.slutt ? -0.5 : -Math.max(-0.22, Math.min(0.22, s.vy / 1000)));
  // Wheelie: vipp rundt bakhjulet
  c.translate(-20, -6);
  c.rotate(-Math.sqrt(s.wheelie) * 1.05);
  c.translate(20, 6);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  const strek = (farge, tykkelse, ...p) => {
    c.strokeStyle = farge;
    c.lineWidth = tykkelse;
    c.beginPath();
    p.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.stroke();
  };

  // Elsparkesykkel
  let ramme = farger.ramme;
  if (ramme === 'regnbue') {
    ramme = c.createLinearGradient(-20, 0, 20, -46);
    ['#ff4d6d', '#ffe14d', '#4dff9a', '#4dc3ff', '#9a6bff'].forEach((f, i) => ramme.addColorStop(i / 4, f));
  }
  strek(ramme, 5, [-19, -9], [13, -9]);
  strek(ramme, 4, [18, -8], [12, -45]);
  strek(farger.styre, 4, [7, -45], [14, -46]);
  for (const hx of [-20, 19]) {
    c.fillStyle = MORK;
    c.strokeStyle = farger.hjul;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(hx, -6, 5.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    const v = s.avstand / 6;
    strek(farger.hjul, 1.5, [hx, -6], [hx + Math.cos(v) * 5, -6 + Math.sin(v) * 5]);
  }

  // Føreren: bøyer knærne når han er på bakken
  const ned = s.y > 0 ? 0 : 2;
  strek('#5b7cff', 6, [-10, -13], [-5 - ned, -24], [-6, -34 + ned]);
  strek('#4564e0', 6, [2, -13], [3 + ned, -24], [-5, -34 + ned]);
  strek(LYS, 5, [-12, -12], [-6, -12]);
  strek(LYS, 5, [0, -12], [6, -12]);
  strek(ROSA, 12, [-6, -37 + ned], [-3, -50 + ned]);
  strek(ROSA, 5, [-2, -50 + ned], [4, -43 + ned], [11, -46]);
  c.fillStyle = '#e0a87e';
  c.beginPath();
  c.arc(0, -64 + ned, 8, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = GUL;
  c.beginPath();
  c.arc(-0.5, -66 + ned, 9.5, Math.PI * 0.95, Math.PI * 2.02);
  c.lineTo(12, -65 + ned);
  c.fill();
  c.restore();
}
