# Moves trees

A moves tree contains a game or a line with its variations. In the text it appears as a block of notation.

![A block of notation with comments, a variation and the selected move](/screenshots/en/albero-mosse.png)

## Creating a tree

- **Insert moves block** in the toolbar creates, after the paragraph with the cursor, a tree that starts from the board position.
- **+ New tree from this position** in the console creates it after the active tree or after the cursor position.
- [PGN import](./import-pgn) creates trees from existing games.

Trees go in chapters and in [unnumbered sections](./struttura-libro#unnumbered-sections), not on the cover or in the contents. They can also go in a [text box](./riquadri).

## Recording moves

Click a move in the block to activate the tree, then move on the board. If another move already exists from the current position, the new one becomes a variation.

## Comments

Select a move and start typing: the text goes into its comment, added at the end of what is already there. To correct a comment already written, including one from an imported PGN, click directly in its text and edit it; the change is recorded when you click elsewhere. With the cursor in the comment you can insert [references to diagrams, chapters and sections](./riferimenti). Whatever you paste arrives as plain text.

## Symbols

With a move selected and editing on, the **Symbols** tab offers:

- **Move quality**: `!`, `?`, `!!`, `??`, `!?`, `?!`, `□`.
- **Position assessment**: equal, unclear, and slight, clear or decisive advantage for White or Black.
- **Other symbols**: with the idea, directed against, novelty, zugzwang, development advantage, initiative, attack, counterplay, compensation for the material, space advantage, file, diagonal, centre, kingside, queenside, bishop pair.

In the first two groups each move has at most one symbol: the new one replaces the previous one. The other symbols can be added together. Hovering over the button shows its meaning.

![The Symbols tab of the console](/screenshots/en/simboli.png)

The symbols are the same in the editor, in the PDF and in the [key to symbols](./struttura-libro#generated-sections). An imported PGN may distinguish shades that share one symbol here, for example «crushing advantage» and «decisive advantage»: you see the same symbol, but when you export to PGN the original code is kept.

## Reordering and deleting

The commands in the console act on the line of the selected move.

| Command | Effect |
|---|---|
| **Promote** | Moves the move up one place among the alternatives: the first becomes the main line |
| **Make main line** | Makes the line the main one, at every level of nesting |
| **Demote** | Moves it down one place: if it was the main line, it becomes a variation |
| **Delete from here** | Deletes the selected move and everything that follows it, also in the main line |

Reordering is not available on a tree split into several blocks.

## Splitting and merging blocks

Split a block to insert text or a diagram in the middle of a line.

- **Split block**: cuts after the selected move. In a variation, the continuation and the return to the parent line go into new blocks. A notice with **Undo** appears at the bottom, which for a few seconds puts everything back as it was.
- **Merge blocks**: joins the selected block to the one that continues it, after confirmation. It also rejoins a block split earlier.

::: warning History cleared
Splitting and merging clear the editor's undo and redo history: `Ctrl+Z` does not go back to earlier changes.
:::

## Tree as a variation

A tree can start as a variation, for example to show an alternative line inside the text. With the tree active, tick **Print as variation** in the status bar: the moves lose their bold, comments stay in the line and no brackets appear around the block.

If the tree is split into several blocks, the choice applies to all of them. Splitting and merging blocks work as for other trees, even in the middle of a sub-variation.

## Block commands

Hovering over the block shows:

- **¶↑** and **¶↓**: insert a paragraph above or below.
- **Copy the tree** and **Cut the tree**: then paste with `Ctrl+V` or with **Paste tree** in the toolbar.
- **Copy PGN** and **Export the tree to PGN**: the game on the clipboard or in a file, see [Exporting to PGN](./esportazione-pgn#exporting-a-single-tree).
- **Delete the tree block**, after confirmation.

## Game header

If the tree has PGN data, such as players and event, the status bar shows **Show header in the document**.
