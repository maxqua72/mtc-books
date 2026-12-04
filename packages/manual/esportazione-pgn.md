# Esportare in PGN

Le partite e le analisi del libro si possono esportare in un file PGN, da aprire con ChessBase, importare in uno studio Lichess o ricaricare in MTC Books. Funziona anche nella versione web: il file si scarica.

## Esportare il capitolo o il libro

1. Apri la freccia accanto al pulsante di esportazione e scegli **Esporta in PGN…**.
2. In **Cosa esportare** scegli **Capitolo aperto** oppure **Tutto il libro**.
3. Scegli le opzioni e premi **Esporta**.

![La finestra Esporta in PGN](/screenshots/esportazione-pgn.png)

La finestra dice quante partite escono. Ogni albero di mosse è una partita; gli alberi senza mosse non escono.

- **Segna i diagrammi**: dove nel libro c'è il diagramma della posizione raggiunta, il PGN riporta `[#]`. ChessBase e MTC Books lo trasformano in un diagramma; Lichess lo mostra come testo, quindi per Lichess puoi togliere la spunta.
- **Includi il testo del libro**: il testo che precede ogni albero diventa il commento iniziale della partita. Così, per esempio, in uno studio Lichess ogni capitolo si apre con la spiegazione del libro.

## Cosa contiene ogni partita

- Mosse, varianti, commenti e simboli (`!`, `?`, `±`…).
- Frecce e caselle evidenziate, che Lichess e ChessBase mostrano sulla scacchiera.
- Un albero [diviso in più blocchi](./alberi-mosse#dividere-e-unire-i-blocchi) torna una partita sola; il testo tra un blocco e l'altro diventa il commento della mossa in cui il blocco è diviso.
- Un albero che non parte dalla posizione iniziale porta la sua posizione di partenza.
- I riferimenti a diagrammi e titoli nei commenti diventano testo, per esempio «4.1» o «2.1 La forchetta».

Le partite importate da un PGN conservano i loro dati: giocatori, evento, data, risultato. Gli alberi scritti nel libro hanno come evento la loro posizione nel libro, per esempio «2.1 La forchetta». In ogni partita il file indica anche titolo del libro, capitolo e paragrafo, e come commentatore l'autore del libro.

## Esportare un solo albero

Passando sul blocco di un albero compaiono due comandi:

- **Copia PGN**: copia la partita negli appunti, senza i segni dei diagrammi. È comodo per incollarla nella scheda di analisi di Lichess o in un altro programma.
- **Esporta l'albero in PGN**: scarica la partita in un file.

Se l'albero è diviso in più blocchi, esce sempre intero.

## Importare in uno studio Lichess

Per gli studi serve un account Lichess.

1. Esporta il capitolo o il libro in PGN. Per Lichess puoi togliere la spunta a **Segna i diagrammi**: Lichess mostrerebbe `[#]` come testo.
2. Su lichess.org apri gli studi e crea un nuovo studio.
3. Nello studio aggiungi un nuovo capitolo con il pulsante **+** sotto l'elenco dei capitoli.
4. Nella finestra del nuovo capitolo scegli la scheda **PGN**.
5. Apri il file `.pgn` con un editor di testo (per esempio Blocco note), copia tutto il testo e incollalo nel riquadro, poi conferma.

Ogni partita diventa un capitolo dello studio, con il nome preso dalla sua posizione nel libro: per esempio «1.2.1 Le mosse e le idee», oppure «5. Soluzioni · Soluzione 4.1» per una soluzione. Le partite importate aggiungono i giocatori, per esempio «6.1.3 La partita dell'Opera · Morphy, Paul – Duca di Brunswick e Conte Isouard».

Uno studio contiene al massimo 64 capitoli: se il libro ha più partite, l'app lo segnala; esporta un capitolo del libro alla volta, anche in studi diversi.

Per analizzare una sola partita non serve uno studio: usa **Copia PGN** sul blocco e incolla il testo nella pagina di importazione delle partite di Lichess (lichess.org/paste).

## ChessBase e MTC Books

- **ChessBase**: apri il file PGN come database. I segni `[#]` diventano diagrammi.
- **MTC Books**: con [Importare un PGN](./import-pgn) gli alberi tornano con i loro diagrammi.
