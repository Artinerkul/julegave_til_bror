import test from 'node:test';
import assert from 'node:assert/strict';
import { innhold } from '../src/innhold.js';

test('alle quizspørsmål har et gyldig riktig svar og en fun fact', () => {
  assert.ok(innhold.quiz.sporsmal.length > 0);
  for (const s of innhold.quiz.sporsmal) {
    assert.ok(Number.isInteger(s.riktig) && s.riktig >= 1 && s.riktig <= s.svar.length, s.tekst);
    assert.ok(s.tekst && s.fakta);
  }
});
