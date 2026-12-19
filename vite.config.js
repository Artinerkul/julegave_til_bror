import { defineConfig } from 'vite';

export default defineConfig({
  // Relative stier, så siden virker på GitHub Pages uansett hva repoet heter.
  base: './',
  server: {
    // Gjør dev-serveren tilgjengelig utenfor containeren.
    host: true,
    // Filendringer på Windows-monterte mapper oppdages bare med polling.
    watch: { usePolling: true, interval: 300 },
  },
});
