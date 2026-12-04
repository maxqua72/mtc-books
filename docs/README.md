# Documentazione tecnica

| Documento | Contenuto |
|---|---|
| [architettura.md](./architettura.md) | Pacchetti, modello dati, editor, percorso del PDF, app desktop, test e rilascio |
| [formato-mtcbook.md](./formato-mtcbook.md) | Struttura del file `.mtcbook`, HTML delle sezioni, versioni del formato e compatibilità |
| [requisiti-stile-diagrammi.md](./requisiti-stile-diagrammi.md) | Requisiti dello stile dei diagrammi (numerazione, tratto, coordinate) |
| [requisiti-conversione-mosse-dettate.md](./requisiti-conversione-mosse-dettate.md) | Requisiti del comando «Converti mosse» |
| [pacchetti-lingua.md](./pacchetti-lingua.md) | Lingua dell'interfaccia e del libro, cataloghi dei testi, formato e validazione dei pacchetti lingua, lingue da scaricare e loro pubblicazione |

Il manuale per l'utente è in `packages/manual`; installazione, verifiche e rilascio sono nel [README](../README.md).

## Convenzioni

- **Requisiti di una funzione**: un file `requisiti-<funzione>.md` scritto prima di implementarla, con requisiti
  numerati (per esempio `RT-1`) a cui i commenti del codice e i test possono rimandare. Si aggiorna quando la
  funzione cambia.
- **Architettura e formato** si aggiornano nello stesso commit che cambia la struttura del codice o il formato del file.
- **Commenti nel codice**: ogni file comincia con un commento che ne dice lo scopo; dentro il codice si spiega il
  *perché* delle scelte non ovvie, non il *cosa*. Le funzioni esportate dei pacchetti condivisi hanno un JSDoc.
- Lingua: italiano, come l'interfaccia e il manuale.
