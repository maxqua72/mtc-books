# Saving and opening

A book is saved in a `.mtcbook` file, which contains the text, trees, diagrams and cover images.

## The save status

Next to the logo, in the header, an indicator sums up the state of your work:

| Indicator | Meaning |
|---|---|
| Tick, **Saved** (web: **Saved in the browser**) | The changes are in the internal copy, but the file is not yet up to date |
| Green double tick, **Saved to file** | The file contains the latest changes too |
| Spinning orange double arrow, **Saving...** | The changes are being saved |
| Orange triangle, **Not saved to a file**, **Saving paused** or **Save failed** | Desktop app only: you need to act |

The file name appears next to it. Clicking the indicator opens a panel with the details: file, folder, time of the last save to file, state of autosave and of the internal copy. From the panel you can use **Save Work**, **Save as…** and **Show in folder**.

::: info Desktop app only
The folder, **Save as…** and **Show in folder** exist only in the desktop app, where the window title also shows the file name, with a • when the file is not up to date.
:::

## In the desktop app

The file is the official version of the book; the app also keeps an internal copy, updated at every change. **Not saved to a file** means the book is only in the internal copy.

- **Save Work** saves to the file. The first time you choose the name and folder.
- **Save as…**, from the arrow next to it, immediately asks for the name and folder and creates a new file.

![The save menu](/screenshots/en/menu-salva.png)

### Autosave

With a file attached and editing on, the book is saved after 30 seconds without changes and when the window loses focus. In read-only mode the file is not touched.

Before overwriting, the app keeps the previous version in a `.bak` file in the same folder.

### External changes

If another program has changed the file, for example a sync service, autosave is paused. When you save by hand you can choose **Cancel**, **Overwrite** or **Save as…**.

### Reopening

When reopened, the book starts again from the internal copy and reconnects to its file. If the file cannot be found, the app says so and autosave stays off until you use **Save as**.

## In the web version

The browser keeps a copy of your work automatically: the header shows **Saved in the browser**, and **Saved to file** after you have downloaded the file with the latest changes. **But the file has to be downloaded by hand**: **Save Work** downloads the `.mtcbook`, with a name taken from the book title. Save it often, because the browser's copy can be deleted along with the browsing data.

If the file has not been updated for a few minutes, a notice with **Save Work** and **Later** appears below the header. The browser also asks for confirmation if you close the tab with the file not up to date.

If the book is open in two tabs, only one can write: choose **Use this tab** in the one you are working in.

## Opening and creating

**Open...** loads a file and **New**, shown when a book is open, creates a book. Both replace the open book and ask for confirmation if there are changes not saved to a file.

The app also warns you if you are opening an older version of the same book. A file saved by a newer version of MTC Books does not open: update the app.
