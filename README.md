# Julegave til lillebror

En nettside laget som julegave til lillebroren min, Arvin, som liker piano, elsparkesykler og gaming.

**Se siden: https://artinerkul.github.io/julegave_til_bror/**

![Skjermdump fra mobil: gavepapiret som rives opp, menyen og spillet](docs/skjermdump.png)

## Hva er det?

- **Gaven:** forsiden er dekket av gavepapir som man river opp med fingeren. Under ligger en julehilsen.
- **Spillet:** man kjører elsparkesykkel på et klaviatur gjennom en neonby. Hver note man tar, spiller neste tone i sangen, akkurat på slaget. Bommer man, kommer det en fjert i samme tone.
  - Kort trykk gir kort hopp, langt trykk gir langt hopp, og wheelie gir doble poeng til man tipper.
  - Seks sanger å velge mellom, blant annet Mozarts symfoni nr. 40, *I Dovregubbens hall* og *Für Elise*. Tempoet øker for hver runde.
  - Man tjener mynter som kan brukes i en butikk på nye sparkesykler, poengboost og titler, helt opp til «Kongen av konger».
- **Quizen:** tre spørsmål om Arvin.
- **Rebusen:** tre matteoppgaver i hver sin fane. Svarene blir koden til en kodelås i den fjerde fanen, og riktig kode forteller hvor den ekte gaven er.

Siden er laget for mobil først, men fungerer også på nettbrett og PC.

## Teknologi

- **[Vite](https://vite.dev/)** med vanlig HTML, CSS og JavaScript, uten rammeverk
- **Canvas** for gavepapiret og spillet
- **Web Audio API** for piano, bass, trommer og fjerter. Pianoet og kompet lages i nettleseren, uten lydfiler.
- **`node:test`** for tester av spillregler, sanger og butikk
- **GitHub Actions** og **GitHub Pages** for publisering
- **Dev Container** med Node.js 22 og Claude Code

## Kjøre lokalt med dev container

Du trenger [Docker Desktop](https://www.docker.com/products/docker-desktop/), [VS Code](https://code.visualstudio.com/) og utvidelsen [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers).

1. Klon repoet og åpne mappen i VS Code.
2. Velg **Reopen in Container** når VS Code spør, eller kjør kommandoen *Dev Containers: Reopen in Container*. Første gang tar det noen minutter.
3. Installer pakkene og start dev-serveren i terminalen i VS Code:

   ```sh
   npm install
   npm run dev
   ```

4. Port 5173 videresendes automatisk, og siden åpnes på http://localhost:5173. Endringer vises med en gang du lagrer.

Andre kommandoer:

| Kommando | Hva den gjør |
|---|---|
| `npm test` | Kjører testene |
| `npm run build` | Bygger siden til `dist/` |
| `npm run preview` | Viser den ferdigbygde siden |

> Sier git «detected dubious ownership» inne i containeren, kjør
> `git config --global --add safe.directory /workspaces/julegave_til_bror`.

## Endre innholdet

| Fil | Innhold |
|---|---|
| `src/innhold.js` | Julehilsen, quizspørsmål, rebusoppgaver og kode, menytekster og `julemodus` |
| `src/melodier.js` | Sangene i spillet. Oppskriften står øverst i filen. |
| `src/sparing.js` | Varer og priser i butikken |

Når julen er over, kan du sette `julemodus: false` i `src/innhold.js`. Da forsvinner gavepapiret og julesangen, og siden starter rett i menyen.

## Publisering

Alt som pushes til `main`, bygges og publiseres automatisk til GitHub Pages av [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Det tar et par minutter.

## Lyd

Fjertene er laget av [«Fart»](https://commons.wikimedia.org/wiki/File:Fart.ogg) av El Charpi fra Wikimedia Commons, under lisensen [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). De er klippet og stemt om; se [`src/lyder/KREDITERING.md`](src/lyder/KREDITERING.md). Sangene er så gamle at de er fri for opphavsrett.
