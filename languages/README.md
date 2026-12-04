# Pacchetti lingua

Questa cartella contiene i pacchetti lingua che gli utenti scaricano da **Impostazioni → Lingua → Scarica lingue…**:
un file per lingua, `<codice>.json` (per esempio `de.json`, con `meta.code` uguale al nome del file), più `index.json`,
l'elenco che legge l'app. Formato e regole sono in [docs/pacchetti-lingua.md](../docs/pacchetti-lingua.md).

## Correggere o completare una traduzione

1. Modifica i testi nel file della lingua. Non toccare le chiavi né i segnaposto (`{n}`, `{name}`…).
2. Aumenta `meta.version` di 1: chi ha già scaricato la lingua vedrà **Aggiorna**.
3. Rigenera l'elenco: `pnpm languages:index`.
4. Controlla: `pnpm test` (in particolare `app/tests/languagePacks.test.ts`).
5. Commit e push su `main`.
6. In GitHub, **Actions → Pacchetti lingua** deve finire senza errori: da quel momento la lingua corretta si scarica.

Non serve un nuovo rilascio dell'app: le traduzioni pubblicate valgono subito per tutte le versioni.

La procedura completa, con l'aggiunta di una lingua nuova e i testi nuovi dell'interfaccia, è in
[docs/pacchetti-lingua.md](../docs/pacchetti-lingua.md#procedure).
