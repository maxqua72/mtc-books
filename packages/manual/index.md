# Introduzione

![La schermata iniziale di MTC Books](/screenshots/schermata-iniziale.png)

MTC Books serve a scrivere libri di scacchi: testo, diagrammi e partite commentate stanno nello stesso documento, che alla fine si esporta in PDF pronto per la lettura o la stampa.

## Cosa puoi fare

- Organizzare il libro in **copertina**, **capitoli** e **indice** generato in automatico.
- Scrivere il testo con titoli, elenchi, colori, link e rientri.
- Mettere in evidenza promemoria e regole con i **riquadri di testo**.
- **Cercare e sostituire** un testo nella sezione aperta o in tutto il libro.
- Registrare partite e varianti come **alberi di mosse**, muovendo i pezzi sulla scacchiera.
- Inserire **diagrammi** con didascalia, numerazione e riferimenti nel testo.
- Citare **capitoli e paragrafi** e collegare gli **esercizi** alle soluzioni.
- Importare partite da file o testo **PGN**.
- Analizzare le posizioni con un **motore UCI** come Stockfish (solo app desktop).
- Esportare un capitolo o il libro intero in **PDF** (solo app desktop) e le partite in **PGN**, per ChessBase o Lichess.

## App desktop e versione web

Esistono due versioni con la stessa interfaccia. L'app desktop è l'editor completo; la versione web serve a scrivere dal browser. Il ponte tra le due è il file `.mtcbook`. Nella versione web la schermata iniziale ha il pulsante **Scarica l'app desktop**; per l'installazione vedi [Installazione](./installazione).

Finché non crei o apri un libro, l'intestazione mostra solo **Apri...**, le impostazioni e il manuale.

| Funzione | App desktop | Versione web |
|---|---|---|
| Scrivere e organizzare il libro | Sì | Sì |
| Scacchiera, alberi, diagrammi, import PGN | Sì | Sì |
| Salvataggio | Sul file, anche automatico | Download del file `.mtcbook` |
| Esportazione PDF | Sì | No |
| Esportazione PGN | Sì | Sì |
| Motore di analisi | Sì | No |
| Scelta delle lingue del controllo ortografico | Sì | Usa quelle del browser |
| Lingua dell'interfaccia e pacchetti lingua | Sì | Sì |

## L'area di lavoro

Con un libro aperto la finestra ha un'intestazione e tre colonne.

![L’area di lavoro con il testo, un albero di mosse, un diagramma e la scacchiera](/screenshots/area-lavoro.png)

- **Intestazione**: versione, [stato del salvataggio](./salvataggio#lo-stato-del-salvataggio) con il nome del file, e comandi **Nuovo**, **Apri...**, impostazioni, manuale, sola lettura, esportazione e salvataggio.
- **Colonna sinistra**: titolo del libro ed elenco delle sezioni.
- **Colonna centrale**: la barra degli strumenti e il foglio su cui scrivi.
- **Colonna destra**: la scacchiera, i comandi di navigazione e la console.

### Più spazio per il foglio

Le colonne laterali si possono ridurre a una striscia sottile:

- **Nascondi le sezioni**, la doppia freccia a destra di **Progetto Attivo**, riduce l'elenco delle sezioni.
- **Nascondi la scacchiera**, la doppia freccia sopra la scacchiera, riduce scacchiera e console.

Per riaprire una colonna clicca la sua striscia: **Mostra le sezioni** o **Mostra la scacchiera**. Con la scacchiera ridotta le mosse di un albero selezionato si scorrono comunque con i tasti freccia.

L'app ricorda la scelta su questo dispositivo. Con lo zoom **Adatta larghezza** il foglio si allarga e occupa lo spazio liberato.

### Finestra stretta

Se restringi la finestra, ad esempio per affiancarla a un'altra, le colonne si riducono da sole: sotto i 1200 pixel di larghezza l'elenco delle sezioni, sotto gli 860 anche la scacchiera. Le puoi riaprire dalla loro striscia; allargando la finestra tornano come le avevi lasciate. Anche l'intestazione si adatta: con la finestra larga mostra tutti i testi, restringendola **Nuovo** e **Apri...** diventano icone, l'interruttore della modifica perde la scritta e, nelle finestre più strette, lo stato del salvataggio resta solo come icona: cliccandola si aprono i dettagli.

Prosegui con [Primi passi](./primi-passi).
