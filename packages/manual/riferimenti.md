# Riferimenti ed esercizi

Nel testo puoi citare un diagramma («vedi il diagramma 2.3»), un capitolo o un paragrafo («come visto in 2.1»). Il numero si aggiorna da solo se diagrammi e titoli cambiano ordine. Per gli esercizi puoi collegare la soluzione al diagramma: sotto l'esercizio compare dove trovarla.

## Inserire un riferimento

Metti il cursore nel punto del testo e usa **Inserisci riferimento** nella barra degli strumenti. In alto scegli cosa citare:

- **Diagramma**: l'elenco dei diagrammi numerati del libro, con la didascalia.
- **Capitolo o paragrafo**: tutti i titoli del libro, con il loro numero. Scegli prima il formato: **Numero** («2.1») oppure **Numero e titolo** («2.1 Elementi tattici»).
- **Soluzione di…**: vedi [Esercizi e soluzioni](#esercizi-e-soluzioni).

Il riferimento a un titolo segue sempre il titolo: se lo modifichi, se cambi il suo livello o se sposti il capitolo, il riferimento si aggiorna. Nell'editor è sottolineato a puntini; nel PDF è testo normale.

Con il cursore nel commento di una mossa, il riferimento a un diagramma o a un titolo va nel commento.

I titoli delle sezioni senza numero (per esempio la Prefazione) e i titoli dei capitoli con la numerazione spenta non hanno numero: il riferimento mostra il titolo.

`Ctrl`+clic su un riferimento porta al diagramma o al titolo, aprendo la sua sezione se serve.

## Esercizi e soluzioni

Un esercizio è un diagramma numerato; la soluzione è un testo in un altro punto del libro, di solito un capitolo **Soluzioni**.

1. Metti il cursore all'inizio della soluzione.
2. Scegli **Inserisci riferimento** → **Soluzione di…** e poi l'esercizio. Gli esercizi che hanno già una soluzione hanno un segno di spunta.
3. Nel testo compare «**Soluzione 4.1**»; continua a scrivere la soluzione.

Sotto il diagramma dell'esercizio compare da solo il rimando alla soluzione, per esempio «Soluzione: § 5.2»: il numero è quello del titolo che precede la soluzione, oppure del capitolo se non c'è un titolo. Se la soluzione è in una sezione senza numero, il rimando mostra il titolo della sezione. Gli esercizi senza soluzione non hanno rimando.

`Ctrl`+clic sul rimando porta alla soluzione; `Ctrl`+clic su «Soluzione 4.1» riporta all'esercizio.

![Il menu Inserisci riferimento sulla scheda Soluzione di…](/screenshots/riferimenti.png)

![Il diagramma dell'esercizio con il rimando alla soluzione](/screenshots/esercizio-soluzione.png)

## Nel PDF

Nel PDF riferimenti, «Soluzione 4.1» e rimandi sono collegamenti: un clic porta alla pagina del diagramma, del titolo o della soluzione. Hanno lo stesso aspetto del testo. Nel PDF di un solo capitolo funzionano i collegamenti verso lo stesso capitolo.

## Riferimenti che mostrano «?»

Se il diagramma o il titolo citato non c'è più, il riferimento mostra `?` ed è evidenziato in rosso nell'editor. Succede quando:

- il diagramma è stato eliminato oppure è senza numero (**Numerato** su **No**);
- il titolo è stato eliminato o è diventato testo normale.

Prima di esportare il libro l'app conta i riferimenti con `?` e chiede se continuare. Per correggerli cancella il riferimento e inseriscine uno nuovo. Vedi anche [Problemi frequenti](./problemi).

::: tip Libri salvati con versioni precedenti
Un libro con riferimenti a titoli o con «Soluzione di…» si apre solo con questa versione dell'app o con una più recente. Gli altri libri restano apribili anche con le versioni precedenti.
:::
