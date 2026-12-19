// All tekst som er lett å bytte ut, ligger her.
// Søk etter «BYTT UT» for å finne det som mangler.
// NB: Siden er åpen for alle. Ikke skriv etternavn, skole, adresse eller lignende.

export const innhold = {
  // true  = gavepapir og julehilsen først
  // false = rett til menyen, uten jul
  julemodus: true,

  navn: 'Arvin',

  gave: {
    fra: 'Artin',
    hint: 'Dra fingeren for å rive opp papiret',
  },

  hilsen: {
    tittel: 'God jul, Arvin!',
    avsnitt: [
      'Det har sikkert vært mega kjedelig uten meg, men jeg tror du har klart deg fint. Jeg gikk for en litt mer kreativ julegave til deg … bare å glede seg.',
      'Du er snill og omtenksom, og å snakke med deg gir en hvilken som helst person glede. Aldri glem at du er best!',
    ],
    avslutning: 'Klem fra storebror',
    knapp: 'Trykk start',
  },

  // Vises bak «Om siden» i menyen. Lisensen krever at dette står på siden
  // så lenge fjerteopptaket brukes.
  kreditering: {
    tekst: 'Fjertene er laget av et ekte opptak fra Wikimedia Commons, klippet og stemt om:',
    lenker: [
      ['«Fart» av El Charpi', 'https://commons.wikimedia.org/wiki/File:Fart.ogg'],
      ['Lisens: CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/deed.no'],
    ],
  },

  meny: {
    undertittel: 'Velg modus',
    valg: [
      { id: 'spill', tittel: 'Spill', tekst: 'Sparkesykkel, hopp og toner', klar: true },
      { id: 'quiz', tittel: 'Quiz', tekst: 'Hvor godt kjenner du deg selv?', klar: true },
    ],
  },

  // riktig = nummeret på riktig svar, der det første svaret er 1.
  // Legg til eller fjern spørsmål ved å kopiere eller slette en hel { … }-blokk.
  quiz: {
    sporsmal: [
      {
        tekst: '[BYTT UT: spørsmål 1, f.eks. om piano]',
        svar: ['[BYTT UT: svar 1]', '[BYTT UT: svar 2]', '[BYTT UT: svar 3]'],
        riktig: 1,
        fakta: '[BYTT UT: fun fact som vises etter svaret]',
      },
      {
        tekst: '[BYTT UT: spørsmål 2, f.eks. om sparkesykkel]',
        svar: ['[BYTT UT: svar 1]', '[BYTT UT: svar 2]', '[BYTT UT: svar 3]'],
        riktig: 2,
        fakta: '[BYTT UT: fun fact]',
      },
      {
        tekst: '[BYTT UT: spørsmål 3, f.eks. en intern vits]',
        svar: ['[BYTT UT: svar 1]', '[BYTT UT: svar 2]', '[BYTT UT: svar 3]'],
        riktig: 3,
        fakta: '[BYTT UT: fun fact]',
      },
    ],
    // Vises til slutt: alt riktig, noe riktig, ingenting riktig.
    resultat: {
      alt: 'Full pott! Du kjenner deg selv ganske godt.',
      noe: 'Ikke verst. Men er du sikker på at du er deg?',
      ingen: 'Null riktige. Hvem er du, og hva har du gjort med Arvin?',
    },
  },
};
