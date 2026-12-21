// All tekst som er lett å bytte ut, ligger her.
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
      { id: 'rebus', tittel: 'Rebus', tekst: 'Knekk koden til låsen', klar: true },
    ],
  },

  // Svaret på hver oppgave er ett siffer i koden, i samme rekkefølge.
  // Endrer du en oppgave, må du endre kode også. Testen i test/innhold.test.js regner etter.
  // tips er valgfritt.
  rebus: {
    intro: 'Svaret på hver oppgave er ett siffer i koden. Løs alle tre, og prøv koden på låsen.',
    oppgaver: [
      {
        tittel: 'Juleregning',
        linjer: ['🎄 + 🎄 + 🎄 = 18', '🎄 − ⭐ = 4', '⭐ × 🎁 + 🎄 = 14'],
        sporsmal: '🎄 − 🎁 ÷ ⭐ = ?',
        tips: 'Husk at deling kommer før pluss og minus.',
      },
      {
        tittel: 'Pepperkakene',
        linjer: [
          'Nissen har bakt 48 pepperkaker.',
          'Først gir han en fjerdedel til reinsdyrene.',
          'Så gir han halvparten av det som er igjen til nissebarna.',
          'Resten deler han likt mellom sine 3 alver.',
        ],
        // Valgfritt bilde: kaker i rader, og hvem som får kaker.
        bilde: {
          kaker: 48,
          perRad: 12,
          mottakere: [
            ['🦌', 'Reinsdyrene'],
            ['🧒🧒', 'Nissebarna'],
            ['🧝🧝🧝', 'Alvene'],
          ],
        },
        sporsmal: 'Hvor mange pepperkaker får hver alv?',
      },
      {
        tittel: 'Fibonacci',
        linjer: ['1, 1, 2, 3, 5, 8, ?'],
        sporsmal: 'Hvilket tall kommer etter 8? Du trenger bare det siste sifferet.',
        tips: 'Ser du noen sammenheng mellom et tall og de to tallene før?',
      },
    ],
    kode: '463',
    feil: 'Låsen sitter fast. Prøv igjen!',
    apnet: 'Nå kan du koden! Åpne den låste sekken under bordet, og se hva som venter deg!',
  },

  // riktig = nummeret på riktig svar, der det første svaret er 1.
  // fakta er valgfritt: en fun fact som vises etter svaret.
  // Legg til eller fjern spørsmål ved å kopiere eller slette en hel { … }-blokk.
  quiz: {
    sporsmal: [
      {
        tekst: 'Hvem sier «baba jan»?',
        svar: ['Baba', 'Isabella', 'Mahoor'],
        riktig: 3,
      },
      {
        tekst: 'Hva heter den nye vennen din, som hjelper deg med å repetere?',
        svar: ['Grok', 'ChatGPT', 'Valdemar'],
        riktig: 1,
      },
      {
        tekst: 'Hva er den beste (verste) julegaven du har fått?',
        svar: ['Denne nettsiden', 'Brainrot Brian', 'Bamse'],
        riktig: 2,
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
