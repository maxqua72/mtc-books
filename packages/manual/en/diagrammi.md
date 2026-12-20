# Diagrams

A diagram is a position printed in the text, with a number and a caption. The number can be removed or moved: see [Diagram style](#diagram-style).

## Inserting a diagram

Set the board to the position and click **Insert Diagram** in the console. When you hover over the button, a dashed box in the text shows where the diagram will go. The insertion point depends on the situation:

| Situation | Where it goes |
|---|---|
| Free position | After the paragraph with the cursor |
| Free position, with the cursor in a table cell | In the cell, as a [cell diagram](./tabelle#diagrams-in-cells), without number or caption |
| Cursor in a text box, or move of a tree inside a box | [In the box](./riquadri#diagrams-in-text-boxes), without number or caption |
| Starting position of a tree with moves | Before the block |
| Move with more to print after it | The block is split at that point |
| Empty tree, or nothing to print after the move | After the block |

When the block is split, a notice with **Undo** appears at the bottom: for a few seconds it removes the diagram and rejoins the block.

After a diagram the cursor goes to the empty line below. If you insert another diagram straight away, it takes the place of the empty line: the two diagrams stay next to each other, ready to form a row.

## Diagram commands

Hovering over the diagram shows a bar on the right.

![A diagram with the command bar](/screenshots/en/diagramma.png)

- **Size**: small, medium or large.
- **Alignment**: centred, or left or right with the text flowing beside it. Two consecutive diagrams, one on the left and one on the right, form a row: the text that follows goes below both. To write between two rows use **Insert a paragraph below** on the second diagram of the first row.
- **Place beside the previous diagram**: appears when there is another diagram just before. In one click it forms the row: the previous one on the left, this one on the right, at the same size, and it removes any empty line in between.
- **Edit caption**: puts the cursor at the end of the caption; if the caption is already active, it confirms it like `Enter`.
- **Flip the diagram**: puts Black at the bottom.
- **Diagram style**: number, side to move and coordinates of this diagram: see [Diagram style](#diagram-style).
- **Load the position on the board**.
- **Insert a paragraph above** or **below**.
- **Delete diagram**.

The actual sizes depend on the book's page format. With the [two-column layout](./struttura-libro#two-column-layout) diagrams fit the column width and are always centred, so the alignment commands do not appear. The chosen alignment applies again if you return the book to a single column.

## Diagram style

The number, side-to-move mark and coordinates are chosen once for the whole book and apply to every diagram, including those already inserted. They are set on three levels; the most specific one wins:

1. **Book Properties** → **Diagrams** tab → **Diagram style**: the style of the whole book.
2. **Chapter options** → **Diagrams**: the style of one chapter. An option that follows the book shows its value followed by «(same as book)» in grey.
3. **Diagram style**, in the bar that appears when you hover over the diagram: the style of that diagram only. An option that follows the chapter shows its value followed by «(same as chapter)»; to follow it again choose the entry with «(same as chapter)», or **Reset** for all the options.

![The Diagram style window with the number at the top](/screenshots/en/stile-diagramma.png)

Each window shows a preview. A new book has the default look: white-on-black number on the left, side-to-move dot on the left, coordinates.

### Numbering

- **Numbered**: with **No** the diagram has no number, does not count in the numbering and cannot be cited with a reference. An existing reference becomes `?` and the book export points it out.
- **Number position**: **Left** or **Right** of the board, or **Top**, above the board.
- **Number appearance**, on the left or right: **White on black** or **Black, no background**.
- **Text before the number**, at the top: **Diagram** («Diagram 2.5»), **Exercise**, **Position**, **None (number only)** or **Other…**, which lets you type your own text, up to 30 characters (for example «Problem»). The ready-made texts are written in the [book language](./struttura-libro#book-language).
- **Number format**, only in the book properties: **By chapter** (2.5, the fifth diagram of chapter 2) or **Continuous in the book** (37, the thirty-seventh diagram of the book).

The numbers are the same in the editor, in the references and in the PDF, even when you export a single chapter. In unnumbered sections diagrams have no number.

### Side to move

- **Show side to move**: the mark is white if White is to move, black if Black is to move.
- **Shape**: **Round** or **Square**.
- **Side**: **Left** or **Right** of the board.
- **Height**: **Top**, **Bottom** or **On the side to move**. With the last one the mark is on the side of the player to move: at the bottom if White is to move, at the top if Black is to move. If the diagram is flipped (Black at the bottom) they swap.

If the number and the mark are on the same side, the mark goes below the number.

### Board

- **Coordinates**: with **No** the frame stays, without letters and numbers; the board size does not change and the caption moves up, taking the space of the letters.

[Diagrams in table cells](./tabelle#diagrams-in-cells) have no number or coordinates to choose: from the style they take only the side-to-move mark (whether to show it, shape and position). Each cell diagram can show or hide it with **Show side to move**.

A book in which at least one diagram has its own style opens only with this version of MTC Books or later ones, like books with tables.

## Caption

Click the caption to write it: while the cursor is inside, it has a border and background. `Enter` confirms and moves the cursor to the text after the diagram; `Shift+Enter` starts a new line. Clicking elsewhere returns the caption to normal. An empty caption takes only a thin strip below the board: click it to write (hovering shows a light border), or use **Edit caption**. In the PDF an empty caption takes no space.

## References in the text

With **Insert reference** → **Diagram** in the toolbar you cite a diagram in the book. The reference follows the numbering even if the diagrams change order; `Ctrl`+click takes you to the diagram. If the diagram is deleted, the reference appears as `?`, and the book export points it out.

In the same way you can cite chapters and sections and link exercises to their solutions: see [References and exercises](./riferimenti).
