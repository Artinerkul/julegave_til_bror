import { innhold } from './innhold.js';
import { el, hent, lagre, rolig, settTema } from './verktoy.js';
import * as logikk from './spill-logikk.js';
import * as lyd from './lyd.js';
import { MELODIER } from './melodier.js';
import { tegnSpill } from './spill-tegning.js';

const STEG = 1 / 120;

export function visSpill(app, { onMeny }) {
  settTema('spill', '#0b0d1a');
  document.title = `${innhold.navn} – spill`;

  const melodi = innhold.julemodus ? MELODIER.bjelleklang : MELODIER.tilGlede;
  let rekord = Number(hent('rekord-takt')) || 0;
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
  const ganger = el('span', { klasse: 'ganger' });
  const pauseKnapp = el('button', { klasse: 'rund', type: 'button', 'aria-label': 'Pause' });
  const lydKnapp = el('button', { klasse: 'rund', type: 'button' });
  const wheelieKnapp = el('button', { klasse: 'wheelie', type: 'button', tekst: 'Wheelie' });
  const topp = el('div', { klasse: 'spill-topp' }, tall, ganger, lydKnapp, pauseKnapp);

  const tittel = el('h1', { tabindex: '-1' });
  const info = el('p');
  const hoved = el('button', { klasse: 'hovedknapp', type: 'button' });
  const tilMeny = el('button', { klasse: 'igjen', type: 'button', tekst: 'Til menyen' });
  const panel = el('div', { klasse: 'panel' }, tittel, info, hoved, tilMeny);
  const rot = el('main', { klasse: 'spill' }, lerret, topp, wheelieKnapp, panel);
  app.replaceChildren(rot);

  function visPanel(overskrift, tekst, knapp) {
    tittel.textContent = overskrift;
    info.textContent = tekst;
    hoved.textContent = knapp;
    panel.hidden = false;
    pauseKnapp.hidden = true;
    wheelieKnapp.hidden = true;
    tittel.focus({ preventScroll: true });
  }

  function visLyd() {
    lydKnapp.textContent = '♪';
    lydKnapp.classList.toggle('av', !lyd.lydErPa());
    lydKnapp.setAttribute('aria-label', lyd.lydErPa() ? 'Slå av lyd' : 'Slå på lyd');
  }

  function nullstill() {
    spill = logikk.nyttSpill(mal.bredde, melodi);
    effekter = [];
    rest = 0;
    visPoeng();
    visBalanse();
    wheelieKnapp.classList.remove('holdt');
  }

  function visPoeng() {
    const p = String(logikk.poeng(spill));
    const g = logikk.ganger(spill) > 1 ? `×${logikk.ganger(spill)}` : '';
    if (tall.textContent !== p) tall.textContent = p;
    if (ganger.textContent !== g) ganger.textContent = g;
  }

  function settWheelie(pa) {
    logikk.wheelie(spill, pa);
    wheelieKnapp.classList.toggle('holdt', pa);
  }

  function visBalanse() {
    wheelieKnapp.style.setProperty('--balanse', spill.wheelie.toFixed(2));
    wheelieKnapp.classList.toggle('fare', spill.wheelie > 0.65);
  }

  function melding(tekst, y) {
    effekter.push({ x: spill.bredde / 2, y, tekst, alder: -0.8 });
  }

  function kjor() {
    lyd.startLyd();
    if (fase !== 'pause') nullstill();
    fase = 'spiller';
    panel.hidden = true;
    pauseKnapp.hidden = false;
    wheelieKnapp.hidden = false;
    document.activeElement?.blur();
    startLokke();
  }

  function pause() {
    if (fase !== 'spiller') return;
    fase = 'pause';
    logikk.slipp(spill);
    settWheelie(false);
    visPanel('Pause', `${logikk.poeng(spill)} poeng så langt`, 'Fortsett');
  }

  function tap(arsak) {
    fase = 'slutt';
    const p = logikk.poeng(spill);
    const ny = p > rekord;
    if (ny) {
      rekord = p;
      lagre('rekord-takt', String(p));
    }
    // Kort pause, så et ivrig hoppetrykk ikke treffer knappen.
    hoved.disabled = true;
    setTimeout(() => {
      if (!rot.isConnected) return;
      hoved.disabled = false;
      const noter = `${spill.noterTatt} av ${spill.noterTatt + spill.noterBommet} noter`;
      visPanel(ny ? 'Ny rekord!' : arsak === 'wheelie' ? 'Du tippet!' : 'Au!', `${p} poeng · ${noter}${ny ? '' : ` · rekord ${rekord}`}`, 'Prøv igjen');
    }, 650);
  }

  function hendelse(h) {
    if (h.type === 'hopp') lyd.hoppLyd();
    if (h.type === 'komp') lyd.spillKomp(h.halv, h.akkord);
    if (h.type === 'note') {
      lyd.spillTone(h.midi);
      effekter.push({ x: logikk.spillerX(spill) + 20, y: h.y, tekst: `+${h.verdi}`, alder: 0.2 });
    }
    if (h.type === 'bom') lyd.spillPromp(h.midi);
    if (h.type === 'rekkeBrutt') effekter.push({ x: spill.bredde / 2, y: 200, tekst: 'Rekken røk', alder: 0 });
    if (h.type === 'runde') {
      if (h.perfekt) {
        lyd.spillAkkord();
        melding(`Perfekt runde! +${logikk.PERFEKT_BONUS}`, 260);
      }
      melding(`Runde ${h.nummer}`, 225);
    }
    if (h.type === 'krasj') {
      lyd.krasjLyd();
      rist = rolig() ? 0 : 1;
      tap(h.arsak);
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
      visPoeng();
      visBalanse();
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
    if (fase !== 'spiller') return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!e.repeat) settWheelie(true);
      return;
    }
    if (![' ', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) logikk.trykk(spill);
  }

  function tastOpp(e) {
    if ([' ', 'ArrowUp'].includes(e.key)) logikk.slipp(spill);
    if (e.key === 'ArrowDown') settWheelie(false);
  }

  const skjult = () => document.hidden && pause();

  // Hver finger følges for seg, så man kan holde wheelie med én og hoppe med en annen.
  let hoppFinger = null;
  let wheelieFinger = null;
  const slipp = (e) => {
    if (e.pointerId === hoppFinger) logikk.slipp(spill);
    if (e.pointerId === wheelieFinger) settWheelie(false);
  };

  lerret.addEventListener('pointerdown', (e) => {
    if (fase !== 'spiller') return;
    hoppFinger = e.pointerId;
    logikk.trykk(spill);
  });
  wheelieKnapp.addEventListener('pointerdown', (e) => {
    if (fase !== 'spiller') return;
    wheelieFinger = e.pointerId;
    settWheelie(true);
  });
  // Hindrer at raske trykk blir zoom eller rulling.
  for (const flate of [lerret, wheelieKnapp]) {
    for (const type of ['touchstart', 'touchmove', 'contextmenu']) {
      flate.addEventListener(type, (e) => e.preventDefault(), { passive: false });
    }
  }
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
    `Trykk for et kort hopp, hold for et langt. Wheelie gir doble poeng, men ikke hold for lenge!${rekord ? ` Rekord: ${rekord}` : ''}`,
    'Kjør!',
  );
}
