// Mynter, butikk og det spilleren eier. Lagres i nettleseren.
import { hent, lagre } from './verktoy.js';

// Prisene er satt så alt kan kjøpes på 10–15 runder for en vanlig spiller.
// Juster gjerne, men hold «Kongen av konger» dyrest.
export const VARER = [
  { id: 'neon', type: 'sykkel', navn: 'Neon', pris: 0 },
  { id: 'lyn', type: 'sykkel', navn: 'Lynet', pris: 80 },
  { id: 'gull', type: 'sykkel', navn: 'Gullpilen', pris: 180 },
  // \u00ad er en usynlig bindestrek, så navnet kan deles pent på små skjermer.
  { id: 'regnbue', type: 'sykkel', navn: 'Regnbue\u00adrakett', pris: 300 },

  { id: 'boost15', type: 'boost', navn: '1,5× poeng', ganger: 1.5, pris: 100 },
  { id: 'boost2', type: 'boost', navn: '2× poeng', ganger: 2, pris: 220, krever: 'boost15' },

  { id: 'ingen', type: 'tittel', navn: 'Ingen tittel', pris: 0 },
  { id: 'notenerd', type: 'tittel', navn: 'Notenerd', pris: 40 },
  { id: 'wheelie', type: 'tittel', navn: 'Wheelie-legende', pris: 120 },
  { id: 'konge', type: 'tittel', navn: 'Kongen av konger', pris: 350 },
];

export const vare = (id) => VARER.find((v) => v.id === id);

const NOKKEL = 'profil';
const ny = () => ({ mynter: 0, eier: ['neon', 'ingen'], sykkel: 'neon', tittel: 'ingen' });

export function lastProfil() {
  try {
    const lagret = JSON.parse(hent(NOKKEL));
    if (lagret && Number.isFinite(lagret.mynter)) return { ...ny(), ...lagret };
  } catch {
    // Ødelagt lagring: start på nytt.
  }
  return ny();
}

export const lagreProfil = (p) => lagre(NOKKEL, JSON.stringify(p));

// Poengene vokser mye fortere enn ferdighetene, så kvadratroten jevner ut:
// 150 poeng gir 46 mynter, 3000 gir 208. Alle får minst 5 for å prøve.
export const mynterFor = (poeng) => Math.max(5, Math.round(12 * Math.sqrt(poeng / 10)));

export function poengGanger(p) {
  return Math.max(1, ...VARER.filter((v) => v.type === 'boost' && p.eier.includes(v.id)).map((v) => v.ganger));
}

// Returnerer en grunn hvis varen ikke kan kjøpes, ellers null.
export function hvorforIkke(p, id) {
  const v = vare(id);
  if (p.eier.includes(id)) return 'eier';
  if (v.krever && !p.eier.includes(v.krever)) return 'krever';
  if (p.mynter < v.pris) return 'for-dyr';
  return null;
}

export function kjop(p, id) {
  if (hvorforIkke(p, id)) return false;
  const v = vare(id);
  p.mynter -= v.pris;
  p.eier.push(id);
  if (v.type !== 'boost') p[v.type] = id;
  return true;
}

export function velg(p, id) {
  const v = vare(id);
  if (!p.eier.includes(id) || v.type === 'boost') return false;
  p[v.type] = id;
  return true;
}
