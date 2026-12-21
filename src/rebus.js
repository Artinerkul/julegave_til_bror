import { innhold } from './innhold.js';
import { el, settTema } from './verktoy.js';
import * as lyd from './lyd.js';

// Tre oppgaver og en kodelås, hver i sin fane.
export function visRebus(app, { onMeny }) {
  settTema('spill', '#0b0d1a');
  document.title = `${innhold.navn} – rebus`;

  const { intro, oppgaver, kode } = innhold.rebus;
  const faner = [...oppgaver.map((_, i) => `${i + 1}`), '🔒'];
  const paneler = [...oppgaver.map(lagOppgave), lagLas(kode)];

  const fanerad = el('div', { klasse: 'faner', role: 'tablist', 'aria-label': 'Oppgaver' });
  const knapper = faner.map((navn, i) => {
    const knapp = el('button', {
      klasse: 'fane',
      type: 'button',
      role: 'tab',
      id: `fane-${i}`,
      'aria-controls': `panel-${i}`,
      'aria-label': i < oppgaver.length ? `Oppgave ${navn}` : 'Kodelåsen',
      tekst: navn,
    });
    knapp.addEventListener('click', () => velg(i));
    knapp.addEventListener('keydown', (e) => {
      const steg = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!steg) return;
      e.preventDefault();
      velg((i + steg + faner.length) % faner.length, true);
    });
    fanerad.append(knapp);
    return knapp;
  });

  paneler.forEach((panel, i) => {
    panel.id = `panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', `fane-${i}`);
  });

  function velg(nr, fokus = false) {
    knapper.forEach((k, i) => {
      k.setAttribute('aria-selected', String(i === nr));
      k.tabIndex = i === nr ? 0 : -1;
    });
    paneler.forEach((p, i) => (p.hidden = i !== nr));
    if (fokus) knapper[nr].focus();
  }

  const tilbake = el('button', { klasse: 'igjen', type: 'button', tekst: 'Til menyen' });
  tilbake.addEventListener('click', onMeny);

  const tittel = el('h1', { tekst: 'Rebus', tabindex: '-1' });
  app.replaceChildren(
    el(
      'main',
      { klasse: 'meny rebus' },
      el('header', {}, tittel, el('p', { tekst: intro })),
      el('section', {}, fanerad, ...paneler),
      tilbake,
    ),
  );
  velg(0);
  tittel.focus({ preventScroll: true });
  scrollTo(0, 0);
}

function lagOppgave(o, i) {
  const panel = el(
    'div',
    { klasse: 'panel-oppgave' },
    el('p', { klasse: 'teller', tekst: `Oppgave ${i + 1}: siffer nummer ${i + 1}` }),
    el('h2', { tekst: o.tittel }),
    el('ul', { klasse: 'linjer' }, ...o.linjer.map((tekst) => el('li', { tekst }))),
    ...(o.bilde ? [lagBilde(o.bilde)] : []),
    el('p', { klasse: 'sporsmal', tekst: o.sporsmal }),
  );

  if (o.tips) {
    const tips = el('p', { klasse: 'tips', tekst: o.tips, hidden: '' });
    const knapp = el('button', { klasse: 'tipsknapp', type: 'button', tekst: 'Vis tips' });
    knapp.setAttribute('aria-expanded', 'false');
    knapp.addEventListener('click', () => {
      tips.hidden = !tips.hidden;
      knapp.setAttribute('aria-expanded', String(!tips.hidden));
      knapp.textContent = tips.hidden ? 'Vis tips' : 'Skjul tips';
    });
    panel.append(knapp, tips);
  }
  return panel;
}

// Kakene i rader, så det er lett å se fjerdedeler, og alle som skal få kaker.
function lagBilde({ kaker, perRad, mottakere }) {
  const rader = Math.ceil(kaker / perRad);
  const kakene = el('div', {
    klasse: 'kaker',
    role: 'img',
    'aria-label': `${kaker} pepperkaker i ${rader} rader med ${perRad}`,
  });
  kakene.style.setProperty('--per-rad', perRad);
  for (let i = 0; i < kaker; i++) kakene.append(el('span', { tekst: '🍪' }));

  return el(
    'figure',
    { klasse: 'bilde' },
    kakene,
    el(
      'ul',
      { klasse: 'mottakere' },
      ...mottakere.map(([figur, navn]) =>
        el(
          'li',
          {},
          el('span', { klasse: 'figur', tekst: figur, 'aria-hidden': 'true' }),
          el('span', { tekst: navn }),
        ),
      ),
    ),
  );
}

function lagLas(kode) {
  const sifre = [...kode].map(() => 0);
  const svar = el('p', { klasse: 'las-svar', role: 'status' });

  const hjul = sifre.map((_, i) => {
    const tall = el('output', { klasse: 'hjul-tall', tekst: '0', 'aria-live': 'polite' });
    const bla = (steg) => {
      sifre[i] = (sifre[i] + steg + 10) % 10;
      tall.textContent = String(sifre[i]);
      svar.textContent = '';
      svar.className = 'las-svar';
    };
    const opp = el('button', { klasse: 'hjul-knapp', type: 'button', tekst: '▲', 'aria-label': `Siffer ${i + 1} opp` });
    const ned = el('button', { klasse: 'hjul-knapp', type: 'button', tekst: '▼', 'aria-label': `Siffer ${i + 1} ned` });
    opp.addEventListener('click', () => bla(1));
    ned.addEventListener('click', () => bla(-1));
    return el('div', { klasse: 'hjul' }, opp, tall, ned);
  });

  const apne = el('button', { klasse: 'hovedknapp', type: 'button', tekst: 'Åpne' });
  apne.addEventListener('click', () => {
    const rett = sifre.join('') === kode;
    Promise.resolve(lyd.startLyd()).then(() => (rett ? lyd.spillAkkord() : lyd.spillStorFjert()));
    svar.textContent = rett ? innhold.rebus.apnet : innhold.rebus.feil;
    svar.className = `las-svar ${rett ? 'rett' : 'feil'}`;
  });

  return el(
    'div',
    { klasse: 'panel-las' },
    el('h2', { tekst: 'Kodelåsen' }),
    el('div', { klasse: 'las', role: 'group', 'aria-label': 'Kode' }, ...hjul),
    apne,
    svar,
  );
}
