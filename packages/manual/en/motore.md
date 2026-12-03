# Analysis engine

::: info Desktop app only
In the web version the **Engine** tab explains that analysis is in the desktop app and links to the download.
:::

MTC Books uses a UCI chess engine already on your computer, for example Stockfish. The engine is not included and the app does not download it: you can find it on the [Stockfish download page](https://stockfishchess.org/download/).

Analyses and evaluations do not go into the `.mtcbook` file or the PDF. The engine is an app setting, not a book setting.

## Setting up an engine

In the **Engine** tab of the console:

- **Choose engine…** selects the program. The app checks that it responds like a UCI engine.
- **Find Stockfish** looks for it in the usual folders; **Add** puts it in the list.

You can set up several engines, but only one is active at a time. In **Configured engines** you choose which to use, rename it, set the **Start-up arguments** or use **Remove**. Removing an engine does not delete the program from your computer.

## Starting the analysis

Use the switch at the top of the panel. The status can be **Off**, **Starting…**, **Ready**, **Analysing**, **Error** or **Stopped unexpectedly**.

The analysis follows the board position and also works in read-only mode. Each line shows the evaluation and moves on a single row, with figurines as in the book: if the moves do not fit they end with «…». Click the moves to see the whole line; another click collapses it to one row again. The evaluation is from White's point of view: a positive number means White is better.

![The Engine panel with Stockfish analysing](/screenshots/en/motore.png)

## Using the lines

- **+** adds the line to the tree as a variation. You need a move selected in a tree, with editing on.
- **Add** sets how many moves to insert: 4, 8 or 12 half-moves, or the whole line.
- **Save arrow in the position** keeps the arrow of the best move.

## Engine settings

The settings are in the **Engine settings** panel, closed when you open the tab: click it to open it. If threads or hash memory are too high for the computer, **to check** appears next to the title.

The options depend on the engine. The main ones, if available, are **Number of lines**, **Threads (processors)**, **Hash memory (MB)**, **Skill level (0–20)**, **Limit playing strength**, **Elo (with limited strength)** and **Syzygy tablebase folder**. The others are under **Advanced**.

**Recommended values** proposes threads and hash suited to the computer. **Restore defaults** goes back to the engine's values.

In the **Analysis** part you find:

- **Mode**: **Keep going until the position changes**, **Up to a depth**, **For a fixed time**.
- **Arrow for the best move on the board**.
- **Start the engine when the app opens**.

## If the engine stops

In case of an error or an unexpected exit the panel shows the message. Restarting is manual: use the switch again.
