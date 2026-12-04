# Pacchetti lingua

Questa cartella contiene i pacchetti lingua che gli utenti scaricano da **Impostazioni → Lingua → Scarica lingue…**.
Il formato e le regole sono in [docs/pacchetti-lingua.md](../docs/pacchetti-lingua.md).

- Un file per lingua, `<codice>.json` (per esempio `de.json`), con `meta.code` uguale al nome del file.
- `index.json` è l'elenco che legge l'app: si rigenera con `pnpm languages:index` dopo ogni modifica.
- Per una correzione aumenta `meta.version`: chi ha già scaricato la lingua vede **Aggiorna**.
- `pnpm test` controlla che ogni pacchetto sia valido, che i segnaposto (`{n}`, `{name}`…) siano gli stessi
  dell'inglese e che l'indice sia aggiornato.

Al push su `main` il workflow **Pacchetti lingua** copia i file in
[mtc-books-releases/languages](https://github.com/maxqua72/mtc-books-releases/tree/main/languages), da dove l'app
li scarica. Le traduzioni pubblicate valgono subito per tutte le versioni dell'app: i testi che un pacchetto non ha
restano in inglese.
