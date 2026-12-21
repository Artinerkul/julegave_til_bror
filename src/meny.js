import { innhold } from './innhold.js';
import { el, settTema } from './verktoy.js';
import { lastProfil } from './sparing.js';

export function visMeny(app, { onValg, onGave }) {
  settTema('spill', '#0b0d1a');
  document.title = `${innhold.navn} – meny`;

  const { undertittel, valg } = innhold.meny;
  const tittel = el('h1', { tekst: innhold.navn, tabindex: '-1' });

  const knapper = valg.map((v) => {
    const knapp = el(
      'button',
      { klasse: 'valg', type: 'button' },
      el('span', { klasse: 'valg-tittel', tekst: v.tittel }),
      el('span', {
        klasse: 'valg-tekst',
        tekst: v.id === 'butikk' ? `${v.tekst} · ${lastProfil().mynter} mynter` : v.klar ? v.tekst : 'Kommer snart',
      }),
    );
    knapp.disabled = !v.klar;
    knapp.addEventListener('click', () => onValg(v.id));
    return knapp;
  });

  const meny = el(
    'main',
    { klasse: 'meny' },
    el('header', {}, tittel, el('p', { tekst: undertittel })),
    el('nav', { 'aria-label': 'Hovedmeny' }, ...knapper),
  );

  if (onGave) {
    const igjen = el('button', { klasse: 'igjen', type: 'button', tekst: 'Pakk opp gaven igjen' });
    igjen.addEventListener('click', onGave);
    meny.append(igjen);
  }

  meny.append(lagOmSiden());

  app.replaceChildren(lagBane(), meny);
  tittel.focus({ preventScroll: true });
}

function lagOmSiden() {
  const { tekst, lenker } = innhold.kreditering;
  return el(
    'details',
    { klasse: 'om' },
    el('summary', { tekst: 'Om siden' }),
    el('p', { tekst }),
    el(
      'ul',
      {},
      ...lenker.map(([navn, href]) =>
        el('li', {}, el('a', { href, target: '_blank', rel: 'noopener noreferrer', tekst: navn })),
      ),
    ),
  );
}

// Vei av pianotangenter som ruller mot skjermen.
function lagBane() {
  return el('div', { klasse: 'bane', 'aria-hidden': 'true' }, el('div', { klasse: 'tangenter' }));
}
