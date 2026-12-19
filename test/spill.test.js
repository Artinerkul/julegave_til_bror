import test from 'node:test';
import assert from 'node:assert/strict';
import { nyttSpill, oppdater, trykk, slipp, spillerX, poeng, HINDRE } from '../src/spill-logikk.js';

const STEG = 1 / 120;

function froTall(fro) {
  return () => {
    fro = (fro * 1664525 + 1013904223) >>> 0;
    return fro / 2 ** 32;
  };
}

// Hopper når neste hinder er nær nok.
function bot(bredde, fro, sekunder) {
  const s = nyttSpill(bredde, 30, froTall(fro));
  while (s.tid < sekunder && !s.slutt) {
    const x = spillerX(s);
    const neste = s.hindringer.find((h) => h.x + HINDRE[h.type].bredde / 2 > x - 15);
    if (s.y === 0 && neste && neste.x - x < s.fart * 0.34) trykk(s);
    if (s.y > 0 && s.vy < 0) slipp(s);
    oppdater(s, STEG);
  }
  return s;
}

test('banen kan alltid klares, også i full fart', () => {
  for (const bredde of [390, 455, 1200]) {
    for (let fro = 1; fro <= 30; fro++) {
      const s = bot(bredde, fro, 150);
      assert.equal(s.slutt, false, `bredde ${bredde}, frø ${fro}, krasj etter ${s.tid.toFixed(1)} s`);
      assert.ok(s.noterTatt > 40, `bare ${s.noterTatt} noter`);
    }
  }
});

test('uten hopp blir det krasj', () => {
  const s = nyttSpill(390, 30, froTall(1));
  while (s.tid < 10 && !s.slutt) oppdater(s, STEG);
  assert.equal(s.slutt, true);
});

test('å holde gir høyere hopp enn et kort trykk', () => {
  const topp = (hold) => {
    const s = nyttSpill(390, 30, froTall(1));
    trykk(s);
    let maks = 0;
    for (let t = 0; t < 0.8; t += STEG) {
      if (t > hold) slipp(s);
      oppdater(s, STEG);
      maks = Math.max(maks, s.y);
    }
    return maks;
  };
  assert.ok(topp(0.5) > topp(0.05) + 40);
  assert.ok(topp(0.05) > HINDRE.kjegle.hoyde);
});

test('hele melodien gir bonus', () => {
  const s = nyttSpill(390, 2, froTall(1));
  s.noter = [1, 2].map(() => ({ x: spillerX(s), y: 30 }));
  const typer = oppdater(s, STEG).map((h) => h.type);
  assert.deepEqual(typer, ['note', 'note', 'melodi']);
  assert.equal(poeng(s), 120);
});
