import { innhold } from './innhold.js';
import { el, settTema } from './verktoy.js';
import * as lyd from './lyd.js';

export function visQuiz(app, { onMeny }) {
  settTema('spill', '#0b0d1a');
  document.title = `${innhold.navn} – quiz`;

  const { sporsmal, resultat } = innhold.quiz;
  let riktige = 0;

  const innholdet = el('section');
  const tilbake = el('button', { klasse: 'igjen', type: 'button', tekst: 'Til menyen' });
  tilbake.addEventListener('click', onMeny);
  app.replaceChildren(el('main', { klasse: 'meny quiz' }, innholdet, tilbake));

  function vis(...deler) {
    innholdet.replaceChildren(...deler);
    innholdet.querySelector('h1').focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  function visSporsmal(nr) {
    const s = sporsmal[nr];
    const svar = el('div', { klasse: 'svar' });
    const etterpa = el('div', { klasse: 'etterpa', role: 'status' });

    s.svar.forEach((tekst, i) => {
      const knapp = el('button', { klasse: 'svarknapp', type: 'button', tekst });
      knapp.addEventListener('click', () => velg(i));
      svar.append(knapp);
    });

    function velg(valgt) {
      const fasit = s.riktig - 1;
      const rett = valgt === fasit;
      if (rett) riktige++;
      // Første gang må lyden våkne før den kan spille.
      Promise.resolve(lyd.startLyd()).then(() => (rett ? lyd.spillAkkord() : lyd.spillStorFjert()));

      [...svar.children].forEach((knapp, i) => {
        knapp.disabled = true;
        if (i === fasit) knapp.classList.add('rett');
        else if (i === valgt) knapp.classList.add('feil');
      });

      const siste = nr === sporsmal.length - 1;
      const videre = el('button', {
        klasse: 'hovedknapp',
        type: 'button',
        tekst: siste ? 'Se resultatet' : 'Neste',
      });
      videre.addEventListener('click', () => (siste ? visResultat() : visSporsmal(nr + 1)));
      etterpa.append(
        el('p', { klasse: 'dom', tekst: rett ? 'Riktig!' : `Feil! Riktig svar: ${s.svar[fasit]}` }),
        ...(s.fakta ? [el('p', { tekst: s.fakta })] : []),
      );
      etterpa.after(videre);
      videre.focus({ preventScroll: true });
      videre.scrollIntoView({ block: 'nearest' });
    }

    vis(
      el('p', { klasse: 'teller', tekst: `Spørsmål ${nr + 1} av ${sporsmal.length}` }),
      el('h1', { tekst: s.tekst, tabindex: '-1' }),
      svar,
      etterpa,
    );
  }

  function visResultat() {
    const tekst =
      riktige === sporsmal.length ? resultat.alt : riktige === 0 ? resultat.ingen : resultat.noe;
    const igjen = el('button', { klasse: 'hovedknapp', type: 'button', tekst: 'Ta den igjen' });
    igjen.addEventListener('click', start);
    vis(
      el('p', { klasse: 'teller', tekst: 'Resultat' }),
      el('h1', { klasse: 'sluttsum', tekst: `${riktige} av ${sporsmal.length}`, tabindex: '-1' }),
      el('p', { klasse: 'dom', tekst }),
      igjen,
    );
  }

  function start() {
    riktige = 0;
    visSporsmal(0);
  }

  start();
}
