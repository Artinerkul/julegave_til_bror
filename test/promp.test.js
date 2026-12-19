import test from 'node:test';
import assert from 'node:assert/strict';
import { lagPromp, VARIANTER } from '../src/promp.js';

// Finner grunntonen i midten av lyden med autokorrelasjon.
function tone(lyd, rate, mal) {
  const fra = Math.round(lyd.length * 0.12);
  const til = Math.round(lyd.length * 0.6);
  let best = 0;
  let periode = 0;
  for (let p = Math.floor(rate / (mal * 1.4)); p <= rate / (mal * 0.7); p++) {
    let sum = 0;
    for (let i = fra; i < til - p; i++) sum += lyd[i] * lyd[i + p];
    sum /= til - fra - p;
    if (sum > best) [best, periode] = [sum, p];
  }
  return rate / periode;
}

test('fjerten holder tonen og klipper ikke', () => {
  const rate = 44100;
  for (const variant of Object.keys(VARIANTER)) {
    for (const f of [131, 165, 220, 262, 330]) {
      const avvik = [];
      for (let i = 0; i < 9; i++) {
        const lyd = lagPromp(rate, f, variant);
        assert.ok(lyd.every((v) => Math.abs(v) <= 1));
        avvik.push(Math.abs(12 * Math.log2(tone(lyd, rate, f) / f)));
      }
      avvik.sort((a, b) => a - b);
      assert.ok(avvik[4] < 0.5, `${variant} ${f} Hz: ${avvik[4].toFixed(2)} halvtoner feil`);
    }
  }
});
