# Riquadri di testo

Un riquadro mette in evidenza un pezzo di testo con un fondo colorato: un promemoria, una regola, un approfondimento.

![Un riquadro «Ricorda» nel testo](/screenshots/riquadro.png)

## Inserire un riquadro

1. Porta il cursore dove vuoi il riquadro.
2. Apri il menu **Riquadro** nella barra degli strumenti. Se la finestra è stretta, il menu può stare fra gli **Altri strumenti** (⋮).
3. Scegli aspetto e colore, poi **Inserisci riquadro**.

Il riquadro nuovo va dopo il paragrafo del cursore. Il cursore è nel titolo: scrivilo e premi `Invio` per passare al testo. Il titolo è facoltativo: se lo lasci vuoto, nel PDF non occupa spazio.

Per mettere in un riquadro un testo già scritto, selezionalo e scegli **Racchiudi il testo selezionato**. Se la selezione contiene titoli, diagrammi o tabelle non si può racchiudere: il riquadro nuovo va dopo.

Un riquadro occupa sempre tutta la larghezza della pagina, o della colonna con il [layout a due colonne](./struttura-libro#layout-a-due-colonne). Dopo un diagramma a margine parte sotto il diagramma, non accanto.

## Aspetto e colore

![Il menu Riquadro con il cursore in un riquadro](/screenshots/menu-riquadro.png)

- **Aspetto**: **Cornice**, **Barra a lato**, **Doppia cornice** o **Solo fondo**.
- **Colore**: **Grigio**, **Sabbia**, **Salvia**, **Terracotta** o **Bianco**.

Con il cursore in un riquadro la scelta lo cambia subito. Il riquadro successivo riparte dall'ultimo stile scelto. **Solo fondo** e **Bianco** insieme non si vedrebbero: scegliendone uno, l'altro cambia da solo.

::: tip Uno stile per ogni uso
Usa sempre lo stesso aspetto e lo stesso colore per lo stesso tipo di riquadro, per esempio salvia per «Ricorda» e sabbia per «Regola d'oro»: il lettore li riconosce a colpo d'occhio.
:::

## Cosa può contenere

- Testo, anche formattato, ed elenchi puntati o numerati.
- [Alberi di mosse](./alberi-mosse).
- Diagrammi, senza numero né didascalia.

Titoli, tabelle e altri riquadri non vanno in un riquadro.

## Diagrammi nei riquadri

Con il cursore nel riquadro, **Inserisci Diagramma** nella console mette la posizione della scacchiera in quel punto. Con una mossa selezionata in un albero del riquadro, il diagramma va sotto l'albero, che non viene diviso.

Passando sul diagramma compare la stessa barra dei [diagrammi nelle celle](./tabelle#diagrammi-nelle-celle), con in più le tre misure: **Dimensione piccola**, **Dimensione media** e **Dimensione grande**. Un diagramma nuovo parte dalla media.

Come nelle celle, il diagramma non compare nell'elenco dei diagrammi e non si può citare con un [riferimento](./diagrammi#riferimenti-nel-testo).

## Uscire dal riquadro

- `Invio` in un paragrafo vuoto in fondo al riquadro porta il cursore sotto.
- **Scrivi sopra** e **Scrivi sotto**, nel menu **Riquadro**, portano il cursore in un paragrafo prima o dopo il riquadro.

## Modificare o togliere un riquadro

Con il cursore nel riquadro, il menu **Riquadro** ha questi comandi:

- **Titolo**: aggiunge il titolo. Se c'è già lo toglie, e il suo testo diventa un paragrafo normale.
- **Togli il riquadro, lascia il testo**: il contenuto torna nel capitolo, con il titolo in grassetto. I diagrammi diventano diagrammi normali, con il loro numero.
- **Elimina riquadro**: elimina il riquadro con tutto il contenuto. Se contiene un albero di mosse, l'app chiede conferma.

## Nel PDF

Un riquadro corto non si divide fra due pagine: se non ci sta, passa intero alla pagina successiva. Uno più alto di un terzo di pagina può continuare nella pagina dopo.

Gli alberi di mosse nei riquadri entrano anche nell'[esportazione in PGN](./esportazione-pgn).

## Aprire il libro con versioni precedenti

Un libro che contiene riquadri si apre solo con questa versione di MTC Books o con le successive. Le versioni precedenti avvisano che serve aggiornare l'applicazione. I libri senza riquadri non cambiano.
