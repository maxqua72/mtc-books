# Tabelle

Una tabella mette testo e diagrammi in righe e colonne: per esempio una pagina di esercizi, con una posizione per cella e la consegna sotto.

![Una tabella di esercizi con due diagrammi](/screenshots/tabella.png)

## Inserire una tabella

Porta il cursore dove vuoi la tabella, apri il menu **Tabella** nella barra degli strumenti e scegli righe e colonne dalla griglia: passando con il mouse vedi la misura, per esempio «2 righe e 3 colonne». Se la finestra è stretta, il menu può stare fra gli **Altri strumenti** (⋮).

Le colonne hanno tutte la stessa larghezza e la tabella occupa tutta la larghezza della pagina, o della colonna con il [layout a due colonne](./struttura-libro#layout-a-due-colonne).

Per passare alla cella successiva premi `Tab`, per tornare alla precedente `Maiusc+Tab`. Con `Tab` nell'ultima cella si aggiunge una riga.

## Cosa può contenere una cella

- Testo, anche formattato, ed elenchi puntati o numerati.
- Diagrammi di cella.

Titoli, blocchi di mosse, riquadri e diagrammi normali non vanno nelle celle. Un blocco di mosse inserito o importato con il cursore in una cella finisce dopo la tabella.

## Diagrammi nelle celle

Con il cursore in una cella, **Inserisci Diagramma** nella console mette la posizione della scacchiera nella cella:

- in una cella vuota, o in una riga vuota della cella, il diagramma prende il posto della riga vuota e il cursore va sotto, pronto per scrivere la consegna;
- dopo un testo, il diagramma va sotto il paragrafo del cursore.

Un diagramma di cella è diverso da quelli del testo:

- è largo quanto la cella, quindi più colonne vuol dire diagrammi più piccoli; non supera la dimensione grande dei diagrammi normali;
- non ha numero né didascalia: per la consegna scrivi un normale paragrafo sotto la scacchiera;
- non compare nell'elenco dei diagrammi e non si può citare con un [riferimento](./diagrammi#riferimenti-nel-testo).

Passando sul diagramma compare la barra dei comandi:

- **Mostra chi muove**: mostra o nasconde il segno del tratto. Il colore viene dalla posizione: bianco se muove il Bianco, nero se muove il Nero. Forma (tonda o quadrata) e posizione del segno sono quelle dello [stile dei diagrammi](./diagrammi#stile-dei-diagrammi) del capitolo o del libro.
- **Inverti il diagramma**: mette il Nero in basso.
- **Carica la posizione sulla scacchiera**.
- **Inserisci un paragrafo sopra** o **sotto**.
- **Elimina diagramma**: nella cella resta una riga vuota.

## Righe e colonne

Con il cursore nella tabella, il menu **Tabella** ha questi comandi:

- **Aggiungi riga sopra**, **Aggiungi riga sotto**, **Aggiungi colonna a sinistra**, **Aggiungi colonna a destra**.
- **Elimina riga**, **Elimina colonna**.
- **Riga di intestazione**: la prima riga diventa in grassetto. Cliccalo di nuovo per tornare a una riga normale.
- **Elimina tabella**.

## Sfondo e bordi

Lo stile vale per la cella del cursore oppure, se ne hai selezionate più di una, per tutte le celle selezionate. Il menu **Tabella** mostra fra parentesi a quante celle si applica.

Per selezionare più celle trascina il mouse da una cella all'altra, oppure usa **Seleziona**: **Riga**, **Colonna** o **Tabella** intera, a partire dalla cella del cursore.

- **Sfondo**: un colore chiaro, oppure **Nessuno sfondo**.
- **Bordo**: lo spessore (**Nessuno**, **Sottile**, **Medio**, **Spesso**) e il colore. **Predefinito** rimette il bordo sottile nero delle tabelle nuove.

Le celle senza bordo hanno nell'editor una linea tratteggiata grigia, che serve solo a vederle e non compare nel PDF. Dove due celle si toccano vale il bordo più spesso: per togliere tutti i bordi seleziona l'intera tabella.

## Nel PDF

Una tabella lunga continua nella pagina successiva, ma una riga non si divide mai fra due pagine: i diagrammi restano interi.

## Aprire il libro con versioni precedenti

Un libro che contiene tabelle si apre solo con questa versione di MTC Books o con le successive. Le versioni precedenti avvisano che serve aggiornare l'applicazione. I libri senza tabelle non cambiano.
