// Lingua del processo principale: quella del sistema all'avvio, poi quella scelta nella pagina (canale IPC)
import { app, ipcMain, type IpcMainEvent } from 'electron'
import { IPC, defaultLanguage } from '@mtc/shared'
import { getMainLanguage, setMainLanguage } from './i18nText.js'

export { t } from './i18nText.js'

/** Lingua iniziale dal sistema, da chiamare appena l'app è pronta (prima di costruire il menu) */
export const initMainLanguage = () => setMainLanguage(defaultLanguage(app.getLocale()))

/**
 * Canale con cui la pagina comunica la lingua scelta. `isTrusted` filtra le chiamate di altre origini;
 * `onChange` ricostruisce ciò che è già stato creato con la lingua precedente (il menu).
 */
export function listenForLanguage(isTrusted: (e: IpcMainEvent) => boolean, onChange: () => void) {
  ipcMain.on(IPC.appSetLanguage, (e, code: unknown) => {
    if (!isTrusted(e) || (code !== 'it' && code !== 'en') || code === getMainLanguage()) return
    setMainLanguage(code)
    onChange()
  })
}
