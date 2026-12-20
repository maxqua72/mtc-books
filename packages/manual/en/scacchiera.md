# Board and console

The right column contains the board, the navigation commands and the console.

![The right column with board, status bar and console](/screenshots/en/console-fen.png)

## Free position and linked tree

The status bar above the console tells you where the moves go.

- **Free position**: the moves are temporary and do not go into the document.
- **Tree: name**: the moves are recorded in that tree. Below the name you see the selected move, with the piece figurine.

**Unlink** detaches the board from the tree: the position stays, but moves are no longer recorded. A click in the text, outside trees and diagrams, also returns to the free position.

The colour of the board also tells the two cases apart. You choose colours and pieces in the [settings](./impostazioni#board-colours-and-pieces).

## Navigating

| Command | Key |
|---|---|
| Start | `Home` |
| Previous variation | `↑` |
| Previous move | `←` |
| Next move | `→` |
| Next variation | `↓` |
| End of the line | `End` |

The keys work with an active tree or with the mouse over the board and console, but not while you are typing in a text field. The middle button flips the board.

## Promotion

Choose the piece with the mouse, or press `Q`, `R`, `B` or `N`. `Esc` cancels the move.

## Arrows, circles and Xs

Draw them on the board with the right mouse button: in the book they are black. With `Shift` or `Ctrl` held down they are grey. **Clear arrows** removes them from the position.

| Gesture | Result |
|---|---|
| Right-drag from one square to another | Arrow |
| Right-click on a square | Circle |
| Second right-click on the same square, with the same colour | The circle becomes an X of the same colour |
| Third right-click on the same square | The square is empty again |

A click with the other colour changes the colour of the circle. For an X of another colour, repeat the cycle with that colour.

Arrows, circles and Xs stay with the tree move and pass to the diagrams you insert, in the editor and in the PDF. The markers of an imported PGN (`[%csl …]`) arrive as circles: the PGN format has no X.

## Console tabs

- **FEN**: shows, copies and accepts a position.
- **Import PGN**: see [Importing a PGN](./import-pgn).
- **Engine**: desktop app only, see [Analysis engine](./motore).
- **Symbols**: appears when you can annotate the move, see [Symbols](./alberi-mosse#symbols).

Below the tabs are the **Insert Diagram** and **Delete from here** commands, the variation reordering and **+ New tree from this position**. They do not appear in the **Import PGN** tab: there the only insertion is **Import into the document**.

### FEN

**Copy FEN** copies the position. Pasting a FEN into the field sets the free position or, in an empty tree, its starting position. A tree whose position is already fixed does not change: to start from another position create a new tree.

## Board editor

From the **FEN** tab choose **Board editor** to set up a position.

![The board editor](/screenshots/en/editor-scacchiera.png)

- Drag a piece onto the board, or choose it and click the squares.
- **Move** moves the pieces; dragging one off the board removes it.
- **Remove** removes the piece from the square you click.
- **Starting position** and **Clear** prepare the board.
- **Side to move**, **Move number** and the castling checkboxes complete the position.

**Apply** is available only if the position is valid. **Cancel** or `Esc` close without changing anything.
