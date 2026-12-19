import { hent, lagre } from './verktoy.js';

// Alle lyder lages i nettleseren, så det trengs ingen lydfiler.

const C4 = 60;
const toner = (tekst) =>
  tekst.split(' ').map((t) => {
    const trinn = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[t[0]];
    return C4 + trinn + (Number(t[1]) - 4) * 12;
  });

// Begge melodiene er så gamle at de er fri for opphavsrett.
export const MELODIER = {
  bjelleklang: toner(
    'E4 E4 E4 E4 E4 E4 E4 G4 C4 D4 E4 F4 F4 F4 F4 F4 E4 E4 E4 E4 D4 D4 E4 D4 G4 ' +
      'E4 E4 E4 E4 E4 E4 E4 G4 C4 D4 E4 F4 F4 F4 F4 F4 E4 E4 E4 G4 G4 F4 D4 C4',
  ),
  gledensOde: toner(
    'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4',
  ),
};

let ctx = null;
let ut = null;
let pa = hent('lyd') !== 'av';

export const lydErPa = () => pa;

export function byttLyd() {
  pa = !pa;
  lagre('lyd', pa ? 'pa' : 'av');
  if (pa) startLyd();
  return pa;
}

// Må kalles fra et trykk, ellers blokkerer nettleseren lyden.
export function startLyd() {
  if (!pa) return;
  const Lyd = window.AudioContext || window.webkitAudioContext;
  if (!Lyd) return;
  if (!ctx) {
    ctx = new Lyd();
    ut = ctx.createDynamicsCompressor();
    ut.connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

const klar = () => pa && ctx?.state === 'running';

export function spillTone(midi, vent = 0) {
  if (!klar()) return;
  const start = ctx.currentTime + vent;
  const frekvens = 440 * 2 ** ((midi - 69) / 12);
  // Overtoner som dør ut i ulikt tempo gir en pianoaktig klang.
  for (const [overtone, styrke, varighet] of [[1, 0.3, 1.3], [2, 0.13, 0.8], [3, 0.06, 0.5], [4, 0.03, 0.3]]) {
    const osc = ctx.createOscillator();
    const volum = ctx.createGain();
    osc.frequency.value = frekvens * overtone;
    volum.gain.setValueAtTime(0, start);
    volum.gain.linearRampToValueAtTime(styrke, start + 0.006);
    volum.gain.exponentialRampToValueAtTime(0.0001, start + varighet);
    osc.connect(volum).connect(ut);
    osc.start(start);
    osc.stop(start + varighet);
  }
}

export function spillAkkord() {
  [60, 64, 67, 72].forEach((m, i) => spillTone(m, i * 0.07));
}

function sveip(fra, til, varighet, styrke, type) {
  if (!klar()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const volum = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(fra, t);
  osc.frequency.exponentialRampToValueAtTime(til, t + varighet);
  volum.gain.setValueAtTime(styrke, t);
  volum.gain.exponentialRampToValueAtTime(0.0001, t + varighet);
  osc.connect(volum).connect(ut);
  osc.start(t);
  osc.stop(t + varighet);
}

export const hoppLyd = () => sveip(200, 420, 0.12, 0.07, 'triangle');
export const krasjLyd = () => sveip(170, 38, 0.45, 0.28, 'sawtooth');
