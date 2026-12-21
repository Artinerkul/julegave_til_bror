import test from 'node:test';
import assert from 'node:assert/strict';
import { innhold } from '../src/innhold.js';

test('alle quizspørsmål har et gyldig riktig svar', () => {
  assert.ok(innhold.quiz.sporsmal.length > 0);
  for (const s of innhold.quiz.sporsmal) {
    assert.ok(Number.isInteger(s.riktig) && s.riktig >= 1 && s.riktig <= s.svar.length, s.tekst);
    assert.ok(s.tekst && s.svar.every(Boolean));
  }
});

test('rebusoppgavene gir koden til låsen', () => {
  const { oppgaver, kode } = innhold.rebus;
  assert.match(kode, /^\d+$/);
  assert.equal(kode.length, oppgaver.length);

  // 1: 🎄 + 🎄 + 🎄 = 18, 🎄 − ⭐ = 4, ⭐ × 🎁 + 🎄 = 14. Spør om 🎄 − 🎁 ÷ ⭐.
  const tre = 18 / 3;
  const stjerne = tre - 4;
  const gave = (14 - tre) / stjerne;
  const svar1 = tre - gave / stjerne;

  // 2: 48 pepperkaker, en fjerdedel bort, så halvparten, resten på 3 alver.
  const etterReinsdyr = 48 - 48 / 4;
  const svar2 = (etterReinsdyr - etterReinsdyr / 2) / 3;

  // 3: Fibonacci, siste siffer i tallet etter 8.
  const svar3 = (5 + 8) % 10;

  assert.equal(`${svar1}${svar2}${svar3}`, kode);
});

test('pepperkakebildet viser like mange kaker som oppgaven', () => {
  const pepperkaker = innhold.rebus.oppgaver.find((o) => o.bilde);
  assert.ok(pepperkaker.linjer[0].includes(`${pepperkaker.bilde.kaker} pepperkaker`));
});
