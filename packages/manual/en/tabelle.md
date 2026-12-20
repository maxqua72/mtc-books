# Tables

A table puts text and diagrams in rows and columns: for example a page of exercises, with one position per cell and the task below it.

![A table of exercises with two diagrams](/screenshots/en/tabella.png)

## Inserting a table

Put the cursor where you want the table, open the **Table** menu in the toolbar and choose rows and columns from the grid: hovering shows the size, for example «2 rows by 3 columns». If the window is narrow, the menu may be among the **More tools** (⋮).

All columns have the same width and the table takes the full width of the page, or of the column with the [two-column layout](./struttura-libro#two-column-layout).

To move to the next cell press `Tab`, to go back to the previous one `Shift+Tab`. `Tab` in the last cell adds a row.

## What a cell can contain

- Text, also formatted, and bulleted or numbered lists.
- Cell diagrams.

Headings, moves blocks, text boxes and normal diagrams do not go in cells. A moves block inserted or imported with the cursor in a cell ends up after the table.

## Diagrams in cells

With the cursor in a cell, **Insert Diagram** in the console puts the board position in the cell:

- in an empty cell, or an empty line of the cell, the diagram replaces the empty line and the cursor goes below it, ready for you to write the task;
- after some text, the diagram goes below the paragraph with the cursor.

A cell diagram is different from those in the text:

- it is as wide as the cell, so more columns mean smaller diagrams; it is never larger than the large size of normal diagrams;
- it has no number or caption: for the task, write a normal paragraph below the board;
- it does not appear in the list of diagrams and cannot be cited with a [reference](./diagrammi#references-in-the-text).

Hovering over the diagram shows the command bar:

- **Show side to move**: shows or hides the side-to-move mark. The colour comes from the position: white if White is to move, black if Black is to move. The shape (round or square) and position of the mark are those of the [diagram style](./diagrammi#diagram-style) of the chapter or book.
- **Flip the diagram**: puts Black at the bottom.
- **Load the position on the board**.
- **Insert a paragraph above** or **below**.
- **Delete diagram**: an empty line remains in the cell.

## Rows and columns

With the cursor in the table, the **Table** menu has these commands:

- **Add row above**, **Add row below**, **Add column on the left**, **Add column on the right**.
- **Delete row**, **Delete column**.
- **Header row**: the first row becomes bold. Click it again to go back to a normal row.
- **Delete table**.

## Background and borders

The style applies to the cell with the cursor or, if you have selected more than one, to all the selected cells. The **Table** menu shows in brackets how many cells it applies to.

To select several cells drag the mouse from one cell to another, or use **Select**: the whole **Row**, **Column** or **Table**, starting from the cell with the cursor.

- **Background**: a light colour, or **No background**.
- **Border**: the thickness (**None**, **Thin**, **Medium**, **Thick**) and the colour. **Default** restores the thin black border of new tables.

In the editor, cells without a border have a grey dashed line, which only helps you see them and does not appear in the PDF. Where two cells touch, the thicker border wins: to remove all the borders select the whole table.

## In the PDF

A long table continues on the next page, but a row is never split across two pages: diagrams stay whole.

## Opening the book with earlier versions

A book that contains tables opens only with this version of MTC Books or later ones. Earlier versions warn that the application needs updating. Books without tables do not change.
