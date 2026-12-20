# MTC Books

Editor per scrivere libri di scacchi. Monorepo pnpm: `app` (Vue), `shared`, `pdf-core`, `desktop` (Electron), `server` (opzionale).

Comandi per PowerShell, da eseguire nella cartella principale del progetto.

## Prima installazione

| Comando | Cosa fa |
|---|---|
| `corepack enable` | Attiva pnpm alla versione del progetto (Node 22.12 o successivo) |
| `pnpm install` | Installa le dipendenze |

## Sviluppo

| Attività | Comando | Note |
|---|---|---|
| Web app | `pnpm dev:app` | Vite su `localhost:5174`; avvia anche il manuale su `localhost:5175` |
| Desktop | `pnpm dev:app`, poi in un secondo terminale `pnpm dev:desktop` | Serve Vite già avviato; aggiornamento a caldo |
| Server PDF (opzionale) | `pnpm dev:server` | Non serve al prodotto |

## Documentazione tecnica

In `docs/`: [architettura](docs/architettura.md) (pacchetti, dati, PDF, app desktop),
[formato del file `.mtcbook`](docs/formato-mtcbook.md) e i requisiti delle singole funzioni. Ogni pacchetto ha un
README con i suoi comandi.

## Manuale utente

I testi sono file Markdown in `packages/manual` (italiano) e `packages/manual/en` (inglese, stessi nomi di pagina); i menu laterali delle due lingue sono in `packages/manual/.vitepress/config.ts`.

| Attività | Comando | Note |
|---|---|---|
| Anteprima del solo manuale | `pnpm dev:manual` | Su `localhost:5175/manual/`, con aggiornamento a caldo; non serve se è già attivo `pnpm dev:app`, che usa la stessa porta |
| Controllo | `pnpm --filter @mtc/manual docs:build` | Fallisce se un link interno è rotto |

Gli screenshot in `packages/manual/public/screenshots` (inglese in `screenshots/en`) sono file versionati: build e installer usano quelli presenti e **non li rigenerano**. Vanno rigenerati con un comando separato quando cambia l'aspetto di una schermata, in uno di questi due modi:

- **Da GitHub** (consigliato): **Actions → Screenshot del manuale → Run workflow**, scegliendo il branch. Avvia la vera app con un libro di esempio e fa il commit delle immagini sul branch. L'azione compare dopo l'unione in `main`.
- **Dal PC**: i comandi sotto, poi `git add` e commit delle immagini. Serve Stockfish nel `PATH`, altrimenti lo screenshot del motore non viene aggiornato e il comando termina con errore.

```powershell
pnpm --filter @mtc/app build
cd packages\desktop; node scripts/copy-assets.mjs; pnpm exec tsup; cd ..\..
pnpm --filter @mtc/manual screenshots
```

Il libro di esempio e le schermate fotografate sono definiti in `packages/manual/scripts/capture.mjs`; il comando fotografa l'app in italiano e poi in inglese (una lingua sola: `node scripts/capture.mjs --lang=en` in `packages/manual`). Le etichette dei pulsanti si leggono dai cataloghi delle traduzioni (`scripts/labels.mjs`).

`pnpm --filter @mtc/app build` genera il manuale in `packages/app/dist/manual`, quindi web e installer lo includono da soli.
Quando una modifica cambia ciò che l'utente vede, aggiorna anche la pagina del manuale nello stesso commit.

## Libro di esempio

`esempi/dall-apertura-al-finale.mtcbook` è un libro completo, realizzato con l'app, che ne mostra quasi tutte le funzioni: copertina e quarta di copertina, indice, sezioni senza numero (prefazione, bibliografia), legenda dei simboli, indici delle partite e dei giocatori, diagrammi centrati, a margine e affiancati, alberi di mosse con varianti e commenti, riquadri di testo, riferimenti ai diagrammi. Le immagini di copertina sono dell'autore del progetto.

È la **matrice**: su git c'è solo questo file, a colonna unica e senza rilegatura. Si modifica aprendolo nell'app e salvandolo. I PDF non sono versionati: si rigenerano in locale con

```powershell
pnpm libro-esempio
```

Il comando fa la build dell'app e del desktop, apre una copia della matrice nella vera app (la matrice non viene mai salvata) ed esporta in `esempi/pdf`, cartella ignorata da git, tre versioni dello stesso libro:

| File | Proprietà del Libro usate per l'esportazione |
|---|---|
| `dall-apertura-al-finale.pdf` | Come nella matrice |
| `dall-apertura-al-finale-fronte-retro.pdf` | **Rilegatura**: **Fronte/retro** |
| `dall-apertura-al-finale-due-colonne.pdf` | **Layout a due colonne** |

Lo script è `packages/manual/scripts/libro-esempio.mjs`. Il libro serve anche come banco di prova: dopo una modifica all'impaginazione, rigenera i PDF e controlla numeri di pagina, indici e diagrammi.

**Quando aggiornare la matrice:** se cambia il formato del file `.mtcbook`, riapri la matrice nell'app e salvala, così resta nel formato corrente.

**Distribuzione:** la matrice non è nell'installatore. A ogni rilascio, `release.yml` la allega alla bozza di release come file separato. Dopo la pubblicazione si scarica da <https://github.com/maxqua72/mtc-books-releases/releases/latest/download/dall-apertura-al-finale.mtcbook>.

## Prova della build compilata

| Attività | Comando | Note |
|---|---|---|
| App desktop come se fosse installata | `pnpm --filter @mtc/desktop start` | Compila l'app e carica `app://mtc`: alcuni difetti compaiono solo qui |
| Build della web app | `pnpm --filter @mtc/app build` | Risultato in `packages/app/dist`, da servire come sito statico |

## Verifica prima del commit

```powershell
pnpm check:boundaries   # regole di dipendenza tra i pacchetti
pnpm check:i18n         # traduzioni: stesse chiavi in italiano e inglese, nessun testo fisso (anche nel CSS)
pnpm typecheck          # controllo dei tipi
pnpm test               # test automatici
pnpm build              # build di tutti i pacchetti
```

## Commit e push

```powershell
git status              # controlla i file coinvolti
git add -A
git commit -m "Descrizione della modifica"
git push origin main
```

Il push avvia la CI ma non pubblica nulla: il rilascio parte solo con un tag `v*`.

## Cambiare l'icona dell'applicazione

Le icone non si rigenerano durante la compilazione: `icon.png` e `icon.ico` sono file versionati e vanno ricreati con un comando separato.

1. Sostituisci `packages/desktop/build/icon.svg` con la nuova immagine, mantenendo questo nome. Conviene un disegno quadrato con fondo trasparente.
2. Esegui `pnpm --filter @mtc/desktop icons`: ricrea `build/icon.png` (1024 px) e `build/icon.ico` (da 16 a 256 px).
3. Controlla il risultato con `pnpm dist:desktop` e fai il commit dei tre file.

L'icona di finestra, installer e file `.mtcbook` viene da questi file. Il comando non tocca gli altri due file, da aggiornare a mano se devono cambiare:

| File | Dove si vede |
|---|---|
| `packages/app/public/favicon.svg` | Scheda del browser nella versione web |
| `packages/app/src/assets/mtcbooks-logo.svg` | Intestazione e schermata iniziale dell'app |

## Installazione di prova (senza pubblicare)

| Attività | Come |
|---|---|
| Creare l'installer | `pnpm dist:desktop`: crea `packages\desktop\release\MTC-Books-Setup-<versione>.exe` |
| Installare | Esegui il file; se compare SmartScreen: **Ulteriori informazioni** → **Esegui comunque** |
| Disinstallare | **Impostazioni → App → App installate → MTC Books → Disinstalla** |
| Ripartire da zero | Dopo la disinstallazione cancella `%APPDATA%\MTC Books` (libro di lavoro e profili motore) |

L'app installata e `start` condividono i dati in `%APPDATA%\MTC Books`.

## Pacchetti lingua

Le lingue che gli utenti scaricano (tedesco, spagnolo, francese, russo, cinese, giapponese) sono nella cartella
`languages/`. Per correggere o completare una traduzione, senza rilasciare l'app:

1. modifica il file della lingua (`languages/<codice>.json`) e aumenta `meta.version` di 1;
2. `pnpm languages:index`, poi `pnpm test`;
3. commit e push su `main`: il workflow **Pacchetti lingua** (Actions) la pubblica in `mtc-books-releases`.

Dettagli, lingue nuove e testi nuovi dell'interfaccia: [docs/pacchetti-lingua.md](docs/pacchetti-lingua.md#procedure).

## Rilascio di una versione

Web app e app desktop si rilasciano insieme, con lo stesso numero di versione e dallo stesso commit. Dal terminale di VS Code, sul ramo `main` senza modifiche in sospeso:

| Comando | Quando | Esempio |
|---|---|---|
| `pnpm release` | Correzioni | 1.0.1 → 1.0.2 |
| `pnpm release minor` | Nuove funzioni | 1.0.2 → 1.1.0 |
| `pnpm release major` | Cambiamenti importanti | 1.1.0 → 2.0.0 |

Con `--dry-run` mostra la nuova versione senza toccare nulla; con `--yes` non chiede conferma.

Lo script (`scripts/release.mjs`):

1. controlla di essere su `main`, senza modifiche in sospeso e allineato con GitHub;
2. calcola la nuova versione e chiede conferma;
3. esegue `check:boundaries`, `typecheck` e `test`;
4. aggiorna la versione nei due `package.json`;
5. esegue la build della web app in `packages/app/dist` (se fallisce, riporta la versione com'era e si ferma);
6. fa il commit «Versione x.y.z», crea il tag `vx.y.z` e fa il push di entrambi.

Dopo lo script restano tre passi manuali:

| Passo | Come |
|---|---|
| Pubblicare la web app | Con WinSCP carica il **contenuto** di `packages\app\dist` in `$HOME/mtc-books` sul server (modalità Binaria), poi sul server `sudo ~/deploy-books.sh x.y.z` |
| Attendere l'installer | Il tag avvia `release.yml` (**Actions → Release**), che esegue le verifiche e crea una **bozza** in `mtc-books-releases`. Serve il segreto `RELEASES_TOKEN` |
| Pubblicare l'app desktop | Apri la bozza in <https://github.com/maxqua72/mtc-books-releases/releases> e pubblicala: solo da quel momento gli utenti ricevono l'aggiornamento |

Lo script del server tiene le ultime tre versioni: `sudo ~/deploy-books.sh --list` le elenca, `sudo ~/deploy-books.sh --rollback` torna alla precedente.

## Installazione per l'utente finale

1. Scarica `MTC-Books-Setup-<versione>.exe` da <https://github.com/maxqua72/mtc-books-releases/releases/latest>.
2. Esegui il file. L'app non è firmata: su SmartScreen scegli **Ulteriori informazioni** → **Esegui comunque**.
3. Per il motore, scarica Stockfish da <https://stockfishchess.org/download/> e indicalo nel pannello **Motore**: non è incluso nell'app.

Gli aggiornamenti arrivano da soli; la verifica manuale è in **Aiuto → Verifica aggiornamenti…**. Per disinstallare: **Impostazioni → App → App installate**. I file `.mtcbook` restano dove sono.

## Licenze

Copyright © 2026 Massimo Quagliani (MindTheCheck), che lo ha sviluppato; contatti: <mindthecheck@gmail.com>. MTC Books è software libero: puoi usarlo, modificarlo e ridistribuirlo secondo la [GNU General Public License](LICENSE), versione 3 o, a tua scelta, successiva (`GPL-3.0-or-later`). È distribuito senza alcuna garanzia. La stessa licenza vale per l'app desktop e per la versione web.

I libri scritti con MTC Books appartengono a chi li scrive: la licenza dell'app non li riguarda.

Fanno eccezione, con una licenza propria:

- i pezzi MindTheCheck e MindTheCheck Staunton (`packages/app/src/assets/pieces`): [CC BY-SA 4.0](packages/app/src/assets/pieces/LICENSE.md);
- i caratteri (`packages/app/src/assets/fonts`): Lora ed EB Garamond sono sotto SIL Open Font License 1.1; Chess Merida, Chess Cases e The Good Companions sono freeware dei rispettivi autori, senza un testo di licenza;
- i pacchetti di terzi, tra cui chessground e chessops (`GPL-3.0-or-later`).

L'elenco completo, con i testi delle licenze, si genera a ogni build dell'app in `dist/licenses` (`scripts/third-party-licenses.mjs`): è nella versione web, in `licenses/THIRD-PARTY-LICENSES.txt`, e nell'installatore, nella cartella `resources/licenses`.

Fino alla versione 1.1.0 il codice era pubblicato sotto Apache 2.0; chi lo ha ricevuto con quella licenza può continuare a usarlo così.
