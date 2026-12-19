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

export function tegnSpill(c, s, { bredde, hoyde, skala, effekter, rist }) {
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
  syklist(c, spillerX(s), bakke - s.y, s);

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

function syklist(c, x, y, s) {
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
  strek(NEON, 5, [-19, -9], [13, -9]);
  strek(NEON, 4, [18, -8], [12, -45]);
  strek(LYS, 4, [7, -45], [14, -46]);
  for (const hx of [-20, 19]) {
    c.fillStyle = MORK;
    c.strokeStyle = LYS;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(hx, -6, 5.5, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    const v = s.avstand / 6;
    strek(LYS, 1.5, [hx, -6], [hx + Math.cos(v) * 5, -6 + Math.sin(v) * 5]);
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
