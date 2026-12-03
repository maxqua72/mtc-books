// Finestra separata del manuale utente
import { app, BrowserWindow } from 'electron'
import path from 'node:path'
import { openExternalSafe } from './externalLinks.js'
import { t } from './i18n.js'

let manual: BrowserWindow | null = null

/** L'indirizzo è una pagina del manuale servito dall'app? */
export const isManualUrl = (url: string, origin: string): boolean => url.startsWith(`${origin}/manual/`)

/** Finestra separata: nella principale il manuale sostituirebbe l'editor. Senza preload: non serve alcuna API */
export function openManualWindow(url: string, origin: string) {
  if (manual) {
    if (manual.isMinimized()) manual.restore()
    manual.focus()
    // Un link a una pagina precisa la apre; F1 e il pulsante «?» lasciano quella che si sta leggendo
    if (!/\/manual\/(en\/)?index\.html$/.test(url)) void manual.loadURL(url)
    return
  }

  manual = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 600,
    minHeight: 400,
    title: t('desktop.manualTitle'),
    icon: app.isPackaged ? undefined : path.resolve(__dirname, '../build/icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  manual.webContents.on('will-navigate', (event, target) => {
    if (!target.startsWith(`${origin}/`)) {
      event.preventDefault()
      openExternalSafe(target)
    }
  })
  manual.webContents.setWindowOpenHandler(({ url: target }) => {
    openExternalSafe(target)
    return { action: 'deny' }
  })
  manual.on('closed', () => { manual = null })
  void manual.loadURL(url)
}

/** Chiude la finestra del manuale (alla chiusura dell'app) */
export const closeManualWindow = () => manual?.destroy()
