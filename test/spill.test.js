import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/spill-logikk.js';
import { MELODIER } from '../src/melodier.js';

const STEG = 1 / 120;

function froTall(fro) {
  return () => {
    fro = (fro * 1664525 + 1013904223) >>> 0;
    return fro / 2 ** 32;
  };
}

// Følger den planlagte ruten, med valgfri feil i timingen (sekunder).
function bot({ melodi = MELODIER.bjelleklang, bredde = 390, fro = 1, runder = 6, feil = 0, trykktid = 0.07 }) {
  const s = L.nyttSpill(bredde, melodi, froTall(fro));
  const avvik = froTall(fro + 1000);
  const ferdig = new Set();
  let slippVed = 0;
  let tid = 0;
  const toner = [];
  while (s.runde < runder && !s.slutt) {
    for (const h of s.hindringer) {
      const { hopp } = L.HINDRE[h.type];
      if (hopp === 'under' || ferdig.has(h)) continue;
      h.avvik ??= (avvik() * 2 - 1) * feil;
      if (s.takt >= h.fra + (h.avvik * L.tempo(s)) / 60) {
        ferdig.add(h);
        L.trykk(s);
        slippVed = tid + (hopp === 'kort' ? trykktid : 0.45);
      }
    }
    if (tid >= slippVed) L.slipp(s);
    for (const e of L.oppdater(s, STEG)) if (e.type === 'note') toner.push({ midi: e.midi, takt: s.takt });
    tid += STEG;
  }
  return { s, toner, tid };
}

test('ukjente toner gir feil i stedet for stillhet', async () => {
  const { midi } = await import('../src/melodier.js');
  assert.equal(midi('A#4'), 70);
  assert.throws(() => midi('Bb4'), /Bb4/);
  assert.throws(() => midi('H4'), /H4/);
});

test('taktene går opp og har én akkord hver', () => {
  for (const m of Object.values(MELODIER)) {
    for (const n of m.noter) assert.ok(Number.isInteger(n.midi), m.navn);
    assert.equal(m.lengde, m.akkorder.length * m.taktslag, m.navn);
  }
});

test('god timing spiller hele melodien, i riktig rekkefølge og på slaget', () => {
  for (const melodi of Object.values(MELODIER)) {
    for (let fro = 1; fro <= 40; fro++) {
      const trykktid = [0.06, 0.07, 0.08, 0.09][fro % 4];
      const { s, toner } = bot({ melodi, fro, trykktid, runder: 4 });
      assert.equal(s.slutt, false, `frø ${fro}: krasj på slag ${s.takt.toFixed(1)}`);
      assert.equal(s.noterBommet, 0, `${melodi.navn}, frø ${fro}: bommet ${s.noterBommet}`);
      toner.forEach((t, i) => {
        const n = melodi.noter[i % melodi.noter.length];
        const ved = L.INTRO + Math.floor(i / melodi.noter.length) * melodi.lengde + n.slag;
        assert.equal(t.midi, n.midi);
        assert.ok(t.takt - ved >= 0 && t.takt - ved < 0.04);
      });
    }
  }
});

test('45 ms unøyaktig timing overlever første runde', () => {
  for (let i = 0; i < 120; i++) {
    const fro = i + 1;
    const melodi = Object.values(MELODIER)[i % Object.keys(MELODIER).length];
    const { s } = bot({ melodi, fro, runder: 1, feil: 0.045 });
    assert.equal(s.slutt, false, `${melodi.navn}, frø ${fro}: krasj på slag ${s.takt.toFixed(1)}`);
  }
});

test('uten hopp blir det krasj fort', () => {
  const s = L.nyttSpill(390, MELODIER.bjelleklang, froTall(1));
  while (s.takt < 12 && !s.slutt) L.oppdater(s, STEG);
  assert.equal(s.slutt, true);
});

test('tempoet øker for hver runde', () => {
  const s = L.nyttSpill(390, MELODIER.bjelleklang, froTall(1));
  const tempoer = [0, 1, 2, 3, 4, 9].map((runde) => L.tempo({ ...s, runde }));
  assert.deepEqual(tempoer, [150, 166, 182, 198, 214, 216]);
});

test('en bom bryter rekken', () => {
  const s = L.nyttSpill(390, MELODIER.bjelleklang, froTall(1));
  s.rekke = 30;
  s.hindringer = [];
  s.noter = [{ slag: 0.001, midi: 60, y: 400 }];
  assert.ok(L.oppdater(s, STEG).some((h) => h.type === 'rekkeBrutt'));
  assert.equal(L.ganger(s), 1);
});

function tomBane() {
  const s = L.nyttSpill(390, MELODIER.bjelleklang, froTall(1));
  s.hindringer = [];
  s.noter = [];
  return s;
}

test('bom på en note gir promp i notens egen tone', () => {
  const s = tomBane();
  s.noter = [{ slag: 0.001, midi: 67, y: 400 }];
  assert.deepEqual(L.oppdater(s, STEG).find((h) => h.type === 'bom'), { type: 'bom', midi: 67 });
});

test('wheelie gir doble poeng på bakken, men ikke i lufta', () => {
  const s = tomBane();
  L.wheelie(s, true);
  s.noter = [{ slag: 0.5, midi: 60, y: 33 }];
  while (s.takt < 0.6) L.oppdater(s, STEG);
  assert.equal(L.poeng(s), 20);
  L.trykk(s);
  while (s.y < 40) L.oppdater(s, STEG);
  s.noter = [{ slag: s.takt, midi: 60, y: s.y + 30 }];
  L.oppdater(s, STEG);
  assert.equal(L.poeng(s), 30);
});

test('for lang wheelie tipper, men å slippe i tide går bra', () => {
  const s = tomBane();
  L.wheelie(s, true);
  while (s.takt < 2.7) L.oppdater(s, STEG);
  assert.equal(s.slutt, false);
  L.wheelie(s, false);
  while (s.takt < 3.3) L.oppdater(s, STEG);
  assert.equal(s.wheelie, 0);
  L.wheelie(s, true);
  while (s.takt < 6.5 && !s.slutt) {
    s.hindringer = [];
    L.oppdater(s, STEG);
  }
  assert.equal(s.slutt, true);
});
