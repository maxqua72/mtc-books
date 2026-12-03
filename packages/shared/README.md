# @mtc/shared

Tipi e costanti usati da più pacchetti. Non importa nulla di specifico di una piattaforma
(niente Node, Electron, Vue o altri pacchetti `@mtc/`): si può usare ovunque.

| File | Contenuto |
|---|---|
| `src/ipc.ts` | Nomi dei canali IPC e tipo del ponte `window.mtcDesktop` (`DesktopBridge`) |
| `src/pdf.ts` | Richieste e risultati dell'esportazione PDF |
| `src/engine.ts` | Stato, opzioni, richieste e risultati del motore UCI |
| `src/capabilities.ts` | Cosa sa fare la piattaforma corrente (`PlatformCapabilities`) |
| `src/pageFormats.ts` | Misure dei formati di pagina, unica fonte per app, desktop e server |
| `src/book.ts` | Versione del formato `.mtcbook` e compatibilità (vedi [docs/formato-mtcbook.md](../../docs/formato-mtcbook.md)) |
| `src/spellcheck.ts` | Lingue del controllo ortografico e pulizia delle impostazioni |
| `src/links.ts` | Indirizzo da cui si scarica l'app desktop |
