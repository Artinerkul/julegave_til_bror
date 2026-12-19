import { innhold } from './innhold.js';
import { el, hent, lagre, rolig, settTema } from './verktoy.js';
import * as logikk from './spill-logikk.js';
import * as lyd from './lyd.js';
import { tegnSpill } from './spill-tegning.js';

const STEG = 1 / 120;

export function visSpill(app, { onMeny }) {
  settTema('spill', '#0b0d1a');
  document.title = `${innhold.navn} – spill`;

  const melodi = innhold.julemodus ? lyd.MELODIER.bjelleklang : lyd.MELODIER.gledensOde;
  let rekord = Number(hent('rekord')) || 0;
  let spill;
  let fase = 'klar'; // klar | spiller | pause | slutt
  let effekter = [];
  let rist = 0;
  let rest = 0;
  let forrige = 0;
  let ramme = 0;
  let mal = { bredde: 390, hoyde: 700, skala: 1 };

  const lerret = el('canvas', { role: 'img', 'aria-label': 'Sparkesykkelspill' });
  const ctx = lerret.getContext('2d');
  const tall = el('strong', { tekst: '0' });
  const pauseKnapp = el('button', { klasse: 'rund', type: 'button', 'aria-label': 'Pause' });
  const lydKnapp = el('button', { klasse: 'rund', type: 'button' });
  const topp = el('div', { klasse: 'spill-topp' }, tall, lydKnapp, pauseKnapp);

  const tittel = el('h1', { tabindex: '-1' });
  const info = el('p');
  const hoved = el('button', { klasse: 'hovedknapp', type: 'button' });
  const tilMeny = el('button', { klasse: 'igjen', type: 'button', tekst: 'Til menyen' });
  const panel = el('div', { klasse: 'panel' }, tittel, info, hoved, tilMeny);
  const rot = el('main', { klasse: 'spill' }, lerret, topp, panel);
  app.replaceChildren(rot);

  function visPanel(overskrift, tekst, knapp) {
    tittel.textContent = overskrift;
    info.textContent = tekst;
    hoved.textContent = knapp;
    panel.hidden = false;
    pauseKnapp.hidden = true;
    tittel.focus({ preventScroll: true });
  }

  function visLyd() {
    lydKnapp.textContent = '♪';
    lydKnapp.classList.toggle('av', !lyd.lydErPa());
    lydKnapp.setAttribute('aria-label', lyd.lydErPa() ? 'Slå av lyd' : 'Slå på lyd');
  }

  function nullstill() {
    spill = logikk.nyttSpill(mal.bredde, melodi.length);
    effekter = [];
    rest = 0;
    tall.textContent = '0';
  }

  function kjor() {
    lyd.startLyd();
    if (fase !== 'pause') nullstill();
    fase = 'spiller';
    panel.hidden = true;
    pauseKnapp.hidden = false;
    document.activeElement?.blur();
    startLokke();
  }

  function pause() {
    if (fase !== 'spiller') return;
    fase = 'pause';
    logikk.slipp(spill);
    visPanel('Pause', `${logikk.poeng(spill)} poeng så langt`, 'Fortsett');
  }

  function tap() {
    fase = 'slutt';
    const p = logikk.poeng(spill);
    const ny = p > rekord;
    if (ny) {
      rekord = p;
      lagre('rekord', String(p));
    }
    // Kort pause, så et ivrig hoppetrykk ikke treffer knappen.
    hoved.disabled = true;
    setTimeout(() => {
      if (!rot.isConnected) return;
      hoved.disabled = false;
      const noter = `${spill.noterTatt} ${spill.noterTatt === 1 ? 'note' : 'noter'}`;
      visPanel(ny ? 'Ny rekord!' : 'Au!', `${p} poeng · ${noter}${ny ? '' : ` · rekord ${rekord}`}`, 'Prøv igjen');
    }, 650);
  }

  function hendelse(h) {
    if (h.type === 'hopp') lyd.hoppLyd();
    if (h.type === 'note') {
      lyd.spillTone(melodi[h.nummer]);
      effekter.push({ x: h.x, y: h.y, tekst: `+${logikk.POENG_PER_NOTE}`, alder: 0 });
    }
    if (h.type === 'melodi') {
      lyd.spillAkkord();
      effekter.push({
        x: spill.bredde / 2,
        y: 230,
        tekst: `Hele melodien! +${logikk.MELODIBONUS}`,
        alder: -0.8,
      });
    }
    if (h.type === 'krasj') {
      lyd.krasjLyd();
      rist = rolig() ? 0 : 1;
      tap();
    }
  }

  function tegn() {
    tegnSpill(ctx, spill, { ...mal, effekter, rist });
  }

  function startLokke() {
    if (ramme) return;
    forrige = performance.now();
    ramme = requestAnimationFrame(lokke);
  }

  function lokke(tid) {
    ramme = 0;
    if (!rot.isConnected) return;
    const dt = Math.min(Math.max(0, tid - forrige) / 1000, 0.05);
    forrige = tid;
    if (fase === 'spiller') {
      rest += dt;
      while (rest >= STEG && fase === 'spiller') {
        rest -= STEG;
        logikk.oppdater(spill, STEG).forEach(hendelse);
      }
      const p = String(logikk.poeng(spill));
      if (tall.textContent !== p) tall.textContent = p;
    }
    for (const e of effekter) e.alder += dt;
    effekter = effekter.filter((e) => e.alder < 0.8);
    rist = Math.max(0, rist - dt * 3);
    tegn();
    if (fase === 'spiller' || effekter.length || rist > 0) ramme = requestAnimationFrame(lokke);
  }

  function tilpass() {
    const b = lerret.clientWidth;
    const h = lerret.clientHeight;
    if (!b || !h) return;
    const tetthet = Math.min(devicePixelRatio || 1, 2);
    lerret.width = Math.round(b * tetthet);
    lerret.height = Math.round(h * tetthet);
    const skala = Math.min(b / 390, h / 560, 1.8);
    mal = { bredde: b / skala, hoyde: h / skala, skala: skala * tetthet };
    if (fase === 'spiller') pause();
    if (fase === 'klar') nullstill();
    else spill.bredde = mal.bredde;
    tegn();
  }

  function tast(e) {
    if (e.key === 'Escape' || e.key === 'p') return pause();
    if (fase !== 'spiller' || ![' ', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) logikk.trykk(spill);
  }

  function tastOpp(e) {
    if ([' ', 'ArrowUp'].includes(e.key)) logikk.slipp(spill);
  }

  const skjult = () => document.hidden && pause();
  const slipp = () => logikk.slipp(spill);

  lerret.addEventListener('pointerdown', () => fase === 'spiller' && logikk.trykk(spill));
  // Hindrer at raske trykk blir zoom eller rulling.
  for (const type of ['touchstart', 'touchmove']) {
    lerret.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  }
  lerret.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('pointerup', slipp);
  window.addEventListener('pointercancel', slipp);
  window.addEventListener('keydown', tast);
  window.addEventListener('keyup', tastOpp);
  document.addEventListener('visibilitychange', skjult);
  const observator = new ResizeObserver(tilpass);

  hoved.addEventListener('click', kjor);
  pauseKnapp.addEventListener('click', pause);
  lydKnapp.addEventListener('click', () => {
    lyd.byttLyd();
    visLyd();
    lydKnapp.blur();
  });
  tilMeny.addEventListener('click', () => {
    cancelAnimationFrame(ramme);
    observator.disconnect();
    window.removeEventListener('pointerup', slipp);
    window.removeEventListener('pointercancel', slipp);
    window.removeEventListener('keydown', tast);
    window.removeEventListener('keyup', tastOpp);
    document.removeEventListener('visibilitychange', skjult);
    onMeny();
  });

  nullstill();
  tilpass();
  observator.observe(lerret);
  visLyd();
  visPanel(
    'Klar?',
    `Trykk for å hoppe, hold for å hoppe høyere. Ta notene og spill melodien.${rekord ? ` Rekord: ${rekord}` : ''}`,
    'Kjør!',
  );
}
