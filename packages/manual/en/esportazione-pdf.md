# Exporting to PDF

::: info Desktop app only
In the web version the button is **Export PDF**, with the **Desktop** label: it explains how to proceed and links to the app download. Save the `.mtcbook` file and open it with the desktop app. The arrow next to the button still offers [Export to PGN…](./esportazione-pgn).
:::

## Choosing what to export

From the arrow next to the export button choose what to export: the export starts straight away. The button remembers the last choice, so to repeat it just click it.

![The export menu](/screenshots/en/menu-esporta.png)

- **Export Chapter (PDF)**: exports the open section.
- **Export Book (PDF)**: exports all the sections in the order of the list.

The app asks where to save the file and, when the export is finished, opens the PDF with the computer's default program.

With the cover open, **Export Chapter** produces only the cover. The contents and the indexes of games and players are exported only with the whole book, because the page numbers are worked out there.

## Before exporting

- Choose the format and spacing in the [book properties](./struttura-libro#book-properties).
- Check the [book language](./struttura-libro#book-language): the texts written by the app, such as «Contents» and «Chapter», are printed in that language.
- If there are references to deleted diagrams or headings, the app says so and asks whether to continue.
- In the PDF, references and the notes pointing to solutions are clickable links: see [References and exercises](./riferimenti#in-the-pdf).

While the book is being exported you can see which section is being processed.

## PDF sizes

The PDF has the size of the chosen **Print format**. In A4, Crown Quarto and B-Format the text is 11 pt and the margins are those of the book, with the space for [binding](./struttura-libro#binding) if you chose it; diagrams have the size intended for the format.

::: warning Books already exported in Crown Quarto or B-Format
Earlier versions of the app shrank the content to fit the sheet. If you export one of these books again, the text is larger and there are more pages: for the same content, about 40% more in Crown Quarto and a little more than twice as many in B-Format. Check the layout and the contents again. A4 PDFs do not change.
:::

The interface theme does not change the PDF: the page is always printed on a white background.

## Page numbers

The whole book is numbered like printed books:

| Pages | Number |
|---|---|
| Cover and back cover | None |
| Contents and [unnumbered sections](./struttura-libro#unnumbered-sections) before the chapters | Roman numerals: i, ii, iii… |
| From the first chapter to the end | Arabic numerals from 1 |

The contents page shows the same numbers printed on the pages. A chapter exported on its own is numbered from 1.

The number is at the bottom centre. With **Double-sided** [binding](./struttura-libro#binding) it is on the outer side: on the right of odd pages, on the left of even pages. In this case the first chapter always starts on a right-hand page: if needed, a blank unnumbered page comes before it.
