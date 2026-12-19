// Lager et element. Tekst settes med textContent, aldri som HTML.
export function el(tag, { klasse, tekst, ...attributter } = {}, ...barn) {
  const node = document.createElement(tag);
  if (klasse) node.className = klasse;
  if (tekst !== undefined) node.textContent = tekst;
  for (const [navn, verdi] of Object.entries(attributter)) node.setAttribute(navn, verdi);
  node.append(...barn);
  return node;
}

export function settTema(tema, farge) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]').content = farge;
}

export const rolig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// localStorage kan være sperret i privat modus. Da huskes ingenting, men siden virker.
export function hent(nokkel) {
  try {
    return localStorage.getItem(nokkel);
  } catch {
    return null;
  }
}

export function lagre(nokkel, verdi) {
  try {
    localStorage.setItem(nokkel, verdi);
  } catch {
    // Ikke noe å gjøre.
  }
}
