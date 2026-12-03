# Importing a PGN

PGN is the standard format for chess games. To import you need editing mode on and a chapter open.

## Procedure

Open the **Import PGN** tab in the console.

![The Import PGN tab with a game ready to import](/screenshots/en/import-pgn.png)

1. **Paste the PGN or load a file**: paste the text, or use **Load file…** with a `.pgn` or `.txt` file. **Clear** empties the field.
2. **Games in the file**: choose the games. For each one you see moves, variations and comments. Games without moves are ignored.
3. **Where to insert**: choose the destination.
4. Click **Import into the document**. The result appears in a notice at the bottom and the console returns to the **FEN** tab, with the new tree active.

The **Import PGN** tab does not have the other console commands, such as **Insert Diagram**: they appear in the other tabs.

## Destinations

**New moves tree** creates a block for each game, in one of these places. When there is at least one game to import, the place is marked in the document by a dashed box.

- **After the active tree**.
- **After the cursor position**.
- **At the end of the chapter**.

**Add to the active tree** merges the moves with those already there. If that is not possible, the option explains why.

## Diagrams marked in the PGN

Some programs mark in the PGN the positions to show as diagrams: ChessBase with the diagram symbol, Scid with the **D** symbol. If the chosen games contain any, the **Create the diagrams marked in the PGN** checkbox appears, already ticked. With a new tree, the block is split after each marked move and the diagram goes at that point, with the size and alignment chosen for [new diagrams](./struttura-libro#book-properties). If you untick it, the marks are ignored.

Importing many games into one chapter can slow down the editor: in that case the app asks for confirmation.
