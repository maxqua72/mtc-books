// Canali IPC dell'esportazione PDF: validazione della richiesta, scelta del file, avanzamento, annullamento
import { app, BrowserWindow, dialog, ipcMain, shell, type IpcMainInvokeEvent } from 'electron'
import path from 'node:path'
import { IPC, type PdfExportResult, type PdfProgressStage } from '@mtc/shared'
import { writeAtomic } from '../fsUtil.js'
import { isTrusted } from '../files.js'
import { createDesktopPdfEngine } from './engine.js'
import { PdfCancelled, beginExport, cancelActiveExports } from './electronRenderer.js'
import { parseBook, parseChapter } from './validate.js'
import { t } from '../i18n.js'

let busy = false

const slug = (title: string) => title.toLowerCase().replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\s+/g, '_') || 'libro'

async function runExport(event: IpcMainInvokeEvent, kind: 'chapter' | 'book', raw: unknown): Promise<PdfExportResult> {
  if (!isTrusted(event)) throw new Error(t('common.invalidRequest'))
  if (busy) throw new Error(t('desktop.pdf.busy'))

  const chapter = kind === 'chapter' ? parseChapter(raw) : null
  const book = kind === 'book' ? parseBook(raw) : null
  if (!chapter && !book) throw new Error(t('desktop.pdf.invalidData'))

  const win = BrowserWindow.fromWebContents(event.sender)
  const base = slug(chapter ? chapter.title : book!.bookTitle)
  const options = {
    title: t('desktop.pdf.saveTitle'),
    defaultPath: path.join(app.getPath('documents'), kind === 'chapter' ? `${base}.pdf` : `${base}_${t('desktop.pdf.bookSuffix')}.pdf`),
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  }
  const dlg = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
  if (dlg.canceled || !dlg.filePath) return { status: 'cancelled' }

  busy = true
  beginExport()
  const send = (stage: PdfProgressStage) => event.sender.send(IPC.pdfProgress, { stage })
  try {
    const engine = createDesktopPdfEngine(send)
    const pdf = chapter ? await engine.generateChapter(chapter) : await engine.generateBook(book!)
    send('saving')
    await writeAtomic(dlg.filePath, pdf)
    // Il PDF si apre con il visualizzatore predefinito: senza, il salvataggio non dava nessun segno.
    // Se non c'è un programma per i PDF il file resta comunque salvato: l'errore si registra e basta
    void shell.openPath(dlg.filePath).then((err) => { if (err) console.warn('[PDF] Impossibile aprire il file salvato:', err) })
    return { status: 'saved', name: path.basename(dlg.filePath) }
  } catch (e) {
    if (e instanceof PdfCancelled) return { status: 'cancelled' }
    throw e
  } finally {
    busy = false
  }
}

/** Registra i canali IPC dell'esportazione: una sola esportazione alla volta, file scelto dall'utente, PDF aperto alla fine */
export function registerPdfIpc() {
  ipcMain.handle(IPC.pdfExportChapter, (event, req: unknown) => runExport(event, 'chapter', req))
  ipcMain.handle(IPC.pdfExportBook, (event, req: unknown) => runExport(event, 'book', req))
  ipcMain.on(IPC.pdfCancel, (event) => { if (isTrusted(event)) cancelActiveExports() })
}