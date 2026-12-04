# Exporting to PGN

The games and analyses in the book can be exported to a PGN file, to open in ChessBase, import into a Lichess study or load back into MTC Books. It also works in the web version: the file is downloaded.

## Exporting the chapter or the book

1. Open the arrow next to the export button and choose **Export to PGN…**.
2. Under **What to export** choose **Open chapter** or **Whole book**.
3. Choose the options and press **Export**.

![The Export to PGN window](/screenshots/en/esportazione-pgn.png)

The window says how many games will be exported. Each move tree is a game; trees without moves are left out.

- **Mark diagrams**: where the book has a diagram of the position reached, the PGN contains `[#]`. ChessBase and MTC Books turn it into a diagram; Lichess shows it as text, so for Lichess you can clear the check box.
- **Include the book text**: the text before each tree becomes the opening comment of the game. This way, for example, each chapter of a Lichess study opens with the explanation from the book.

## What each game contains

- Moves, variations, comments and symbols (`!`, `?`, `±`…).
- Arrows and highlighted squares, which Lichess and ChessBase show on the board.
- A tree [split into several blocks](./alberi-mosse#splitting-and-merging-blocks) becomes a single game again; the text between two blocks becomes the comment of the move where the block is split.
- A tree that does not start from the initial position carries its starting position.
- References to diagrams and headings in comments become text, for example «4.1» or «2.1 The fork».

Games imported from a PGN keep their data: players, event, date, result. Trees written in the book have their place in the book as the event, for example «2.1 The fork». In every game the file also gives the book title, chapter and section, and the book's author as annotator.

## Exporting a single tree

When you hover over a tree block two commands appear:

- **Copy PGN**: copies the game to the clipboard, without the diagram marks. It is handy for pasting it into the Lichess analysis board or another program.
- **Export the tree to PGN**: downloads the game as a file.

If the tree is split into several blocks, it is always exported whole.

## Importing into a Lichess study

You need a Lichess account for studies.

1. Export the chapter or the book to PGN. For Lichess you can clear **Mark diagrams**: Lichess would show `[#]` as text.
2. On lichess.org open the studies and create a new study.
3. In the study, add a new chapter with the **+** button below the list of chapters.
4. In the new chapter window choose the **PGN** tab.
5. Open the `.pgn` file in a text editor (for example Notepad), copy all the text and paste it into the box, then confirm.

Each game becomes a chapter of the study, named after its place in the book: for example «1.2.1 The moves and the ideas», or «5. Solutions · Solution 4.1» for a solution. Imported games add the players, for example «6.1.3 The Opera Game · Morphy, Paul – Duke of Brunswick and Count Isouard».

A study holds at most 64 chapters: if the book has more games, the app tells you; export one chapter of the book at a time, even into different studies.

To analyse a single game you do not need a study: use **Copy PGN** on the block and paste the text into the Lichess game import page (lichess.org/paste).

## ChessBase and MTC Books

- **ChessBase**: open the PGN file as a database. The `[#]` marks become diagrams.
- **MTC Books**: with [Importing a PGN](./import-pgn) the trees come back with their diagrams.
