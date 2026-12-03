# Writing the text

You write the text on the page in the centre. The commands are in the toolbar; if the window is narrow, those that do not fit open with the **More tools** button.

A click in the page margin, or in the grey space beside it, puts the cursor in the line at the same height: at the start of the line if you click on the left, at the end if you click on the right. Beside a moves tree it activates the tree. Below the last paragraph the cursor goes to the end of the text.

## Character

- **Bold** (`Ctrl+B`), **Italic** (`Ctrl+I`), **Underline** (`Ctrl+U`) and **Highlight**.
- **Text colour**: the **✕** next to it restores the default colour.

## Paragraph

- **Paragraph styles**: **Normal text**, **Heading 1**, **Heading 2**, **Heading 3**.
- **Lists**: **Bulleted list** and **Numbered list**.
- **Paragraph alignment**.
- **Increase indent** (`Ctrl+]`) and **Decrease indent** (`Ctrl+[`).

## Moves in the text

As you type, moves in English notation are recognised by themselves: the piece letter becomes a figurine. Typing `Nf3`, `Qxe5` or `Rad1` you see the knight, queen or rook symbol. This also works for promotions, such as `e8=Q`.

![Moves written in the text shown with figurines](/screenshots/en/mosse-nel-testo.png)

The letters used are `K`, `Q`, `R`, `B` and `N`. A move inside a longer word is not converted.

## Dictating moves

You can write the text by voice with the system's dictation: `Win+H` on Windows, **Dictation** on macOS, the keyboard microphone on tablets. Dictation writes moves as words; the **Convert moves** command then turns them into notation, with figurines.

The words depend on the [book language](./struttura-libro#book-language). This page describes the English words; in a book in Italian you dictate in Italian, as explained in the Italian manual. Books in languages added with a pack use the English words.

### How to dictate

Dictate each square as file plus rank, using the NATO alphabet for the file:

| File | a | b | c | d | e | f | g | h |
|---|---|---|---|---|---|---|---|---|
| Word | Alpha | Bravo | Charlie | Delta | Echo | Foxtrot | Golf | Hotel |

- Rank: a number from one to eight, for example «echo four» for `e4`.
- Pieces: king, queen, rook, bishop, knight, followed by the square: «knight foxtrot three» for `Nf3`. You can also say «to»: «knight to foxtrot three». For pawns the square is enough; «pawn» in front is optional.
- Captures: «takes», «captures» or «x»: «queen takes echo five» for `Qxe5`, «echo takes delta five» for `exd5`.
- Two identical pieces that can reach the same square: add the starting file or rank, as in «knight bravo delta seven» for `Nbd7`.
- Promotion: «echo eight promotes to queen» for `e8=Q`.
- Check and mate at the end of the move: «bishop bravo five check» for `Bb5+`, «queen hotel seven checkmate» for `Qh7#`.
- Castling: «castles kingside» and «castles queenside»; «short castles» and «long castles» work too.
- Move number: say it before the move, «two knight foxtrot three» for `2. Nf3`.

After the name of a piece, the file letter on its own is also fine, if dictation writes it that way: «knight f three». Dictation often writes «night» for «knight»: it is recognised too.

For example, the dictated sentence

> After one echo four echo five two knight foxtrot three Black plays knight charlie six then bishop bravo five and finally castles kingside

becomes

> After 1. e4 e5 2. Nf3 Black plays Nc6 then Bb5 and finally O-O

### Converting the moves

1. Select the text to convert, or put the cursor in the paragraph.
2. Click **Convert moves**, the microphone button among the chess commands in the toolbar (tooltip «Convert dictated moves to notation (selection or paragraph)»).
3. In the **Convert moves** window check the proposed replacements: for each one you see the original text highlighted and the result with figurines. Untick those you want to leave as they are.
4. Choose **Apply**, or **Cancel** to close without changing anything.

![The Convert moves window with the proposed replacements](/screenshots/en/converti-mosse.png)

If there are no dictated moves, the notice «No dictated moves found» appears. Diagrams and moves blocks are not touched. All the replacements are undone together with a single `Ctrl+Z`.

## Links

1. Select the text and click **Link** (`Ctrl+K`).
2. Type the address and choose **Apply**.

Without a selection, the address is inserted as the text. To remove a link use **Remove link**. To open it from the editor use `Ctrl`+click.

## Chess blocks

The same toolbar has the commands for [moves trees](./alberi-mosse) and references to [diagrams](./diagrammi#references-in-the-text).

## Zoom

The **Zoom** selector offers **Fit width** and values from 50% to 150%. It changes only the view, not the book.

## Undo

`Ctrl+Z` and `Ctrl+Y` work for the text. Inside a moves block they are not active: the tree is managed from the board and the console.

## Read only

The switch in the header changes from **Read only** to **Editing on**. In read-only mode the document cannot be changed, but you can read it, step through the moves and analyse with the engine.

Books opened from a file start read-only, so they are not changed by mistake.

## Spell check

It is turned on in the [settings](./impostazioni#spell-check).
