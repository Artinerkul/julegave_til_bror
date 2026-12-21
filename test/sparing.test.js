import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/sparing.js';

test('Kongen av konger er dyrest', () => {
  const dyrest = S.VARER.reduce((a, b) => (b.pris > a.pris ? b : a));
  assert.equal(dyrest.id, 'konge');
});

test('alt kan kjøpes på 10–15 runder for en vanlig spiller', () => {
  // Typiske poeng per runde fra simulering: nybegynner ~150, middels ~600, flink ~3000.
  const runderFor = (poeng) => {
    const p = S.lastProfil();
    const igjen = () => S.VARER.filter((v) => !p.eier.includes(v.id));
    let runder = 0;
    while (igjen().length) {
      runder++;
      p.mynter += S.mynterFor(poeng * S.poengGanger(p));
      // Kjøper det billigste som er lov, så snart det går
      for (const v of igjen().sort((a, b) => a.pris - b.pris)) S.kjop(p, v.id);
    }
    return runder;
  };
  const middels = runderFor(600);
  assert.ok(middels >= 10 && middels <= 15, `middels: ${middels} runder`);
  assert.ok(runderFor(3000) < 10, 'flink');
  assert.ok(runderFor(150) <= 30, 'nybegynner');
});

test('kjøp trekker mynter, krav og pris stoppes', () => {
  const p = S.lastProfil();
  p.mynter = 150;
  assert.equal(S.hvorforIkke(p, 'boost2'), 'krever');
  assert.equal(S.kjop(p, 'boost15'), true);
  assert.equal(p.mynter, 50);
  assert.equal(S.poengGanger(p), 1.5);
  assert.equal(S.hvorforIkke(p, 'boost15'), 'eier');
  assert.equal(S.hvorforIkke(p, 'boost2'), 'for-dyr');
  assert.equal(S.kjop(p, 'boost2'), false);
  assert.equal(p.mynter, 50);
});

test('kjøpt sykkel og tittel tas i bruk, og man kan bytte tilbake', () => {
  const p = S.lastProfil();
  p.mynter = 1000;
  S.kjop(p, 'gull');
  S.kjop(p, 'konge');
  assert.equal(p.sykkel, 'gull');
  assert.equal(p.tittel, 'konge');
  assert.equal(S.velg(p, 'neon'), true);
  assert.equal(S.velg(p, 'regnbue'), false);
  assert.equal(p.sykkel, 'neon');
});
