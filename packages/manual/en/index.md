# Introduction

![The MTC Books start screen](/screenshots/en/schermata-iniziale.png)

MTC Books is for writing chess books: text, diagrams and annotated games live in the same document, which you finally export to a PDF ready for reading or printing.

## What you can do

- Organise the book into a **cover**, **chapters** and an automatically generated **contents** page.
- Write the text with headings, lists, colours, links and indents.
- Highlight reminders and rules with **text boxes**.
- **Find and replace** text in the open section or in the whole book.
- Record games and variations as **moves trees** by moving the pieces on the board.
- Insert **diagrams** with a caption, numbering and references in the text.
- Cite **chapters and sections** and link **exercises** to their solutions.
- Import games from **PGN** files or text.
- Analyse positions with a **UCI engine** such as Stockfish (desktop app only).
- Export a chapter or the whole book to **PDF** (desktop app only) and the games to **PGN**, for ChessBase or Lichess.

## Desktop app and web version

There are two versions with the same interface. The desktop app is the complete editor; the web version lets you write from the browser. The bridge between the two is the `.mtcbook` file. In the web version the start screen has the **Download the desktop app** button; for installation see [Installation](./installazione).

Until you create or open a book, the header shows only **Open...**, the settings and the manual.

| Feature | Desktop app | Web version |
|---|---|---|
| Writing and organising the book | Yes | Yes |
| Board, trees, diagrams, PGN import | Yes | Yes |
| Saving | To the file, also automatically | Download of the `.mtcbook` file |
| PDF export | Yes | No |
| PGN export | Yes | Yes |
| Analysis engine | Yes | No |
| Choice of spell check languages | Yes | Uses the browser's |
| Interface language and language packs | Yes | Yes |

## The workspace

With a book open, the window has a header and three columns.

![The workspace with the text, a moves tree, a diagram and the board](/screenshots/en/area-lavoro.png)

- **Header**: version, [save status](./salvataggio#the-save-status) with the file name, and the **New**, **Open...**, settings, manual, read-only, export and save commands.
- **Left column**: the book title and the list of sections.
- **Centre column**: the toolbar and the page you write on.
- **Right column**: the board, the navigation commands and the console.

### More room for the page

The side columns can be reduced to a thin strip:

- **Hide sections**, the double arrow to the right of **Active project**, collapses the list of sections.
- **Hide the board**, the double arrow above the board, collapses the board and the console.

To reopen a column, click its strip: **Show sections** or **Show the board**. With the board collapsed you can still step through the moves of a selected tree with the arrow keys.

The app remembers your choice on this device. With the **Fit width** zoom the page widens to fill the space you freed.

### Narrow window

If you make the window narrower, for example to put it beside another one, the columns collapse by themselves: below 1200 pixels wide the list of sections, below 860 the board as well. You can reopen them from their strip; when you widen the window they go back as you left them. The header adapts too: with a wide window it shows all the labels; as it narrows, **New** and **Open...** become icons, the editing switch loses its label and, in the narrowest windows, the save status remains only as an icon: click it to open the details.

Continue with [Getting started](./primi-passi).
