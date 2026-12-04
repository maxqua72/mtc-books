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

## Find and replace

Open the search bar with `Ctrl+F`, or with **Find and replace**, the magnifying glass on the right of the toolbar. `Ctrl+H` also opens the replace row. If you have selected a word, it becomes the search text.

![The Find and replace bar above the page](/screenshots/en/cerca.png)

1. Type the text to find: the occurrences are coloured on the page and the bar says how many there are, for example «2 of 7».
2. Go to the next one with `Enter` or the down arrow, to the previous one with `Shift+Enter` or the up arrow.
3. `Esc` or the **✕** close the bar and remove the colours.

The options next to the search text:

- **Aa** (**Match case**): «Rook» does not find «rook».
- **ab** (**Whole word**): «king» does not find «kingside».
- **Open section** or **Whole book**: where to search. With **Whole book** the list of results appears below the bar, section by section, with a bit of the surrounding text; a click opens the section and takes you to the text found.

The search covers the text, headings, diagram captions, table cells and move comments: in the list the latter are marked «COMMENT», and on the page the comment found has a box around it. Move notation, the cover, the contents and the generated sections are not searched.

### Replacing

Open the replace row with `Ctrl+H`, or with the arrow on the left of the bar, and type the new text in **Replace with**. If you leave it empty, the text found is deleted.

- **Replace** changes the current occurrence and moves to the next one; so does `Enter` in the **Replace with** field.
- **Replace all** changes all the occurrences in the open section. `Ctrl+Z` undoes the replacements in the text in one go; the notice at the bottom with **Undo** also puts back the move comments for a few seconds.
- With **Whole book** the button becomes **Replace in the whole book**: the app asks for confirmation, saying how many occurrences change and in how many sections. For a few seconds the notice at the bottom offers **Undo**, which puts everything back as it was. After this replacement `Ctrl+Z` does not go back to earlier changes.

The new text takes the formatting of the first replaced character. In read-only mode you can search but not replace.

## Links

1. Select the text and click **Link** (`Ctrl+K`).
2. Type the address and choose **Apply**.

Without a selection, the address is inserted as the text. To remove a link use **Remove link**. To open it from the editor use `Ctrl`+click.

## Chess blocks

The same toolbar has the commands for [moves trees](./alberi-mosse) and [references](./riferimenti) to diagrams, chapters and sections.

## Zoom

The **Zoom** selector offers **Fit width** and values from 50% to 150%. It changes only the view, not the book.

## Undo

`Ctrl+Z` and `Ctrl+Y` work for the text. Inside a moves block they are not active: the tree is managed from the board and the console.

## Read only

The switch in the header changes from **Read only** to **Editing on**. In read-only mode the document cannot be changed, but you can read it, step through the moves and analyse with the engine.

Books opened from a file start read-only, so they are not changed by mistake.

## Spell check

It is turned on in the [settings](./impostazioni#spell-check).
