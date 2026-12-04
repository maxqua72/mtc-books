# Lingue e pacchetti lingua

MTC Books ha due lingue incluse, **italiano** e **inglese**. Altre lingue si aggiungono con un **pacchetto lingua**:
un file JSON che l'utente scarica da **Impostazioni → Lingua → Scarica lingue…** oppure importa con
**Aggiungi da file…**, sul web e sul desktop.

## Due lingue diverse: interfaccia e libro

| | Dove si sceglie | Dove si salva | Cosa traduce |
|---|---|---|---|
| **Lingua dell'interfaccia** | Impostazioni | Su questo dispositivo (IndexedDB, impostazione `language`) | Menu, pulsanti, finestre, messaggi; nel desktop anche menu e finestre di dialogo del sistema |
| **Lingua del libro** | Proprietà del libro → Generale | Nel `.mtcbook` (`book.json`, campo `language`) | Testi stampati: «Capitolo», «Diagramma», indice, legenda dei simboli, indici delle partite e dei giocatori, testi pronti prima del numero del diagramma, parole delle mosse dettate |

Sono separate perché un autore italiano può scrivere un libro in inglese, e il libro deve uscire uguale su
qualunque computer lo apra. La lingua predefinita dell'interfaccia è quella del sistema (italiano se è italiano,
altrimenti inglese); un libro nuovo prende la lingua dell'interfaccia.

## Come funziona nel codice

- **Cataloghi** in `packages/shared/src/i18n/`: `it.ts` (riferimento, sempre completo) ed `en.ts`. Ogni catalogo ha
  due parti: `ui` (interfaccia) e `book` (testi stampati, chiavi `book.*`). Il tipo di `en.ts` è
  `Record<UiKey, string>`, quindi una chiave mancante in inglese è un errore di compilazione.
- **Chiavi piatte** («toolbar.bold»). Segnaposto `{nome}`. Plurali con il parametro `n`: si cerca
  `chiave.one`/`chiave.other` secondo `Intl.PluralRules` della lingua.
- **Ricaduta**: lingua scelta → inglese → italiano. Una chiave assente ovunque mostra la chiave stessa.
- **App** (`packages/app/src/i18n/`):
  - `index.ts` (puro, usabile in utils e test): `t()` per l'interfaccia, `bt()` per i testi del libro,
    `btIn(codice, …)` per una lingua precisa; `uiLanguage` e `bookLanguage` sono `ref` reattivi;
  - `settings.ts`: legge e salva la lingua e i pacchetti, avvisa il desktop.
  Si è scelto un modulo proprio invece di `vue-i18n` perché la Content Security Policy del desktop vieta `eval`
  (il compilatore dei messaggi di vue-i18n lo usa) e perché i pacchetti si caricano a runtime.
- **Desktop** (`packages/desktop/src/main/i18nText.ts`, `i18n.ts`): il processo principale conosce solo italiano e
  inglese. La pagina gli comunica la lingua con `window.mtcDesktop.setLanguage` (canale `app:set-language`);
  con un pacchetto di un'altra lingua le finestre di sistema restano in inglese. Il menu si ricostruisce al cambio.
- **Controllo** `pnpm check:i18n` (`scripts/check-i18n.mjs`): stesse chiavi in italiano e inglese, nessun testo vuoto,
  nessun testo scritto direttamente nei template Vue o in `alert`/`confirm`.

### Aggiungere un testo

1. Aggiungere la chiave in `it.ts` **e** in `en.ts`, nella parte giusta (`ui` o `book`).
2. Usare `t('chiave')` nell'interfaccia, `bt('book.chiave')` per ciò che finisce stampato nel libro.
3. Mai costruire frasi concatenando pezzi tradotti: l'ordine delle parole cambia tra le lingue, si usano i segnaposto.
4. I testi tradotti si mostrano sempre come testo (`{{ }}`), mai con `v-html`.

## Formato del pacchetto

```json
{
  "meta": { "code": "de", "name": "Deutsch", "version": 1 },
  "ui":   { "save.work": "Arbeit speichern", "…": "…" },
  "book": { "book.section.chapter": "Kapitel {n}", "…": "…" }
}
```

- `meta.code`: codice della lingua, `xx` o `xx-YY` (per esempio `de`, `pt-BR`); non può essere `it` né `en`.
- `meta.name`: nome della lingua scritto nella lingua stessa, al massimo 60 caratteri.
- `ui`, `book`: le stesse chiavi dei cataloghi inclusi.

### Regole di validazione (`validatePack`, `shared/src/i18n/core.ts`)

Il pacchetto arriva da fuori, quindi si accetta solo testo:

- solo le chiavi che l'app conosce; le altre si scartano;
- solo stringhe, al massimo 2000 caratteri, senza `<` né `>`;
- un testo scartato o mancante usa l'inglese; l'app dice quanti testi mancano;
- un pacchetto con lo stesso codice di uno già importato lo sostituisce.

I pacchetti importati stanno in IndexedDB (impostazione `language-packs`), sia sul web sia sul desktop, e si
tolgono con **Togli**. Un pacchetto fornisce anche i testi `book.*`, quindi la sua lingua si può scegliere
anche come lingua del libro; un libro in una lingua di cui non si ha il pacchetto si stampa in inglese, e
**Proprietà del libro** mostra quella lingua come «non scaricata» con un avviso (`BookPropertiesModal.vue`).

## Per i traduttori

1. In **Impostazioni → Lingua**, **Modello per tradurre** scarica un pacchetto con tutte le chiavi e il testo inglese.
2. Cambiare `meta.code` e `meta.name`, tradurre i valori lasciando invariati le chiavi e i segnaposto `{…}`.
3. Plurali: si traducono le forme `.one` e `.other` presenti nel modello. Accanto a ogni `.other` si possono
   aggiungere le altre forme della lingua (`.zero`, `.two`, `.few`, `.many`, categorie di `Intl.PluralRules`):
   il russo, per esempio, usa `.few` («2 строки») e `.many` («5 строк»). La forma `.one` del russo vale anche per
   21, 31…: deve contenere `{n}` anche dove l'inglese scrive «1».
4. Importare il file con **Aggiungi da file…** e controllare.
5. Per pubblicarlo: aggiungere il file nella cartella `languages/` (vedi sotto).

## Lingue da scaricare

Le lingue scaricabili nascono nella cartella `languages/` del repository (`<codice>.json` più `index.json`,
che si rigenera con `pnpm languages:index`). `pnpm test` (`app/tests/languagePacks.test.ts`) controlla che
ogni pacchetto sia valido, senza chiavi sconosciute, con gli stessi segnaposto dell'inglese, e che
l'indice sia aggiornato.

Il workflow **Pacchetti lingua** (`.github/workflows/languages.yml`), al push su `main` che tocca `languages/`,
ricontrolla i pacchetti e li copia nel repository pubblico `mtc-books-releases` (cartella `languages/`) con il
segreto `RELEASES_TOKEN`. L'app li legge da `raw.githubusercontent.com` (`app/src/i18n/remote.ts`), che permette
lo scaricamento anche alla versione web; la CSP del desktop ammette solo quell'indirizzo
(`desktop/src/main/csp.ts`). Il catalogo si legge solo quando l'utente lo chiede (vedi la pagina Privacy del manuale).

Ogni pacchetto ha `meta.version`: chi ha scaricato una versione più vecchia vede **Aggiorna**. Le traduzioni
pubblicate valgono subito per tutte le versioni dell'app; i testi nuovi che un pacchetto non ha ancora restano in
inglese, e l'elenco mostra quanti sono (`missing` in `index.json`).

Le parole delle mosse dettate (`utils/dictatedMoves.ts`) esistono solo in italiano e in inglese: con un libro in
un'altra lingua si usano quelle inglesi.

## Procedure

### Correggere o completare una traduzione

1. Modificare i testi in `languages/<codice>.json`, lasciando invariati chiavi e segnaposto `{…}`.
2. Aumentare `meta.version` di 1: chi ha già scaricato la lingua vede **Aggiorna** in Impostazioni.
3. `pnpm languages:index` per rigenerare `languages/index.json` (versione e testi mancanti).
4. `pnpm test`: `app/tests/languagePacks.test.ts` fallisce per pacchetti non validi, chiavi sconosciute,
   segnaposto diversi dall'inglese o indice non aggiornato.
5. Commit e push su `main`.
6. Controllare in GitHub **Actions → Pacchetti lingua**: al termine i file sono in `mtc-books-releases/languages/`.

Non serve un rilascio dell'app.

### Aggiungere una lingua

1. Partire dal modello (**Impostazioni → Lingua → Modello per tradurre**) o da un pacchetto esistente.
2. Salvarlo come `languages/<codice>.json` con `meta.code` uguale al nome del file, `meta.name` nella lingua stessa,
   `meta.version` 1. Il codice è `xx` o `xx-YY` (per esempio `pt-BR`).
3. Proseguire dal punto 3 della procedura precedente.

### Testi nuovi dell'interfaccia

Un testo nuovo si aggiunge in `it.ts` ed `en.ts` (vedi sopra); i pacchetti non vanno aggiornati nello stesso momento.
Finché un pacchetto non lo traduce, quel testo resta in inglese: `pnpm test` lo segnala (riga `# testi da tradurre: …`)
senza fallire, e nell'app l'elenco delle lingue mostra quanti testi sono ancora in inglese. Le traduzioni si
recuperano quando conviene, con la procedura «Correggere o completare una traduzione».

Una chiave rinominata o tolta, invece, rende «sconosciuta» quella vecchia nei pacchetti e `pnpm test` fallisce:
va rinominata o tolta anche in `languages/`.

## Non ancora fatto

- Manuale nelle lingue dei pacchetti: il manuale esiste in italiano e in inglese.
