# Requisiti: stile dei diagrammi

## 1. Contesto e obiettivo

Oggi tutti i diagrammi del testo hanno lo stesso aspetto:
- un numero bianco su sfondo nero a sinistra della scacchiera, nella forma capitolo.progressivo (es. `2.5`);
- un pallino a sinistra che indica chi ha il tratto;
- le coordinate sul bordo;
- la didascalia sotto.

Nelle **Proprietà del libro** si possono scegliere solo dimensione e allineamento dei nuovi diagrammi.

Non tutti i libri seguono questa convenzione. Nei libri di aperture, per esempio, i diagrammi di solito non sono numerati. Nei capitoli di esercizi il numero spesso diventa un titolo sopra la posizione («Esercizio 12»). E molti libri indicano chi muove con un quadratino dal lato del giocatore di turno.

La funzione da realizzare è uno **stile dei diagrammi**. È un aspetto predefinito, definito per il libro, che un capitolo può modificare e un singolo diagramma può modificare a sua volta.

Riguarda i diagrammi del testo (nodo `chessDiagram`). I diagrammi di cella delle tabelle (nodo `cellDiagram`) restano senza numero né didascalia e prendono dallo stile solo il segno del tratto (RT-7).

## 2. Requisiti funzionali: cascata delle impostazioni

**RF-1. Tre livelli.** Ogni opzione del §3 si risolve in quest'ordine:
1. il valore del **diagramma**, se impostato;
2. altrimenti il valore del **capitolo** (o della sezione senza numero) che contiene il diagramma, se impostato;
3. altrimenti il valore del **libro**, che c'è sempre.

Nell'interfaccia un valore non impostato si presenta come «Come il capitolo» (nel diagramma) o «Come il libro» (nel capitolo).

**RF-2. Aggiornamento immediato.** Cambiare un'opzione del libro o di un capitolo aggiorna subito, nell'editor e nei PDF esportati dopo, tutti i diagrammi che ne ereditano il valore. I diagrammi con un valore proprio non cambiano.

**RF-3. Libri esistenti invariati.** I valori predefiniti del libro (§3, colonna «Predefinito») riproducono l'aspetto attuale. Un libro creato con le versioni precedenti si apre e si stampa identico.

**RF-4. Dimensione e allineamento.** Restano come oggi: il valore del libro viene copiato nel diagramma al momento dell'inserimento e cambiarlo non tocca i diagrammi già presenti. Non entrano nella cascata, perché cambierebbe l'aspetto dei libri già scritti.

## 3. Requisiti funzionali: opzioni

### 3.1 Numerazione

| Opzione | Valori | Predefinito | Quando conta |
|---|---|---|---|
| **Numerato** | Sì / No | Sì | sempre |
| **Posizione del numero** | A sinistra / In alto / A destra | A sinistra | Numerato = Sì |
| **Aspetto del numero** | Bianco su nero / Nero senza sfondo | Bianco su nero | Posizione = A sinistra o A destra |
| **Testo prima del numero** | Diagramma / Esercizio / Posizione / Nessuno (solo il numero) / Altro… (testo libero, massimo 30 caratteri) | Diagramma | Posizione = In alto |
| **Formato del numero** | Per capitolo (`2.5`) / Continuo nel libro (`37`) | Per capitolo | Numerato = Sì; si imposta **solo nel libro** |

**RF-5. Numero a sinistra o a destra.** Il numero sta accanto alla scacchiera, all'altezza dell'ottava traversa (come oggi a sinistra), con il font attuale del badge.
- *Bianco su nero*: l'aspetto attuale.
- *Nero senza sfondo*: testo nero, senza riquadro; il foglio è bianco.

**RF-6. Numero in alto.** Il numero sta sopra la scacchiera, centrato, preceduto dal testo scelto e da uno spazio (es. «Diagramma 2.5», «Esercizio 12»). Con il testo vuoto compare solo il numero. Aspetto proposto: font del testo del libro (Lora), grassetto, corpo del testo. Lo spazio prima del diagramma (**Intorno ai diagrammi**) resta quello impostato: il numero sta dentro il diagramma, non lo allontana dal testo.

**RF-7. Diagrammi senza numero.**
- Non hanno numero né nell'editor né nel PDF.
- Non contano nella numerazione: il diagramma numerato successivo prende il numero che avrebbe avuto senza di loro.
- Non compaiono nell'elenco di **Inserisci un riferimento a un diagramma**.
- Un riferimento già presente a un diagramma diventato senza numero appare come `?`, come un riferimento a un diagramma eliminato, ed è segnalato all'esportazione del libro dall'avviso già esistente.

**RF-8. Numerazione continua.** Con *Continuo nel libro* i diagrammi numerati sono numerati da 1 a N in tutto il libro, senza ripartire a ogni capitolo. Il numero è lo stesso nell'editor, nei riferimenti, nel PDF del libro intero e nel PDF di un singolo capitolo.

**RF-9. Sezioni senza numero.** Le sezioni senza numero (prefazione, introduzione…) mantengono il comportamento attuale per quanto riguarda il conteggio. Le altre opzioni (tratto, coordinate) valgono anche lì.

### 3.2 Tratto

| Opzione | Valori | Predefinito | Quando conta |
|---|---|---|---|
| **Mostra chi muove** | Sì / No | Sì | sempre |
| **Forma** | Tondo / Quadrato | Tondo | Mostra = Sì |
| **Lato** | A sinistra / A destra | A sinistra | Mostra = Sì |
| **Altezza** | In alto / In basso / Dal lato di chi muove | In alto | Mostra = Sì |

**RF-10. Segno del tratto.** Bianco con bordo nero se muove il Bianco, nero pieno se muove il Nero, come oggi; la forma è tonda o quadrata.

**RF-11. Altezza.**
- *In alto*: all'altezza dell'ottava traversa (della prima traversa visibile in alto se il diagramma è invertito).
- *In basso*: all'altezza della traversa più in basso della scacchiera.
- *Dal lato di chi muove*: dalla parte della scacchiera del giocatore che ha il tratto, **secondo l'orientamento del diagramma**. A scacchiera normale (Bianco in basso), muove il Bianco → in basso, muove il Nero → in alto. A scacchiera invertita (**Inverti il diagramma**, Nero in basso) è il contrario.

### 3.3 Scacchiera

| Opzione | Valori | Predefinito |
|---|---|---|
| **Coordinate** | Sì / No | Sì |

**RF-12. Senza coordinate.** La cornice della scacchiera resta, senza i numeri delle traverse e le lettere delle colonne. La misura delle case non cambia; lo spazio della riga delle lettere si recupera, quindi la didascalia (o il testo) segue subito la cornice.

### 3.4 Didascalia

Nessuna opzione: la didascalia è sempre sotto la scacchiera, come oggi.

**RF-12b. Didascalia vuota.** Nel PDF non occupa spazio. Nell'editor resta una striscia sottile sotto la scacchiera, su cui si clicca per scriverla (oltre a **Modifica didascalia**).

## 4. Requisiti funzionali: impaginazione

**RF-13. Nessuna sovrapposizione.** Numero e segno del tratto sullo stesso lato non si sovrappongono mai:
- segno *In alto* → sotto il numero, come oggi;
- segno *In basso* → all'altezza della traversa più bassa;
- *Dal lato di chi muove* quando tocca in alto → come *In alto*.

**RF-14. Spazio ai lati.** Numero e segno del tratto sono fuori dalla scacchiera. Nei diagrammi a margine (a sinistra o a destra con il testo accanto) e nel layout a due colonne lo spazio che occupano va riservato dal lato in cui si trovano, sinistro e/o destro. Non devono uscire dal foglio, entrare nella colonna accanto o finire sotto il testo. Oggi questo calcolo esiste solo per il lato sinistro (`badgeReservePx` in `utils/diagramSizes.ts`) e va esteso.

**RF-15. Fila di diagrammi.** Due diagrammi affiancati (**Affianca al diagramma precedente**) restano allineati, e nella stessa fila, anche con numero e segno del tratto su lati diversi: il lato con il solo segno del tratto riserva solo lo spazio del segno.

**RF-15b. Numero in alto nei diagrammi a margine.** Il titolo (es. «Diagramma 1.8») si allinea al testo accanto e fa parte del diagramma: a un salto di pagina va con la scacchiera nella pagina successiva, senza restare in fondo alla precedente.

## 5. Requisiti funzionali: interfaccia

**RF-16. Libro.** Le **Proprietà del libro** sono divise in schede (**Generale**, **Pagina**, **Diagrammi**), con intestazione e **Salva e Chiudi** fissi e solo il contenuto che scorre. La scheda **Diagrammi** contiene:
- **Dimensione** e **Allineamento** dei nuovi diagrammi (come ora, con la nota «valgono per i diagrammi inseriti da ora in poi»);
- tutte le opzioni del §3, raggruppate in Numerazione, Tratto e Scacchiera;
- un'**anteprima** dal vivo di un diagramma con le opzioni scelte.

**RF-17. Capitolo.** In **Opzioni del capitolo** (e **Opzioni della sezione** per le sezioni senza numero) c'è una sezione «Diagrammi» con le opzioni del §3, escluso **Formato del numero**. Ogni opzione ha in più la voce che segue il libro, predefinita. C'è anche un'anteprima.

**RF-18. Singolo diagramma.** Nella barra che compare passando sul diagramma c'è un nuovo pulsante **Stile del diagramma**. Apre un pannello con le opzioni del §3 (escluso il formato), ognuna con «Come il capitolo», predefinito, e un pulsante **Ripristina** che toglie tutti i valori propri del diagramma.

**RF-18b. Valore ereditato.** Un'opzione che segue il livello sopra mostra, a tendina chiusa, il valore in evidenza seguito da «(come il capitolo)» o «(come il libro)» in grigio; a tendina aperta la voce è «valore (come il capitolo)».

**RF-19. Opzioni dipendenti.** Le opzioni che in quel momento non contano (colonna «Quando conta» del §3) si nascondono. Per esempio, con **Numerato** = No spariscono le altre opzioni della numerazione; con **Posizione** = In alto sparisce **Aspetto** e compare **Testo prima del numero**. Il valore resta salvato e torna valido quando l'opzione ricompare.

**RF-20. Sola lettura.** Con il libro in sola lettura le opzioni si vedono ma non si modificano, come le altre proprietà.

**RF-21. Annulla.** La modifica dello stile di un singolo diagramma è annullabile con `Ctrl+Z`, come le altre modifiche al diagramma.

## 6. Requisiti tecnici

**RT-1. Dati.**
- Libro: `metadata.diagramStyle?`, oggetto parziale con le sole opzioni diverse dal predefinito.
- Capitolo e sezione: `SectionIndexItem.diagramStyle?`, oggetto parziale, salvato in `book.json` e accettato da `sanitizeSectionIndex`.
- Diagramma: attributo `styleOverrides` del nodo `chessDiagram`, salvato come `data-diagram-style` (JSON con le sole opzioni impostate); assente = eredita.

Tutti i valori letti dal file vanno validati: valori sconosciuti diventano «non impostato», e il testo prima del numero va troncato a 30 caratteri e reso sicuro come testo.

**RT-2. Risoluzione.** Una funzione pura (es. `resolveDiagramStyle(book, chapter, diagram)` in `utils/`) calcola lo stile effettivo. È l'unico punto in cui si applica la cascata ed è coperta da test.

**RT-3. Editor e PDF identici.** Il PDF parte dal DOM dell'editor (`captureEditorHtml` in `usePdfExport.ts`): la vista del diagramma (`ChessDiagramNode.vue`) applica lo stile risolto con classi e attributi, e il CSS condiviso (`book-typography.css`) e quello di stampa (`pdf-print.css`) li disegnano.

**RT-4. Numerazione.** Il numero si calcola in un solo punto, l'indice dell'app (`numberDiagrams` in `utils/diagramNumbering.ts`, usato da `stores/book/useReferenceIndex.ts`), che salta i diagrammi senza numero e conosce la numerazione continua. Editor, riferimenti e PDF usano tutti quel numero: nel PDF è testo nel DOM dell'editor, non più un contatore CSS, quindi coincide anche nel PDF del singolo capitolo.

**RT-5. Coordinate.** La scacchiera è testo nel font Chess Merida (`fenToBoardString` in `utils/chessFormatter.ts`). Senza coordinate si usano i glifi del bordo senza lettere e numeri.

**RT-6. Compatibilità del file.** Le opzioni di libro e capitolo sono campi facoltativi: le versioni precedenti dell'app li ignorano. Gli attributi dei singoli diagrammi invece andrebbero persi salvando con una versione precedente. Per questo `formatVersionFor` (`packages/shared/src/book.ts`) scrive la versione 2 anche quando un diagramma ha stili propri. Le versioni precedenti chiedono allora di aggiornare l'app invece di perdere dati.

**RT-7. Diagrammi di cella.** `cellDiagram` prende dallo stile del capitolo o del libro **Mostra chi muove**, **Forma**, **Lato** e **Altezza** del segno del tratto; numerazione e coordinate non lo riguardano. Il colore del segno viene dal FEN: il diagramma non ha un comando per cambiare il tratto, ma l'interruttore **Mostra chi muove** (attributo `turnShow`, salvato come `data-turn` con valore `show` o `hide`; assente = come lo stile).

## 7. Fuori ambito

- Diagrammi di cella delle tabelle, salvo il segno del tratto (RT-7).
- Posizione e stile della didascalia.
- Segno del tratto triangolare.
- Dimensione e allineamento ereditati (restano copiati all'inserimento, RF-4).

## 8. Criteri di accettazione

1. Un libro esistente si apre, si vede e si esporta in PDF identico a prima.
2. Con **Numerato** = No nel libro, nessun diagramma ha numero; l'elenco dei riferimenti è vuoto; i riferimenti esistenti diventano `?` e l'esportazione lo segnala.
3. Un capitolo di esercizi con **Posizione** = In alto e testo «Esercizio» mostra «Esercizio 3.1», «Esercizio 3.2»… mentre gli altri capitoli restano con il numero a sinistra.
4. Un diagramma con **Numerato** = No in mezzo a diagrammi numerati non fa saltare la numerazione: 2.1, (nessuno), 2.2.
5. Con *Continuo nel libro* il primo diagramma del capitolo 2 segue l'ultimo del capitolo 1, anche nel PDF del solo capitolo 2.
6. Tratto *Dal lato di chi muove*, a destra, quadrato: muove il Bianco → quadratino bianco in basso a destra; dopo **Inverti il diagramma** passa in alto.
7. Numero a destra e segno del tratto a destra in un diagramma a margine destro e a due colonne: niente sovrapposizioni e niente fuoriuscite dal foglio o nella colonna accanto.
8. **Ripristina** riporta il diagramma allo stile del capitolo; `Ctrl+Z` annulla una modifica di stile.
9. Editor e PDF mostrano gli stessi numeri e lo stesso aspetto (controllo sul libro di esempio con `pnpm libro-esempio`).

## 9. Test e documentazione

- Test unitari: risoluzione della cascata (RT-2); numerazione con diagrammi senza numero e numerazione continua (RT-4); altezza *Dal lato di chi muove* con scacchiera normale e invertita (RF-11); validazione dei valori letti dal file (RT-1); versione del formato (RT-6).
- Manuale: `diagrammi.md` (pannello **Stile del diagramma**, opzioni), `struttura-libro.md` (sezione «Diagrammi» delle **Proprietà del libro** e delle **Opzioni del capitolo**), con le etichette esatte dell'interfaccia.
- Screenshot: aggiornare `packages/manual/scripts/capture.mjs` (proprietà del libro, pannello del diagramma, esempio con numero in alto) e rigenerarli.
- Libro di esempio: aggiungere un capitolo o una pagina che usi uno stile diverso, così `pnpm libro-esempio` lo verifica.

## 10. Stima

Circa 6–8 giorni di lavoro:

| Parte | Stima |
|---|---|
| Dati, validazione, cascata (RT-1, RT-2) | 1 g |
| Diagrammi senza numero e riferimenti (RF-7, RT-4) | 1,5 g |
| Posizione e aspetto del numero, numerazione continua (RF-5, RF-6, RF-8) | 1 g |
| Segno del tratto e spazio ai lati (RF-10, RF-11, RF-13, RF-14) | 1 g |
| Coordinate (RF-12, RT-5) | 0,5 g |
| Interfaccia: libro, capitolo, diagramma, anteprima (RF-16 – RF-21) | 1,5–2 g |
| Test, manuale, screenshot, libro di esempio | 1 g |

La parte più delicata è la numerazione (RT-4): i numeri dell'editor e del PDF devono coincidere sempre.
