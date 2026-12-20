# Diagrammi

Un diagramma è una posizione stampata nel testo, con numero e didascalia. Il numero si può togliere o spostare: vedi [Stile dei diagrammi](#stile-dei-diagrammi).

## Inserire un diagramma

Porta la scacchiera sulla posizione e clicca **Inserisci Diagramma** nella console. Passando con il mouse sul pulsante, un riquadro tratteggiato nel testo mostra dove finirà il diagramma. Il punto di inserimento dipende dalla situazione:

| Situazione | Dove finisce |
|---|---|
| Posizione libera | Dopo il paragrafo del cursore |
| Posizione libera, con il cursore in una cella di tabella | Nella cella, come [diagramma di cella](./tabelle#diagrammi-nelle-celle), senza numero né didascalia |
| Cursore in un riquadro di testo, o mossa di un albero che sta in un riquadro | [Nel riquadro](./riquadri#diagrammi-nei-riquadri), senza numero né didascalia |
| Posizione iniziale di un albero con mosse | Prima del blocco |
| Mossa con altro da stampare dopo | Il blocco viene diviso in quel punto |
| Albero vuoto, o nulla da stampare dopo la mossa | Dopo il blocco |

Quando il blocco viene diviso, in basso compare un avviso con **Annulla**: per qualche secondo toglie il diagramma e riunisce il blocco.

Dopo un diagramma il cursore va nella riga vuota sotto. Inserendo subito un altro diagramma, questo prende il posto della riga vuota: i due diagrammi restano di seguito, pronti per formare una fila.

## Comandi del diagramma

Passando sul diagramma compare una barra a destra.

![Un diagramma con la barra dei comandi](/screenshots/diagramma.png)

- **Dimensione**: piccola, media o grande.
- **Allineamento**: al centro, oppure a sinistra o a destra con il testo che scorre accanto. Due diagrammi di seguito, uno a sinistra e uno a destra, formano una fila: il testo che li segue va sotto entrambi. Per scrivere tra due file usa **Inserisci un paragrafo sotto** sul secondo diagramma della prima fila.
- **Affianca al diagramma precedente**: compare quando subito prima c'è un altro diagramma. In un clic forma la fila: il precedente a sinistra, questo a destra, con la stessa dimensione, e toglie l'eventuale riga vuota in mezzo.
- **Modifica didascalia**: porta il cursore alla fine della didascalia; se la didascalia è già attiva, la conferma come `Invio`.
- **Inverti il diagramma**: mette il Nero in basso.
- **Stile del diagramma**: numero, tratto e coordinate di questo diagramma: vedi [Stile dei diagrammi](#stile-dei-diagrammi).
- **Carica la posizione sulla scacchiera**.
- **Inserisci un paragrafo sopra** o **sotto**.
- **Elimina diagramma**.

Le misure reali dipendono dal formato di pagina del libro. Con il [layout a due colonne](./struttura-libro#layout-a-due-colonne) i diagrammi si adattano alla larghezza della colonna e sono sempre centrati, quindi i comandi di allineamento non compaiono. L'allineamento scelto torna valido se riporti il libro a colonna unica.

## Stile dei diagrammi

Numero, segno del tratto e coordinate si scelgono una volta per tutto il libro e valgono per ogni diagramma, anche per quelli già inseriti. Si impostano su tre livelli; vince il più specifico:

1. **Proprietà del libro** → scheda **Diagrammi** → **Stile dei diagrammi**: lo stile di tutto il libro.
2. **Opzioni del capitolo** → **Diagrammi**: lo stile di un capitolo. Un'opzione che segue il libro mostra il suo valore seguito da «(come il libro)» in grigio.
3. **Stile del diagramma**, nella barra che compare passando sul diagramma: lo stile di quel solo diagramma. Un'opzione che segue il capitolo mostra il valore seguito da «(come il capitolo)»; per tornare a seguirlo scegli la voce con «(come il capitolo)», oppure **Ripristina** per tutte le opzioni.

![La finestra Stile del diagramma con il numero in alto](/screenshots/stile-diagramma.png)

Ogni finestra mostra un'anteprima. Un libro nuovo ha l'aspetto predefinito: numero bianco su nero a sinistra, pallino del tratto a sinistra, coordinate.

### Numerazione

- **Numerato**: con **No** il diagramma non ha numero, non conta nella numerazione e non si può citare con un riferimento. Un riferimento già presente diventa `?` e l'esportazione del libro lo segnala.
- **Posizione del numero**: **A sinistra** o **A destra** della scacchiera, oppure **In alto**, sopra la scacchiera.
- **Aspetto del numero**, a sinistra o a destra: **Bianco su nero** oppure **Nero senza sfondo**.
- **Testo prima del numero**, in alto: **Diagramma** («Diagramma 2.5»), **Esercizio**, **Posizione**, **Nessuno (solo il numero)** oppure **Altro…**, che permette di scrivere un testo proprio, fino a 30 caratteri (per esempio «Problema»).
- **Formato del numero**, solo nelle proprietà del libro: **Per capitolo** (2.5, il quinto diagramma del capitolo 2) oppure **Continuo nel libro** (37, il trentasettesimo diagramma del libro).

I numeri sono gli stessi nell'editor, nei riferimenti e nel PDF, anche esportando un solo capitolo. Nelle sezioni senza numero i diagrammi non hanno numero.

### Tratto

- **Mostra chi muove**: il segno è bianco se muove il Bianco, nero se muove il Nero.
- **Forma**: **Tondo** o **Quadrato**.
- **Lato**: **A sinistra** o **A destra** della scacchiera.
- **Altezza**: **In alto**, **In basso** oppure **Dal lato di chi muove**. Con quest'ultima il segno sta dalla parte del giocatore che ha il tratto: in basso se muove il Bianco, in alto se muove il Nero. Se il diagramma è invertito (Nero in basso) si scambiano.

Se numero e segno stanno sullo stesso lato, il segno va sotto il numero.

### Scacchiera

- **Coordinate**: con **No** la cornice resta, senza lettere e numeri; la misura della scacchiera non cambia e la didascalia si avvicina, occupando lo spazio delle lettere.

I [diagrammi nelle celle delle tabelle](./tabelle#diagrammi-nelle-celle) non hanno numero né coordinate da scegliere: dallo stile prendono solo il segno del tratto (se mostrarlo, forma e posizione). Ogni diagramma di cella può mostrarlo o nasconderlo con **Mostra chi muove**.

Un libro in cui almeno un diagramma ha uno stile proprio si apre solo con questa versione di MTC Books o con le successive, come i libri con tabelle.

## Didascalia

Clicca la didascalia per scriverla: mentre il cursore è dentro, ha bordo e sfondo. `Invio` conferma e porta il cursore nel testo dopo il diagramma; `Maiusc+Invio` va a capo. Cliccando altrove la didascalia torna normale. Una didascalia vuota occupa solo una striscia sottile sotto la scacchiera: cliccala per scriverla (il passaggio del mouse mostra un bordo leggero), oppure usa **Modifica didascalia**. Nel PDF una didascalia vuota non occupa spazio.

## Riferimenti nel testo

Con **Inserisci riferimento** → **Diagramma** nella barra degli strumenti citi un diagramma del libro. Il riferimento segue la numerazione anche se i diagrammi cambiano ordine; `Ctrl`+clic porta al diagramma. Se il diagramma viene eliminato, il riferimento appare come `?`, e l'esportazione del libro lo segnala.

Allo stesso modo puoi citare capitoli e paragrafi e collegare gli esercizi alle loro soluzioni: vedi [Riferimenti ed esercizi](./riferimenti).
