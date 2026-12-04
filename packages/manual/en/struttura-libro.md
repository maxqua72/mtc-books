# Book structure and properties

A book is a list of sections, shown in the left column: **cover**, **contents**, **chapters**, **unnumbered sections** (written by you or [generated](#generated-sections) by the app) and [**back cover**](./copertina#back-cover).

![The left column with cover, chapters and contents](/screenshots/en/sezioni.png)

## Managing sections

| Action | How |
|---|---|
| Open a section | Click the entry |
| Add a chapter | **New Chapter** |
| Add a cover or contents page | **Cover** or **Contents** |
| Add an unnumbered section | **More** → **Section before the chapters** or **Section after the chapters** |
| Add a generated section | **More** → for example **Key to symbols**: see [Generated sections](#generated-sections) |
| Add the back cover | **More** → **Back cover** |
| Reorder chapters and unnumbered sections | Drag the entry |
| Rename | Hover over the entry and click the pencil |
| Delete | Hover over the entry and click the bin |

A book can have only one cover, one contents page and one back cover. The order follows that of chess books: cover, contents, opening unnumbered sections, chapters, closing unnumbered sections, back cover. The cover, contents and back cover cannot be moved. A chapter dropped on the cover or on the contents becomes the first chapter.

A book saved with an earlier version of the app, which put the contents at the end, opens with the contents after the cover.

## Unnumbered sections

Preface, introduction, acknowledgements, conclusions, bibliography: these are sections that come before or after the chapters and have no number. You write them like a chapter, with text, moves trees and diagrams, and you choose the name: usually it is the first **Heading 1**.

| Element | In an unnumbered section |
|---|---|
| Headings | Without numbers. Only the **Heading 1** appears in the contents, without a number |
| Diagrams | Without numbers; the side-to-move mark remains |
| Chapters | The chapter numbering does not change |

By dragging an unnumbered section you can:

- change its order among the other sections of the same group;
- move it from the beginning to the end of the book, or vice versa: drop it on a section of the other group, or on the last chapter (moving down) or the first (moving up);
- put it before all the opening sections by dropping it on the contents.

An unnumbered section never goes between two chapters.

## Generated sections

From the **More** menu you can add sections that the app writes by itself, from the games and moves in the book. They are unnumbered sections: they move like the others and appear in the contents; in the editor you can read them but not edit them. They update by themselves when you change the book. You can rename them with the pencil: the name becomes the section title.

| **More** entry | Content | Where it is created |
|---|---|---|
| **Key to symbols** | The symbols used in the book's moves, with their meaning: check and mate, move quality, position assessment, other symbols | Before the chapters |
| **Index of games** | The games in alphabetical order of White, with event, year and pages | After the chapters |
| **Index of players** | The players in alphabetical order, with the pages of their games, as White and as Black | After the chapters |

Each generated section can appear only once in the book.

In the indexes of games and players, a game is a moves tree imported from PGN with at least one player in its header (`White` and `Black` tags): opening lines and examples without players do not appear. If the same game appears several times with the same header, the entry lists all the pages. Page numbers are worked out when the whole book is exported: in the editor you see «…» in their place.

These sections are written in the [book language](#book-language).

::: warning Deleting a section
After you confirm, the section's text is lost.
:::

## Chapter options

The **Chapter options** button appears when you hover over the entry; for unnumbered sections it is called **Section options**. It contains:

- **Name same as the first heading**: the name in the list follows the section's first **Heading 1**.
- **Chapter name** (or **Section name**): editable when the link is turned off.
- **Diagrams**: the diagram style of this chapter, for example the number at the top with the text «Exercise» in a chapter of exercises. Each option starts from the book's value, shown with «(same as book)» in grey; see [Diagram style](./diagrammi#diagram-style). Unnumbered sections lack the numbering options, because their diagrams have no number.

If you rename a linked section from the list, the app asks for confirmation and turns the link off.

## Contents

The contents page is generated from the chapter headings (**Heading 1**, **Heading 2**, **Heading 3**) and from the **Heading 1** of the unnumbered sections, without you having to write it. Page numbers are worked out when the whole book is exported.

![The contents generated from the headings](/screenshots/en/indice.png)

## Book properties

Click the **Book Properties** icon next to the title, in the left column.

![The Book Properties window](/screenshots/en/proprieta-libro.png)

The properties are divided into three tabs.

| Tab | Property | Effect |
|---|---|---|
| **General** | Book title, Author | The book's details |
| | Book language | Language of the texts the app writes in the book: see [Book language](#book-language) |
| | Show automatic numbering | Adds the 1., 1.1 prefixes to headings in the editor and in the contents |
| **Page** | Print format | A4 (210 x 297 mm), Crown Quarto (189 x 246 mm), B-Format (129 x 198 mm) |
| | Binding | Leaves 10 mm more on the side to be bound: see [Binding](#binding) |
| | Spacing | Distance in mm between paragraphs, around diagrams and around variations, from 0 to 30 |
| | Two-column layout | Sets the chapter text in two columns side by side: see [Two-column layout](#two-column-layout) |
| **Diagrams** | New diagrams | Size and alignment of the diagrams inserted from now on; those already in the book do not change |
| | Diagram style | Numbering, side to move and coordinates of all the diagrams in the book: see [Diagram style](./diagrammi#diagram-style) |

![The Diagrams tab of the book properties](/screenshots/en/proprieta-diagrammi.png)

Spacing applies to the whole book, in the editor and in the PDF. In read-only mode the properties cannot be changed.

## Book language

In the **General** tab of the **Book Properties** window, **Book language** chooses the language of the texts the app writes for you:

- «Chapter», «Contents» and the titles of the generated sections;
- the ready-made texts before the diagram number, such as «Diagram» or «Exercise»;
- the key to symbols and the indexes of games and players;
- the words recognised by **Convert moves**: see [Dictating moves](./scrittura#dictating-moves).

The text you write does not change, nor does a text before the number that you typed yourself. A new book takes the interface language; books created before this option existed are in Italian.

The book language is independent of the [interface language](./impostazioni#interface-language): you can use the app in Italian and write a book in English. The choice is saved in the book's file, so the PDF comes out the same on any computer that has that language.

Besides Italian and English, the list shows the languages downloaded from **Settings → Language → Download languages…**: to write a book in German, for example, download German first. If you open a book in a language that is not downloaded on this computer, the list shows it as «not downloaded» and a notice explains that the app's texts come out in English until you download it.

## Binding

If you bind the printed book, with a spiral, rings or staples, choose **Binding** in the **Book Properties** window. The extra space keeps the holes or the fold away from the text.

| Option | Effect |
|---|---|
| **None** | Normal margins on every page |
| **Left (single-sided)** | 10 mm more on the left margin of every page. For printing on one side only |
| **Double-sided** | 10 mm more on the inner margin: on the left of odd pages, on the right of even pages. For printing on both sides. The page number goes on the outer side: see [Page numbers](./esportazione-pdf#page-numbers) |

The text becomes 10 mm narrower, so the book may have a few more pages. With the [two-column layout](#two-column-layout) each column becomes 5 mm narrower and the diagrams adapt.

In the editor a light dashed band on the left edge of the page shows the binding space; hover over it to see its size. The band does not appear in the PDF, where only the white space remains. The editor is not divided into pages: with **Double-sided** the band is always on the left, and the alternation between odd and even pages shows in the PDF.

The cover stays full-page, without margins: if you bind it, keep important text and images away from the left edge.

## Two-column layout

Turn on **Two-column layout** in the **Book Properties** window. The layout applies to all chapters, in the editor and in the PDF. The cover and contents stay in a single column.

| Element | Behaviour in two columns |
|---|---|
| **Heading 1** | Spans both columns |
| **Heading 2**, **Heading 3** | Stay in the column and are not left alone at the bottom of a column |
| Diagrams | Fit the column width, are always centred and are never split |
| Games and variations | If long, they continue in the next column or page |
| Contents | Page numbers take the columns into account |

### Editor and PDF

The columns have the same width in the editor and in the PDF, but the editor is one continuous sheet, not divided into pages. In the editor the columns are balanced between one **Heading 1** and the next, and the point where the text moves to the next column can shift while you type. To see the final layout of the pages, export the PDF.

### B-Format

With B-Format the layout is not available because the columns would be too narrow: the checkbox is disabled and the book stays in a single column. If the option was on, it comes back by itself when you choose A4 or Crown Quarto.
