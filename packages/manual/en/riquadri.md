# Text boxes

A text box highlights a piece of text with a coloured background: a reminder, a rule, a closer look at a topic.

![A «Remember» box in the text](/screenshots/en/riquadro.png)

## Inserting a text box

1. Put the cursor where you want the box.
2. Open the **Text box** menu in the toolbar. If the window is narrow, the menu may be among the **More tools** (⋮).
3. Choose look and colour, then **Insert text box**.

The new box goes after the paragraph with the cursor. The cursor is in the title: write it and press `Enter` to move to the text. The title is optional: if you leave it empty, it takes no space in the PDF.

To put text you have already written in a box, select it and choose **Put the selected text in a box**. A selection that contains headings, diagrams or tables cannot go in a box: the new box goes after it.

A box always takes the full width of the page, or of the column with the [two-column layout](./struttura-libro#two-column-layout). After a diagram in the margin it starts below the diagram, not beside it.

## Look and colour

![The Text box menu with the cursor in a box](/screenshots/en/menu-riquadro.png)

- **Look**: **Frame**, **Side bar**, **Double frame** or **Background only**.
- **Colour**: **Grey**, **Sand**, **Sage**, **Terracotta** or **White**.

With the cursor in a box your choice changes it at once. The next box starts from the last style you chose. **Background only** and **White** together would be invisible: when you choose one, the other changes by itself.

::: tip One style for each purpose
Always use the same look and colour for the same kind of box, for example sage for «Remember» and sand for «Golden rule»: readers recognise them at a glance.
:::

## What a box can contain

- Text, also formatted, and bulleted or numbered lists.
- [Moves trees](./alberi-mosse).
- Diagrams, without number or caption.

Headings, tables and other boxes do not go in a box.

## Diagrams in text boxes

With the cursor in the box, **Insert Diagram** in the console puts the board position there. With a move selected in a tree inside the box, the diagram goes below the tree, which is not split.

Hovering over the diagram shows the same command bar as [diagrams in cells](./tabelle#diagrams-in-cells), plus the three sizes: **Small size**, **Medium size** and **Large size**. A new diagram starts at the medium size.

As in cells, the diagram does not appear in the list of diagrams and cannot be cited with a [reference](./diagrammi#references-in-the-text).

## Leaving the box

- `Enter` in an empty paragraph at the bottom of the box moves the cursor below it.
- **Write above** and **Write below**, in the **Text box** menu, move the cursor to a paragraph before or after the box.

## Changing or removing a box

With the cursor in the box, the **Text box** menu has these commands:

- **Title**: adds the title. If there is already one it removes it, and its text becomes a normal paragraph.
- **Remove the box, keep the text**: the content goes back into the chapter, with the title in bold. Diagrams become normal diagrams, with their number.
- **Delete text box**: deletes the box with all its content. If it contains a moves tree, the app asks for confirmation.

## In the PDF

A short box is never split across two pages: if it does not fit, it moves whole to the next page. One taller than a third of the page can continue on the next page.

Moves trees in boxes are also included when you [export to PGN](./esportazione-pgn).

## Opening the book with earlier versions

A book that contains text boxes opens only with this version of MTC Books or later ones. Earlier versions warn that the application needs updating. Books without text boxes do not change.
