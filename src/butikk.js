import { el, settTema } from './verktoy.js';
import * as sparing from './sparing.js';
import * as lyd from './lyd.js';
import { syklist, SYKLER } from './spill-tegning.js';

const AVDELINGER = [
  ['sykkel', 'Elsparkesykler', 'Utseendet på sykkelen din i spillet.'],
  ['boost', 'Poengboost', 'Gjelder alle runder fra nå av. Flere poeng gir flere mynter.'],
  ['tittel', 'Titler', 'Svever over hodet ditt mens du kjører.'],
];

export function visButikk(app, { onTilbake }) {
  settTema('spill', '#0b0d1a');
  document.title = 'Butikk';

  let profil = sparing.lastProfil();
  const saldo = el('strong', { klasse: 'saldo' });
  const melding = el('p', { klasse: 'butikk-melding', role: 'status' });
  const hylle = el('div', { klasse: 'hylle' });
  const tilbake = el('button', { klasse: 'hovedknapp', type: 'button', tekst: 'Tilbake til spillet' });
  tilbake.addEventListener('click', onTilbake);
  const tilbakeTopp = el('button', { klasse: 'tilbake-topp', type: 'button', 'aria-label': 'Tilbake til spillet', tekst: '‹ Spillet' });
  tilbakeTopp.addEventListener('click', onTilbake);
  const tittel = el('h1', { tekst: 'Butikk', tabindex: '-1' });

  app.replaceChildren(
    el(
      'main',
      { klasse: 'meny butikk' },
      tilbakeTopp,
      el('header', {}, tittel, el('p', { klasse: 'saldo-linje' }, el('span', { klasse: 'mynt', 'aria-hidden': 'true' }), saldo)),
      melding,
      hylle,
      tilbake,
    ),
  );

  function tegn() {
    saldo.textContent = `${profil.mynter} mynter`;
    hylle.replaceChildren(
      ...AVDELINGER.map(([type, navn, forklaring]) =>
        el(
          'section',
          {},
          el('h2', { tekst: navn }),
          el('p', { klasse: 'forklaring', tekst: forklaring }),
          el('div', { klasse: 'varer' }, ...sparing.VARER.filter((v) => v.type === type).map(kort)),
        ),
      ),
    );
  }

  function kort(v) {
    const eier = profil.eier.includes(v.id);
    const iBruk = profil[v.type] === v.id || (v.type === 'boost' && eier);
    const grunn = sparing.hvorforIkke(profil, v.id);

    let tekst;
    if (v.type === 'boost' && eier) tekst = 'Aktiv';
    else if (iBruk) tekst = 'I bruk';
    else if (eier) tekst = 'Bruk';
    else if (grunn === 'krever') tekst = `Krever ${sparing.vare(v.krever).navn}`;
    else tekst = `Kjøp · ${v.pris}`;

    const knapp = el('button', { klasse: 'kjop', type: 'button', tekst });
    knapp.disabled = iBruk || grunn === 'krever';
    if (!eier && grunn === 'for-dyr') knapp.classList.add('for-dyr');
    knapp.addEventListener('click', () => handle(v));

    const kortet = el('article', { klasse: `vare${iBruk ? ' i-bruk' : ''}${v.id === 'konge' ? ' konge' : ''}` });
    if (v.type === 'sykkel') kortet.append(forhandsvisning(v.id));
    if (v.type === 'tittel' && v.id !== 'ingen') kortet.append(el('span', { klasse: 'tittel-skilt', tekst: v.navn }));
    if (v.type === 'boost') kortet.append(el('span', { klasse: 'boost-tall', tekst: `${String(v.ganger).replace('.', ',')}×` }));
    // Boost og titler har navnet i selve bildet. Navnet er likevel overskriften for skjermlesere.
    const synlig = v.type === 'sykkel' || v.id === 'ingen';
    kortet.append(el('h3', { klasse: synlig ? '' : 'skjult', tekst: v.navn }), knapp);
    return kortet;
  }

  function handle(v) {
    profil = sparing.lastProfil();
    if (profil.eier.includes(v.id)) {
      sparing.velg(profil, v.id);
      melding.textContent = `${v.navn} er valgt.`;
    } else if (sparing.kjop(profil, v.id)) {
      lyd.startLyd();
      lyd.spillAkkord();
      melding.textContent = `Du kjøpte ${v.navn}!`;
    } else {
      melding.textContent = `Du mangler ${v.pris - profil.mynter} mynter. Spill noen runder til!`;
    }
    sparing.lagreProfil(profil);
    tegn();
  }

  tegn();
  tittel.focus({ preventScroll: true });
}

function forhandsvisning(id) {
  const lerret = el('canvas', { 'aria-hidden': 'true' });
  const b = 120;
  const h = 96;
  const tetthet = Math.min(devicePixelRatio || 1, 2);
  lerret.width = b * tetthet;
  lerret.height = h * tetthet;
  const c = lerret.getContext('2d');
  c.scale(tetthet, tetthet);
  c.fillStyle = '#6a73a6';
  c.fillRect(0, h - 10, b, 2);
  syklist(c, 70, h - 10, { y: 0, vy: 0, avstand: 20, takt: 0.3, wheelie: 0, slutt: false }, SYKLER[id]);
  return lerret;
}
