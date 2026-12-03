# Lingue e pacchetti lingua

MTC Books ha due lingue incluse, **italiano** e **inglese**. Altre lingue si aggiungono con un **pacchetto lingua**:
un file JSON che l'utente importa da **Impostazioni → Lingua → Aggiungi lingua…**, sul web e sul desktop.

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
anche come lingua del libro; un libro in una lingua di cui non si ha il pacchetto si stampa in inglese.

## Per i traduttori

1. In **Impostazioni → Lingua**, **Modello per tradurre** scarica un pacchetto con tutte le chiavi e il testo inglese.
2. Cambiare `meta.code` e `meta.name`, tradurre i valori lasciando invariati le chiavi e i segnaposto `{…}`.
3. Plurali: si traducono le forme `.one` e `.other` presenti nel modello. Le forme `.few`/`.many` di alcune lingue
   (categorie di `Intl.PluralRules`) per ora non si possono aggiungere, perché le chiavi non previste si scartano:
   in quei casi si usa `.other`.
4. Importare il file con **Aggiungi lingua…** e controllare.

## Non ancora fatto

- Scaricamento dei pacchetti da un catalogo in rete: per ora solo importazione da file.
- Manuale nelle lingue dei pacchetti: il manuale esiste in italiano e in inglese.
