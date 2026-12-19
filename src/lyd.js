import { midi } from './melodier.js';
import prrrtUrl from './lyder/prrrt.wav?url';
import tonerUrl from './lyder/toner.wav?url';
import { hent, lagre } from './verktoy.js';

// Alle lyder lages i nettleseren, så det trengs ingen lydfiler.

let ctx = null;
let ut = null;
let sus = null; // hvit støy til trommene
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
    sus = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    const data = sus.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    opptakKlare = tolkOpptak();
  }
  if (ctx.state !== 'running') return ctx.resume().catch(() => {});
}

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const klar = () => pa && ctx?.state === 'running';

export function spillTone(tone, vent = 0) {
  if (!klar()) return;
  const start = ctx.currentTime + vent;
  // Overtoner som dør ut i ulikt tempo gir en pianoaktig klang.
  for (const [overtone, styrke, varighet] of [[1, 0.3, 1.3], [2, 0.13, 0.8], [3, 0.06, 0.5], [4, 0.03, 0.3]]) {
    const osc = ctx.createOscillator();
    const volum = ctx.createGain();
    osc.frequency.value = hz(tone) * overtone;
    volum.gain.setValueAtTime(0, start);
    volum.gain.linearRampToValueAtTime(styrke, start + 0.006);
    volum.gain.exponentialRampToValueAtTime(0.0001, start + varighet);
    osc.connect(volum).connect(ut);
    osc.start(start);
    osc.stop(start + varighet);
  }
}

// Kort, tørt «popp» med tydelig tone.
export function spillPopp(tone) {
  if (!klar()) return;
  const t = ctx.currentTime;
  const f = hz(tone);
  for (const [type, ganger, styrke, varighet] of [['square', 1, 0.1, 0.16], ['sine', 2, 0.28, 0.11]]) {
    const osc = ctx.createOscillator();
    const volum = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f * ganger * 1.6, t);
    osc.frequency.exponentialRampToValueAtTime(f * ganger, t + 0.018);
    volum.gain.setValueAtTime(styrke, t);
    volum.gain.exponentialRampToValueAtTime(0.0001, t + varighet);
    osc.connect(volum).connect(ut);
    osc.start(t);
    osc.stop(t + varighet);
  }
}

// Ekte opptak, se lyder/KREDITERING.md. Hentes med en gang, men kan først
// tolkes når lyden er startet.
const hentLyd = (url) =>
  fetch(url)
    .then((svar) => (svar.ok ? svar.arrayBuffer() : null))
    .catch(() => null);
const filer = { toner: hentLyd(tonerUrl), prrrt: hentLyd(prrrtUrl) };
const opptak = {};
let opptakKlare = null;

function tolkOpptak() {
  return Promise.all(
    Object.entries(filer).map(async ([navn, fil]) => {
      const data = await fil;
      if (data) opptak[navn] = await ctx.decodeAudioData(data);
    }),
  ).catch(() => {});
}

let forrigeFjert = null;

function spillOpptak(navn, fart, [fra, lengde], styrke) {
  if (!klar() || !opptak[navn]) return;
  const t = ctx.currentTime;
  // Kutt den forrige mykt, så raske bommer ikke blir grøt.
  if (forrigeFjert) {
    forrigeFjert.gain.setValueAtTime(forrigeFjert.gain.value, t);
    forrigeFjert.gain.linearRampToValueAtTime(0, t + 0.02);
  }
  const kilde = ctx.createBufferSource();
  const volum = ctx.createGain();
  kilde.buffer = opptak[navn];
  kilde.playbackRate.value = fart;
  volum.gain.value = styrke;
  kilde.connect(volum).connect(ut);
  kilde.start(t, fra, lengde);
  forrigeFjert = volum;
}

const OPPTAK_TONE = 200; // Hz i toner.wav
const UTSNITT = [[0, 0.2], [0.24, 0.39], [0.67, 0.48]]; // [start, lengde]: kort, lang, salve

// Fjert i samme tone som noten, én oktav ned (to for de lyseste).
export function spillFjert(tone) {
  let f = hz(tone - 12);
  if (f > 340) f /= 2;
  spillOpptak('toner', f / OPPTAK_TONE, UTSNITT[Math.floor(Math.random() * UTSNITT.length)], 0.9);
}

// Den store, til feil svar i quizen.
export async function spillStorFjert() {
  await opptakKlare;
  spillOpptak('prrrt', 0.85, [0, 0.3], 1);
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

function trommesus(varighet, styrke, frekvens) {
  const t = ctx.currentTime;
  const kilde = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volum = ctx.createGain();
  kilde.buffer = sus;
  filter.type = 'highpass';
  filter.frequency.value = frekvens;
  volum.gain.setValueAtTime(styrke, t);
  volum.gain.exponentialRampToValueAtTime(0.0001, t + varighet);
  kilde.connect(filter).connect(volum).connect(ut);
  kilde.start(t);
  kilde.stop(t + varighet);
}

// Trommer, bass og lette akkorder. halv = halve slag inn i takten.
export function spillKomp({ halv, taktslag, akkord }) {
  if (!klar()) return;
  const moll = akkord.endsWith('m');
  let grunn = midi(`${moll ? akkord.slice(0, -1) : akkord}3`);
  if (grunn > 54) grunn -= 12;
  const tungt = halv === 0 || (taktslag === 4 && halv === 4);
  const bass = (m) => sveip(hz(m), hz(m), 0.32, 0.16, 'triangle');
  trommesus(0.04, halv % 2 ? 0.035 : 0.06, 7000);
  if (tungt) {
    sveip(130, 45, 0.16, 0.4, 'sine');
    bass(halv === 0 ? grunn - 12 : grunn - 5);
  } else if (halv % 2 === 0 && (taktslag === 3 || halv !== 4)) {
    trommesus(0.13, 0.13, 1500);
    for (const trinn of [0, moll ? 3 : 4, 7]) sveip(hz(grunn + trinn), hz(grunn + trinn), 0.18, 0.035, 'triangle');
  }
}

export const hoppLyd = () => sveip(200, 420, 0.1, 0.025, 'triangle');
export const krasjLyd = () => sveip(170, 38, 0.45, 0.28, 'sawtooth');
