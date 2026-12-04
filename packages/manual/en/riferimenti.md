# References and exercises

In the text you can refer to a diagram («see diagram 2.3»), a chapter or a section («as seen in 2.1»). The number updates by itself if diagrams and headings change order. For exercises you can link the solution to the diagram: a note under the exercise says where to find it.

## Inserting a reference

Put the cursor where you want it in the text and use **Insert reference** in the toolbar. At the top, choose what to refer to:

- **Diagram**: the numbered diagrams in the book, with their captions.
- **Chapter or section**: all the headings in the book, with their numbers. First choose the format: **Number** («2.1») or **Number and title** («2.1 Tactical elements»).
- **Solution to…**: see [Exercises and solutions](#exercises-and-solutions).

A reference to a heading always follows the heading: if you edit it, change its level or move the chapter, the reference updates. In the editor it has a dotted underline; in the PDF it is plain text.

With the cursor in a move comment, a reference to a diagram or a heading goes into the comment.

Headings in unnumbered sections (such as the Preface) and in chapters with numbering turned off have no number: the reference shows the heading text.

`Ctrl`+click on a reference takes you to the diagram or heading, opening its section if needed.

## Exercises and solutions

An exercise is a numbered diagram; the solution is text somewhere else in the book, usually a **Solutions** chapter.

1. Put the cursor at the start of the solution.
2. Choose **Insert reference** → **Solution to…** and then the exercise. Exercises that already have a solution show a check mark.
3. «**Solution 4.1**» appears in the text; go on writing the solution.

Under the exercise diagram a note pointing to the solution appears by itself, for example «Solution: § 5.2». The number is that of the heading before the solution, or of the chapter if there is no heading. If the solution is in an unnumbered section, the note shows the section title. Exercises without a solution have no note.

`Ctrl`+click on the note takes you to the solution; `Ctrl`+click on «Solution 4.1» takes you back to the exercise.

![The Insert reference menu on the Solution to… tab](/screenshots/en/riferimenti.png)

![The exercise diagram with the note pointing to the solution](/screenshots/en/esercizio-soluzione.png)

## In the PDF

In the PDF, references, «Solution 4.1» and the notes are links: a click takes you to the page of the diagram, heading or solution. They look like the rest of the text. In the PDF of a single chapter, links to the same chapter work.

## References showing «?»

If the cited diagram or heading no longer exists, the reference shows `?` and is highlighted in red in the editor. This happens when:

- the diagram was deleted or has no number (**Numbered** set to **No**);
- the heading was deleted or turned into normal text.

Before exporting the book, the app counts the references showing `?` and asks whether to continue. To fix them, delete the reference and insert a new one. See also [Troubleshooting](./problemi).

::: tip Books saved with earlier versions
A book with references to headings or with «Solution to…» opens only with this version of the app or a later one. Other books still open with earlier versions.
:::
