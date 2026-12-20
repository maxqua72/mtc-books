/**
 * Versione del formato .mtcbook. Si aumenta solo per modifiche che una versione precedente dell'app
 * non saprebbe salvare senza perdere dati; i campi facoltativi nuovi non la cambiano.
 */
export const BOOK_FORMAT_VERSION = 4

/**
 * Versione da scrivere nel file: la più bassa che conserva tutti i contenuti, così gli altri libri restano
 * apribili anche con le versioni precedenti dell'app, che perderebbero salvando i contenuti che non conoscono.
 * - 4: riquadri di testo;
 * - 3: riferimenti a capitoli e paragrafi, «Soluzione di…» (anche nei commenti delle mosse);
 * - 2: tabelle, stile proprio di un diagramma;
 * - 1: il resto.
 * L'id dei titoli (data-heading-id) da solo non alza la versione: senza riferimenti non serve a nulla.
 * `sections`: JSON grezzo delle sezioni, con l'HTML del capitolo dentro.
 */
export function formatVersionFor(sections: string[]): number {
  if (sections.some(json => /data-type=\\?"text-box/.test(json))) return 4
  if (sections.some(json => /section-ref|solution-ref/.test(json))) return 3
  return sections.some(json => json.includes('<table') || json.includes('data-diagram-style')) ? 2 : 1
}

/** I file scritti prima dell'introduzione del campo valgono come versione 1 */
export function readFormatVersion(book: unknown): number {
  const v = (book as { formatVersion?: unknown } | null)?.formatVersion
  return Number.isInteger(v) && (v as number) >= 1 ? (v as number) : 1
}

/** Il file è stato scritto da una versione più recente dell'app? Allora non si apre, per non perdere dati salvandolo */
export const isBookTooNew = (book: unknown): boolean => readFormatVersion(book) > BOOK_FORMAT_VERSION
