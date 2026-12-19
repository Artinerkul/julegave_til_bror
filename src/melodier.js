// Sangene i spillet. Slik legger du til en ny:
//   E4:1.5  = tonen E i oktav 4 som varer i 1,5 slag (uten tall: 1 slag)
//   F#4     = kryss. Det finnes ikke b, så skriv A# for B (norsk) og B for H.
//   -:.5    = pause i et halvt slag
//   |       = taktstrek, bare for lesbarhet
// Akkordene er én per takt, f.eks. C eller Am.
//
// NB: Siden er åpen for alle. Bruk bare sanger som er fri for opphavsrett
// (som regel: komponisten har vært død i over 70 år) eller som dere har laget selv.

const TRINN = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

export const midi = (tone) => 12 * (Number(tone.at(-1)) + 1) + TRINN[tone.slice(0, -1)];

function sang({ navn, noter: tekst, akkorder, taktslag = 4, tempo = 150, klang = 'piano' }) {
  let slag = 0;
  const noter = [];
  for (const del of tekst.replaceAll('|', ' ').trim().split(/\s+/)) {
    const [tone, lengde = '1'] = del.split(':');
    if (tone !== '-') noter.push({ slag, midi: midi(tone) });
    slag += Number(lengde);
  }
  return { navn, noter, akkorder: akkorder.split(' '), lengde: slag, taktslag, tempo, klang };
}

const korobeiniki = `
  E5 B4:.5 C5:.5 D5 C5:.5 B4:.5 | A4 A4:.5 C5:.5 E5 D5:.5 C5:.5 | B4:1.5 C5:.5 D5 E5 | C5 A4 A4:2 |
  D5:1.5 F5:.5 A5 G5:.5 F5:.5 | E5:1.5 C5:.5 E5 D5:.5 C5:.5 | B4 B4:.5 C5:.5 D5 E5 | C5 A4 A4:2 |`;

const dovre = `
  A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4 | D#4:.5 B3:.5 D#4 D4:.5 A#3:.5 D4 |
  A3:.5 B3:.5 C4:.5 D4:.5 E4:.5 C4:.5 E4:.5 A4:.5 | G4:.5 E4:.5 C4:.5 E4:.5 G4:2 |`;

const elise = `
  E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 | A4:1.5 C4:.5 E4:.5 A4:.5 | B4:1.5 E4:.5 G#4:.5 B4:.5 | C5:1.5 E4:.5 E5:.5 D#5:.5 |
  E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 | A4:1.5 C4:.5 E4:.5 A4:.5 | B4:1.5 E4:.5 C5:.5 B4:.5 |`;

const poppStart = `
  D4:.5 F4:.5 -:.5 F4:.5 G4:.5 A4:.5 -:.5 C5:.5 | A4:.5 G4:.5 -:.5 G4:.5 F4:.5 G4:.5 A4 |`;
const poppSlutt = `
  A#4:.5 C5:.5 -:.5 D5:.5 C5:.5 A4:.5 -:.5 G4:.5 | A4:.5 F4:.5 E4:.5 C4:.5 D4:2 |`;

export const MELODIER = {
  // James Lord Pierpont, 1857
  bjelleklang: sang({
    navn: 'Bjelleklang',
    noter: `
      E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
      F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 |
      E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
      F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4`,
    akkorder: 'C C C C F C G G C C C C F C G C',
  }),
  // Laget til dette spillet
  popp: sang({
    navn: 'Mikropopp',
    klang: 'popp',
    noter: `${poppStart}
      A#4:.5 A#4:.5 -:.5 A4:.5 G4:.5 F4:.5 -:.5 D4:.5 | C4:.5 E4:.5 G4:.5 E4:.5 C4 -:1 |
      ${poppStart} ${poppSlutt}
      D5 A4:.5 D5:.5 -:.5 E5:.5 F5 | E5 C5:.5 E5:.5 -:.5 D5:.5 C5 |
      A#4 F4:.5 A#4:.5 -:.5 C5:.5 D5 | C5:.5 A4:.5 G4:.5 E4:.5 C5:.5 G4:.5 E4 |
      ${poppStart} ${poppSlutt}`,
    akkorder: 'Dm C A# C Dm C A# Dm Dm C A# C Dm C A# Dm',
  }),
  // Russisk folkesang fra 1800-tallet
  korobeiniki: sang({
    navn: 'Korobeiniki (kjent fra Tetris)',
    noter: korobeiniki + korobeiniki,
    akkorder: 'E Am E Am Dm C E Am E Am E Am Dm C E Am',
  }),
  // Edvard Grieg, 1875
  dovregubben: sang({
    navn: 'I Dovregubbens hall',
    tempo: 140,
    noter: `${dovre} ${dovre}
      E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4 | C5:.5 G#4:.5 C5 B4:.5 G#4:.5 B4 |
      E4:.5 F#4:.5 G#4:.5 A4:.5 B4:.5 G#4:.5 B4 | C5:.5 G#4:.5 C5 B4:2 | ${dovre}`,
    akkorder: 'Am Am Am C Am Am Am C E E E E Am Am Am C',
  }),
  // Ludwig van Beethoven, 1810
  elise: sang({
    navn: 'Für Elise',
    taktslag: 3,
    tempo: 140,
    noter: `-:2 E5:.5 D#5:.5 | ${elise} A4:1.5 B4:.5 C5:.5 D5:.5 |
      E5:1.5 G4:.5 F5:.5 E5:.5 | D5:1.5 F4:.5 E5:.5 D5:.5 | C5:1.5 E4:.5 D5:.5 C5:.5 | B4:2 E5:.5 D#5:.5 |
      ${elise} A4:3`,
    akkorder: 'Am Am Am E Am Am Am E Am C G Am E Am Am E Am Am Am E Am',
  }),
  // Ludwig van Beethoven, 1824
  tilGlede: sang({
    navn: 'Til glede',
    noter: `
      E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 |
      E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 |
      D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 |
      E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2`,
    akkorder: 'C G C G C G C C G G G G C G C C',
  }),
};
