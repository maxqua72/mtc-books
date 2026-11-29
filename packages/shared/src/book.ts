/**
 * Versione del formato .mtcbook. Si aumenta solo per modifiche che una versione precedente dell'app
 * non saprebbe salvare senza perdere dati; i campi facoltativi nuovi non la cambiano.
 */
export const BOOK_FORMAT_VERSION = 2

/**
 * Versione da scrivere nel file: 2 solo se un capitolo contiene una tabella (introdotte con la versione 2),
 * così i libri senza tabelle restano apribili anche con le versioni precedenti dell'app.
 * `sections`: JSON grezzo delle sezioni, con l'HTML del capitolo dentro.
 */
export function formatVersionFor(sections: string[]): number {
  return sections.some(json => json.includes('<table')) ? 2 : 1
}

/** I file scritti prima dell'introduzione del campo valgono come versione 1 */
export function readFormatVersion(book: unknown): number {
  const v = (book as { formatVersion?: unknown } | null)?.formatVersion
  return Number.isInteger(v) && (v as number) >= 1 ? (v as number) : 1
}

export const isBookTooNew = (book: unknown): boolean => readFormatVersion(book) > BOOK_FORMAT_VERSION

export const BOOK_TOO_NEW_MESSAGE = 'Questo libro è stato salvato con una versione più recente di MTC Books. Aggiorna l\'applicazione per aprirlo.'
