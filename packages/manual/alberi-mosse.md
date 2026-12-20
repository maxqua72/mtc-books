# Alberi di mosse

Un albero di mosse contiene una partita o una linea con le sue varianti. Nel testo appare come un blocco di notazione.

![Un blocco di notazione con commenti, una variante e la mossa selezionata](/screenshots/albero-mosse.png)

## Creare un albero

- **Inserisci blocco mosse** nella barra degli strumenti crea dopo il paragrafo del cursore un albero che parte dalla posizione della scacchiera.
- **+ Nuovo albero da questa posizione** nella console lo crea dopo l'albero attivo o dopo il punto del cursore.
- [L'importazione PGN](./import-pgn) crea alberi da partite esistenti.

Gli alberi stanno nei capitoli e nelle [sezioni senza numero](./struttura-libro#sezioni-senza-numero), non in copertina o nell'indice. Possono stare anche in un [riquadro di testo](./riquadri).

## Registrare le mosse

Clicca una mossa nel blocco per attivare l'albero, poi muovi sulla scacchiera. Se dalla posizione corrente esiste già un'altra mossa, quella nuova diventa una variante.

## Commenti

Seleziona una mossa e inizia a scrivere: il testo finisce nel suo commento, aggiunto in fondo a quello che c'è già. Per correggere un commento già scritto, anche uno arrivato da un PGN importato, clicca direttamente nel suo testo e modificalo; la modifica si registra quando clicchi altrove. Con il cursore nel commento puoi inserire [riferimenti a diagrammi, capitoli e paragrafi](./riferimenti). Quanto incolli arriva come testo semplice.

## Simboli

Con una mossa selezionata e le modifiche attive, la scheda **Simboli** offre:

- **Qualità della mossa**: `!`, `?`, `!!`, `??`, `!?`, `?!`, `□`.
- **Valutazione della posizione**: pari, poco chiara, e vantaggio leggero, netto o decisivo per il Bianco o per il Nero.
- **Altri simboli**: con l'idea, contro l'idea, novità teorica, zugzwang, vantaggio di sviluppo, iniziativa, attacco, controgioco, compenso per il materiale, vantaggio di spazio, colonna, diagonale, centro, ala di re, ala di donna, coppia degli alfieri.

Nei primi due gruppi ogni mossa ha al massimo un simbolo: quello nuovo sostituisce il precedente. Gli altri simboli si possono aggiungere insieme. Passando sul pulsante leggi il significato.

![La scheda Simboli della console](/screenshots/simboli.png)

I simboli sono uguali nell'editor, nel PDF e nella [legenda dei simboli](./struttura-libro#sezioni-generate). Un PGN importato può distinguere sfumature che qui hanno un simbolo solo, per esempio «vantaggio schiacciante» e «vantaggio decisivo»: si vede lo stesso simbolo, ma esportando in PGN il codice resta quello originale.

## Riordinare ed eliminare

I comandi nella console agiscono sulla linea della mossa selezionata.

| Comando | Effetto |
|---|---|
| **Promuovi** | Alza la mossa di un posto tra le alternative: la prima diventa linea principale |
| **Rendi principale** | Rende principale la linea, a ogni livello di annidamento |
| **Abbassa** | La fa scendere di un posto: se era la principale, diventa variante |
| **Elimina da qui** | Elimina la mossa selezionata e tutto ciò che la segue, anche nella linea principale |

Il riordino non è disponibile su un albero diviso in più blocchi.

## Dividere e unire i blocchi

Dividi un blocco per inserire testo o un diagramma in mezzo a una linea.

- **Dividi blocco**: taglia dopo la mossa selezionata. In una variante, la continuazione e il ritorno alla linea madre vanno in nuovi blocchi. In basso compare un avviso con **Annulla**, che per qualche secondo rimette tutto com'era.
- **Unisci blocchi**: unisce il blocco selezionato a quello che lo continua, dopo conferma. Riunisce anche un blocco diviso in precedenza.

::: warning Cronologia azzerata
Dividere e unire azzerano la cronologia di annulla e ripristina dell'editor: `Ctrl+Z` non torna alle modifiche fatte prima.
:::

## Albero come variante

Un albero può iniziare come una variante, per esempio per mostrare una linea alternativa dentro il testo. Con l'albero attivo, spunta **Stampa come variante** nella barra di stato: le mosse perdono il grassetto, i commenti restano nella riga e attorno al blocco non compaiono parentesi.

Se l'albero è diviso in più blocchi, la scelta vale per tutti. Dividere e unire i blocchi funziona come per gli altri alberi, anche a metà di una sottovariante.

## Comandi del blocco

Passando sul blocco compaiono:

- **¶↑** e **¶↓**: inseriscono un paragrafo sopra o sotto.
- **Copia l'albero** e **Taglia l'albero**: poi incolla con `Ctrl+V` o con **Incolla albero** nella barra degli strumenti.
- **Copia PGN** ed **Esporta l'albero in PGN**: la partita negli appunti o in un file, vedi [Esportare in PGN](./esportazione-pgn#esportare-un-solo-albero).
- **Elimina il blocco albero**, dopo conferma.

## Intestazione della partita

Se l'albero ha dati PGN, come giocatori ed evento, la barra di stato mostra **Mostra intestazione nel documento**.
