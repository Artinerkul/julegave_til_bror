import { innhold } from './innhold.js';
import { visGave } from './gave.js';
import { visMeny } from './meny.js';

const app = document.querySelector('#app');
const NOKKEL = 'gave-apnet';

// localStorage kan være sperret i privat modus, så feil ignoreres.
function erApnet() {
  try {
    return localStorage.getItem(NOKKEL) === 'ja';
  } catch {
    return false;
  }
}

function lagreApnet() {
  try {
    localStorage.setItem(NOKKEL, 'ja');
  } catch {
    // Gaven vises bare på nytt neste gang.
  }
}

function tilMeny() {
  visMeny(app, { onGave: innhold.julemodus ? tilGave : null });
}

function tilGave() {
  visGave(app, {
    onStart() {
      lagreApnet();
      tilMeny();
    },
  });
}

if (innhold.julemodus && !erApnet()) tilGave();
else tilMeny();
