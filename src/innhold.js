// All tekst som er lett å bytte ut, ligger her.
// Søk etter «BYTT UT» for å finne det som mangler.
// NB: Siden er åpen for alle. Ikke skriv etternavn, skole, adresse eller lignende.

export const innhold = {
  // true  = gavepapir og julehilsen først
  // false = rett til menyen, uten jul
  julemodus: true,

  navn: 'Arvin',

  gave: {
    fra: '[BYTT UT: navn]',
    hint: 'Dra fingeren for å rive opp papiret',
  },

  hilsen: {
    tittel: 'God jul, Arvin!',
    avsnitt: [
      '[BYTT UT: en koselig åpning, 1–2 setninger]',
      '[BYTT UT: noe du setter pris på ved ham, eller et minne]',
    ],
    avslutning: '[BYTT UT: klem fra …]',
    knapp: 'Trykk start',
  },

  meny: {
    undertittel: 'Velg modus',
    valg: [
      { id: 'spill', tittel: 'Spill', tekst: 'Sparkesykkel, hopp og toner', klar: false },
      { id: 'quiz', tittel: 'Quiz', tekst: 'Tre kjappe spørsmål', klar: false },
    ],
  },
};
