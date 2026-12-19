import { innhold } from './innhold.js';
import { el, rolig, settTema } from './verktoy.js';
import { lagPapir } from './papir.js';

export function visGave(app, { onStart }) {
  settTema('jul', '#a3172c');
  document.title = `Til ${innhold.navn}`;

  const { gave, hilsen } = innhold;

  const tittel = el('h1', { tekst: hilsen.tittel, tabindex: '-1' });
  const start = el('button', { klasse: 'start', type: 'button', tekst: hilsen.knapp });
  const kort = el(
    'main',
    { klasse: 'hilsen' },
    el(
      'article',
      { klasse: 'brev' },
      tittel,
      ...hilsen.avsnitt.map((tekst) => el('p', { tekst })),
      el('p', { klasse: 'avslutning', tekst: hilsen.avslutning }),
    ),
    start,
  );
  // Hilsenen kan ikke leses eller trykkes på før papiret er borte.
  kort.inert = true;

  const lerret = el('canvas', { 'aria-hidden': 'true' });
  const hint = el('p', { klasse: 'hint', tekst: gave.hint });
  const apne = el('button', { klasse: 'apne', type: 'button', tekst: 'Åpne gaven' });
  const innpakning = el('div', { klasse: 'innpakning' }, lerret, hint, apne);

  app.replaceChildren(lagSno(), kort, innpakning);

  const papir = lagPapir(lerret, {
    til: `Til ${innhold.navn}`,
    fra: `Fra ${gave.fra}`,
    onForsteRift: () => hint.classList.add('borte'),
    onApnet() {
      kort.inert = false;
      innpakning.classList.add('apnet');
      tittel.focus({ preventScroll: true });
    },
    onFerdig: () => innpakning.remove(),
  });

  apne.addEventListener('click', () => papir.rivAlt());

  start.addEventListener(
    'click',
    () => {
      papir.stopp();
      if (rolig()) return onStart();
      app.classList.add('slas-av');
      setTimeout(() => {
        app.classList.remove('slas-av');
        onStart();
      }, 420);
    },
    { once: true },
  );
}

function lagSno() {
  const sno = el('div', { klasse: 'sno', 'aria-hidden': 'true' });
  for (let i = 0; i < 28; i++) {
    const fnugg = el('i');
    const s = fnugg.style;
    s.left = `${Math.random() * 100}%`;
    s.setProperty('--storrelse', `${3 + Math.random() * 5}px`);
    s.setProperty('--driv', `${Math.random() * 60 - 30}px`);
    s.animationDuration = `${8 + Math.random() * 9}s`;
    s.animationDelay = `${-Math.random() * 17}s`;
    sno.append(fnugg);
  }
  return sno;
}
