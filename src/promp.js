// Lager en fjert i en bestemt tone, som lydprøver mellom -1 og 1.
//
// En ekte fjert er en rekke små luftstøt. Hvor tett støtene kommer, gir tonen,
// og at de er ujevne i styrke og avstand, er det som gjør den morsom.

export const VARIANTER = {
  prrt: { varighet: 0.34, slutt: 'kort' },
  prrriip: { varighet: 0.5, slutt: 'opp' }, // pipende hale
  prutututt: { varighet: 0.58, slutt: 'hakk' }, // putrer ut
};

export function lagPromp(rate, frekvens, variant, tilfeldig = Math.random) {
  const { varighet, slutt } = VARIANTER[variant];
  const antall = Math.round(rate * varighet);
  const ut = new Float32Array(antall);
  const resonanser = [resonans(rate, 300, 2.5), resonans(rate, 780, 4), resonans(rate, 1700, 5)];

  let fase = 1;
  let styrke = 1;
  let skjev = 0;
  let putrefase = 0;
  let forrige = 0;
  let topp = 0;

  for (let i = 0; i < antall; i++) {
    const t = i / rate;
    const andel = i / antall;
    const hale = Math.max(0, (andel - 0.68) / 0.32);

    let f = frekvens * (1 - 0.1 * Math.exp(-t / 0.018)) * (1 + 0.018 * Math.sin(t * 58));
    if (slutt === 'opp') f *= 1 + 0.75 * hale * hale;
    fase += (f * (1 + skjev)) / rate;
    if (fase >= 1) {
      fase %= 1;
      styrke = 0.5 + tilfeldig() * 0.5;
      skjev = (tilfeldig() - 0.5) * 0.09;
    }

    // Luftstøtet: åpner mykt, smeller igjen. Litt sus mens det er åpent.
    const apent = fase < 0.42 ? (fase / 0.42) ** 1.5 * (1 - (fase / 0.42) ** 6) : 0;
    const luft = styrke * apent * (1 + (tilfeldig() - 0.5) * 0.7);
    const kilde = luft - forrige * 0.6;
    forrige = luft;

    let lyd = kilde * 0.8;
    lyd += resonanser[0](kilde) * 1.3 + resonanser[1](kilde) * 0.8 + resonanser[2](kilde) * 0.25;

    // Blafring: svak hele veien, og hele støt som faller ut når den putrer.
    putrefase += (slutt === 'hakk' ? 24 - 13 * andel : 27) / rate;
    const bolge = 0.5 + 0.5 * Math.cos(putrefase * 2 * Math.PI);
    const dybde = slutt === 'hakk' ? 0.35 + 0.65 * Math.min(1, andel * 1.8) : 0.35;
    const volum = Math.min(1, t / 0.006) * Math.min(1, (varighet - t) / 0.03) * (1 - 0.35 * hale);

    ut[i] = Math.tanh(lyd * 2.2) * (1 - dybde * (1 - bolge ** 0.7)) * volum;
    topp = Math.max(topp, Math.abs(ut[i]));
  }
  for (let i = 0; i < antall; i++) ut[i] /= topp;
  return ut;
}

// Båndpassfilter (RBJ)
function resonans(rate, frekvens, q) {
  const w = (2 * Math.PI * frekvens) / rate;
  const alfa = Math.sin(w) / (2 * q);
  const a0 = 1 + alfa;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  return (x) => {
    const y = (alfa * (x - x2) + 2 * Math.cos(w) * y1 - (1 - alfa) * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}
