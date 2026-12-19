import { rolig } from './verktoy.js';

// Gavepapir på canvas. Arket deles i ujevne biter som rives løs og faller.

const ANDEL_FOR_APNING = 0.55;
const tilfeldig = (min, maks) => min + Math.random() * (maks - min);

export function lagPapir(lerret, { til, fra, onForsteRift, onApnet, onFerdig }) {
  const ctx = lerret.getContext('2d');
  let bredde = 0;
  let hoyde = 0;
  let skala = 1;
  let original; // urørt papir, brukes som tekstur på bitene som faller
  let ark; // papiret som er igjen
  let biter = [];
  let fallende = [];
  let revet = 0;
  let apnet = false;
  let ramme = 0;
  let forrigeTid = 0;
  let forrigePunkt = null;

  function bygg() {
    bredde = lerret.clientWidth;
    hoyde = lerret.clientHeight;
    if (!bredde || !hoyde) return;
    skala = Math.min(devicePixelRatio || 1, 2);
    lerret.width = Math.round(bredde * skala);
    lerret.height = Math.round(hoyde * skala);
    original = nyttLerret();
    tegnPapir(original.getContext('2d'), bredde, hoyde, til, fra);
    ark = nyttLerret();
    ark.getContext('2d').drawImage(original, 0, 0, bredde, hoyde);
    biter = lagBiter(bredde, hoyde);
    fallende = [];
    revet = 0;
    tegn();
  }

  function nyttLerret() {
    const c = document.createElement('canvas');
    c.width = lerret.width;
    c.height = lerret.height;
    c.getContext('2d').scale(skala, skala);
    return c;
  }

  function tegn() {
    ctx.setTransform(skala, 0, 0, skala, 0, 0);
    ctx.clearRect(0, 0, bredde, hoyde);
    ctx.drawImage(ark, 0, 0, bredde, hoyde);
    for (const f of fallende) {
      if (f.vent > 0) continue;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.vinkel);
      ctx.scale(Math.cos(f.vipp), 1);
      ctx.translate(-f.bit.x, -f.bit.y);
      ctx.save();
      ctx.clip(f.bit.sti);
      ctx.drawImage(original, 0, 0, bredde, hoyde);
      ctx.restore();
      ctx.strokeStyle = '#fff6ea';
      ctx.lineWidth = 2.5;
      ctx.stroke(f.bit.sti);
      ctx.restore();
    }
  }

  function rivBit(bit, dx = 0, dy = 0, vent = 0) {
    if (bit.revet) return;
    bit.revet = true;
    revet++;
    fallende.push({
      bit,
      x: bit.x,
      y: bit.y,
      vx: dx * 9 + tilfeldig(-50, 50),
      vy: dy * 9 - tilfeldig(40, 150),
      vinkel: 0,
      spinn: tilfeldig(-3, 3),
      vipp: 0,
      vippFart: tilfeldig(-3, 3),
      vent,
    });
    if (vent <= 0) fjernFraArk(bit);
    if (revet === 1) onForsteRift();
    if (!apnet && revet / biter.length >= ANDEL_FOR_APNING) rivAlt();
    start();
  }

  function fjernFraArk(bit) {
    const a = ark.getContext('2d');
    // Hvit, revet kant på naboene, så fjernes selve biten.
    a.globalCompositeOperation = 'source-atop';
    a.strokeStyle = '#fff6ea';
    a.lineWidth = 9;
    a.lineJoin = 'round';
    a.stroke(bit.sti);
    a.globalCompositeOperation = 'destination-out';
    a.fill(bit.sti);
    a.lineWidth = 1;
    a.stroke(bit.sti);
    a.globalCompositeOperation = 'source-over';
  }

  function rivAlt() {
    if (apnet) return;
    apnet = true;
    if (rolig()) {
      stopp();
      onApnet();
      onFerdig();
      return;
    }
    for (const bit of biter) rivBit(bit, 0, 0, tilfeldig(0.05, 0.5));
    onApnet();
  }

  function start() {
    if (ramme) return;
    forrigeTid = performance.now();
    ramme = requestAnimationFrame(steg);
  }

  function steg(tid) {
    const dt = Math.min((tid - forrigeTid) / 1000, 0.04);
    forrigeTid = tid;
    for (const f of fallende) {
      if (f.vent > 0) {
        f.vent -= dt;
        if (f.vent <= 0) fjernFraArk(f.bit);
        continue;
      }
      f.vy += 1300 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vinkel += f.spinn * dt;
      f.vipp += f.vippFart * dt;
    }
    fallende = fallende.filter((f) => f.y < hoyde + 160);
    tegn();
    if (fallende.length) {
      ramme = requestAnimationFrame(steg);
    } else {
      ramme = 0;
      if (apnet) {
        stopp();
        onFerdig();
      }
    }
  }

  function rivVed(x, y, dx, dy) {
    const bit = biter.find((b) => !b.revet && ctx.isPointInPath(b.sti, x * skala, y * skala));
    if (bit) rivBit(bit, dx, dy);
  }

  function ned(e) {
    if (apnet) return;
    lerret.setPointerCapture(e.pointerId);
    forrigePunkt = { x: e.offsetX, y: e.offsetY };
    rivVed(e.offsetX, e.offsetY, 0, 0);
  }

  function flytt(e) {
    if (!forrigePunkt || apnet) return;
    const fra = forrigePunkt;
    const dx = e.offsetX - fra.x;
    const dy = e.offsetY - fra.y;
    // Flere punkter langs strøket, så raske sveip ikke hopper over biter.
    const antall = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 14));
    for (let i = 1; i <= antall && !apnet; i++) {
      rivVed(fra.x + (dx * i) / antall, fra.y + (dy * i) / antall, dx, dy);
    }
    forrigePunkt = { x: e.offsetX, y: e.offsetY };
  }

  function opp() {
    forrigePunkt = null;
  }

  const observator = new ResizeObserver(() => {
    const endret = lerret.clientWidth !== bredde || lerret.clientHeight !== hoyde;
    if (endret && !apnet) bygg();
  });

  function stopp() {
    cancelAnimationFrame(ramme);
    ramme = 0;
    observator.disconnect();
  }

  // Uten dette tolker nettleseren raske sveip som rulling med fart,
  // og sluker det første trykket på «Trykk start».
  for (const type of ['touchstart', 'touchmove']) {
    lerret.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  }
  lerret.addEventListener('pointerdown', ned);
  lerret.addEventListener('pointermove', flytt);
  lerret.addEventListener('pointerup', opp);
  lerret.addEventListener('pointercancel', opp);
  bygg();
  observator.observe(lerret);

  return { rivAlt, stopp };
}

// Rutenett med forskjøvede hjørner og taggete kanter. Naboer deler kant.
function lagBiter(b, h) {
  const mal = Math.max(78, Math.min(b, h) / 6);
  const kol = Math.max(4, Math.round(b / mal));
  const rad = Math.max(4, Math.round(h / mal));
  const rb = b / kol;
  const rh = h / rad;

  const hjorner = Array.from({ length: rad + 1 }, (_, r) =>
    Array.from({ length: kol + 1 }, (_, k) => [
      k === 0 ? -2 : k === kol ? b + 2 : (k + tilfeldig(-0.24, 0.24)) * rb,
      r === 0 ? -2 : r === rad ? h + 2 : (r + tilfeldig(-0.24, 0.24)) * rh,
    ]),
  );

  const kant = (p, q, rett) => {
    const punkter = [p];
    const n = 7;
    const lengde = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const ut = rett ? 0 : tilfeldig(-5, 5);
      punkter.push([
        p[0] + (q[0] - p[0]) * t - ((q[1] - p[1]) / lengde) * ut,
        p[1] + (q[1] - p[1]) * t + ((q[0] - p[0]) / lengde) * ut,
      ]);
    }
    punkter.push(q);
    return punkter;
  };

  const vannrett = hjorner.map((rekke, r) =>
    rekke.slice(0, -1).map((p, k) => kant(p, rekke[k + 1], r === 0 || r === rad)),
  );
  const loddrett = hjorner
    .slice(0, -1)
    .map((rekke, r) => rekke.map((p, k) => kant(p, hjorner[r + 1][k], k === 0 || k === kol)));

  const biter = [];
  for (let r = 0; r < rad; r++) {
    for (let k = 0; k < kol; k++) {
      const omriss = [
        ...vannrett[r][k],
        ...loddrett[r][k + 1],
        ...[...vannrett[r + 1][k]].reverse(),
        ...[...loddrett[r][k]].reverse(),
      ];
      const sti = new Path2D();
      omriss.forEach(([x, y], i) => (i ? sti.lineTo(x, y) : sti.moveTo(x, y)));
      sti.closePath();
      biter.push({ sti, x: (k + 0.5) * rb, y: (r + 0.5) * rh, revet: false });
    }
  }
  return biter;
}

function tegnPapir(c, b, h, til, fra) {
  const bunn = c.createLinearGradient(0, 0, b, h);
  bunn.addColorStop(0, '#c9203a');
  bunn.addColorStop(1, '#98132a');
  c.fillStyle = bunn;
  c.fillRect(0, 0, b, h);

  // Mønster: noter, stjerner og piltaster.
  const steg = 62;
  const figurer = [tegnNote, tegnStjerne, tegnPiltast];
  for (let r = 0; r * steg < h + steg; r++) {
    for (let k = 0; k * steg < b + steg; k++) {
      c.save();
      c.translate(k * steg + (r % 2 ? steg / 2 : 0), r * steg + 18);
      c.rotate(((r * 7 + k * 5) % 5) * 0.14 - 0.28);
      c.fillStyle = (r + k) % 2 ? '#f3c46b' : '#f7dfd0';
      figurer[(r + k * 2) % 3](c);
      c.restore();
    }
  }

  // Bretter i papiret.
  for (const [x, styrke] of [[0.24, 0.1], [0.78, 0.13]]) {
    const brett = c.createLinearGradient(b * x - 26, 0, b * x + 26, 0);
    brett.addColorStop(0, 'rgba(0,0,0,0)');
    brett.addColorStop(0.49, `rgba(0,0,0,${styrke})`);
    brett.addColorStop(0.51, `rgba(255,255,255,${styrke})`);
    brett.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = brett;
    c.fillRect(b * x - 26, 0, 52, h);
  }

  const midt = b / 2;
  const kryss = h * 0.36;
  const band = Math.min(54, b * 0.13);
  tegnBand(c, midt - band / 2, 0, band, h, true);
  tegnBand(c, 0, kryss - band / 2, b, band, false);
  tegnSloyfe(c, midt, kryss, Math.min(b * 0.34, 170));
  tegnLapp(c, midt, kryss + Math.min(h * 0.24, 200), Math.min(b * 0.62, 300), til, fra);
}

function tegnNote(c) {
  c.beginPath();
  c.ellipse(-4, 8, 6, 4.5, -0.4, 0, Math.PI * 2);
  c.fill();
  c.fillRect(0, -11, 2.2, 19);
  c.beginPath();
  c.moveTo(0, -11);
  c.quadraticCurveTo(10, -7, 8, 2);
  c.quadraticCurveTo(7, -4, 0, -5);
  c.fill();
}

function tegnStjerne(c) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 4 : 10;
    const v = (i * Math.PI) / 5 - Math.PI / 2;
    c.lineTo(Math.cos(v) * r, Math.sin(v) * r);
  }
  c.fill();
}

function tegnPiltast(c) {
  c.beginPath();
  c.roundRect(-3.5, -10, 7, 20, 2);
  c.roundRect(-10, -3.5, 20, 7, 2);
  c.fill();
}

function tegnBand(c, x, y, b, h, staende) {
  const g = staende ? c.createLinearGradient(x, 0, x + b, 0) : c.createLinearGradient(0, y, 0, y + h);
  for (const [t, farge] of [[0, '#c98f2e'], [0.2, '#f4cd76'], [0.5, '#e2ac48'], [0.8, '#f7d88c'], [1, '#bd8427']]) {
    g.addColorStop(t, farge);
  }
  c.save();
  c.shadowColor = 'rgba(50,0,8,.45)';
  c.shadowBlur = 12;
  c.fillStyle = g;
  c.fillRect(x, y, b, h);
  c.restore();
}

function tegnSloyfe(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.shadowColor = 'rgba(50,0,8,.5)';
  c.shadowBlur = 16;
  c.shadowOffsetY = 6;
  const g = c.createLinearGradient(0, -r * 0.6, 0, r * 0.7);
  g.addColorStop(0, '#fbe09a');
  g.addColorStop(1, '#cc9030');
  for (const s of [-1, 1]) {
    // Hale
    c.fillStyle = '#d39a39';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(s * r * 0.25, r * 0.4, s * r * 0.66, r * 0.72);
    c.lineTo(s * r * 0.42, r * 0.68);
    c.lineTo(s * r * 0.36, r * 0.88);
    c.quadraticCurveTo(s * r * 0.08, r * 0.5, 0, 0);
    c.fill();
    // Løkke
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(s * r * 0.35, -r * 0.75, s * r * 1.1, -r * 0.65, s * r, -r * 0.05);
    c.bezierCurveTo(s * r * 0.95, r * 0.4, s * r * 0.4, r * 0.28, 0, 0);
    c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = 'rgba(120,66,8,.42)';
    c.beginPath();
    c.moveTo(s * r * 0.14, -r * 0.02);
    c.bezierCurveTo(s * r * 0.45, -r * 0.42, s * r * 0.86, -r * 0.4, s * r * 0.82, -r * 0.06);
    c.bezierCurveTo(s * r * 0.76, r * 0.2, s * r * 0.42, r * 0.14, s * r * 0.14, -r * 0.02);
    c.fill();
    c.shadowColor = 'rgba(50,0,8,.5)';
  }
  c.fillStyle = '#f2c766';
  c.beginPath();
  c.roundRect(-r * 0.15, -r * 0.16, r * 0.3, r * 0.32, r * 0.08);
  c.fill();
  c.restore();
}

function tegnLapp(c, x, y, b, til, fra) {
  const h = b * 0.44;
  c.save();
  c.translate(x, y);
  c.rotate(-0.06);
  c.shadowColor = 'rgba(50,0,8,.45)';
  c.shadowBlur = 14;
  c.shadowOffsetY = 5;
  c.fillStyle = '#fff6e6';
  c.beginPath();
  c.roundRect(-b / 2, -h / 2, b, h, 12);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = '#a3172c';
  c.beginPath();
  c.arc(0, -h / 2 + 13, 5, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#4a1a1f';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `italic 700 ${b * 0.15}px Georgia, serif`;
  c.fillText(til, 0, h * 0.02, b * 0.86);
  c.font = `italic ${b * 0.075}px Georgia, serif`;
  c.fillText(fra, 0, h * 0.29, b * 0.86);
  c.restore();
}
