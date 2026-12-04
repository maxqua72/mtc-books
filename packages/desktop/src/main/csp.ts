// Content Security Policy dell'app e del manuale
const directives = (scripts: string) => [
  'default-src \'self\'',
  `script-src ${scripts}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Catalogo dei pacchetti lingua (Impostazioni → Lingua): solo i file pubblicati in mtc-books-releases
  "connect-src 'self' https://raw.githubusercontent.com/maxqua72/mtc-books-releases/",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ')

const APP_CSP = directives("'self'")
// Il manuale è una build statica di VitePress, che genera script inline; non contiene dati dell'utente
const MANUAL_CSP = directives("'self' 'unsafe-inline'")

/** CSP per un percorso servito da app://mtc: quella del manuale ammette gli script inline di VitePress */
export const cspFor = (pathname: string): string =>
  pathname.startsWith('/manual/') ? MANUAL_CSP : APP_CSP
