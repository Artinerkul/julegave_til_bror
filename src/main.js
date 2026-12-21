import { innhold } from './innhold.js';
import { visGave } from './gave.js';
import { visMeny } from './meny.js';
import { visQuiz } from './quiz.js';
import { visRebus } from './rebus.js';
import { visButikk } from './butikk.js';
import { visSpill } from './spill.js';
import { hent, lagre } from './verktoy.js';

const app = document.querySelector('#app');

const sider = {
  spill: () => visSpill(app, { onMeny: tilMeny, onButikk: () => sider.butikk() }),
  quiz: () => visQuiz(app, { onMeny: tilMeny }),
  rebus: () => visRebus(app, { onMeny: tilMeny }),
  butikk: () => visButikk(app, { onTilbake: () => sider.spill() }),
};

function tilMeny() {
  visMeny(app, {
    onValg: (id) => sider[id](),
    onGave: innhold.julemodus ? tilGave : null,
  });
}

function tilGave() {
  visGave(app, {
    onStart() {
      lagre('gave-apnet', 'ja');
      tilMeny();
    },
  });
}

if (innhold.julemodus && hent('gave-apnet') !== 'ja') tilGave();
else tilMeny();
