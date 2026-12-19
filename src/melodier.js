// «E4:1.5» = tonen E i oktav 4 som varer i 1,5 slag. Loddrett strek skiller taktene.
// Begge melodiene er så gamle at de er fri for opphavsrett.

const TRINN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (tone) => 12 * (Number(tone[1]) + 1) + TRINN[tone[0]];

function les(tekst, akkorder) {
  let slag = 0;
  const noter = tekst
    .replaceAll('|', ' ')
    .trim()
    .split(/\s+/)
    .map((del) => {
      const [tone, lengde = '1'] = del.split(':');
      const note = { slag, midi: midi(tone) };
      slag += Number(lengde);
      return note;
    });
  return { noter, akkorder: akkorder.split(' '), lengde: slag };
}

export const MELODIER = {
  bjelleklang: les(
    `E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
     F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 |
     E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
     F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4`,
    'C C C C F C G G C C C C F C G C',
  ),
  tilGlede: les(
    `E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 |
     E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 |
     D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 |
     E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2`,
    'C G C G C G C C G G G G C G C C',
  ),
};
