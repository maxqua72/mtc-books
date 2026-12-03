// Aggiornamenti automatici con electron-updater: controllo periodico, download e installazione alla chiusura
import { app, BrowserWindow, dialog } from 'electron'
import { appendFile } from 'node:fs/promises'
import path from 'node:path'
import { autoUpdater, type UpdateInfo } from 'electron-updater'
import { t } from './i18n.js'

// Primo controllo poco dopo l'avvio, non subito: l'app deve prima aprire il libro. Poi ogni 6 ore per chi la tiene aperta a lungo
const FIRST_CHECK_MS = 15_000
const CHECK_EVERY_MS = 6 * 60 * 60 * 1000

/** Verifica chiesta dall'utente dal menu: a differenza dei controlli periodici, mostra sempre un esito */
export interface Updater { checkNow(): void }

// Log su file nella cartella dati: gli errori dei controlli silenziosi non si vedono altrimenti
const logPath = () => path.join(app.getPath('userData'), 'updater.log')
const log = (level: string, message: unknown) => {
  const text = message instanceof Error ? (message.stack ?? message.message) : String(message)
  void appendFile(logPath(), `${new Date().toISOString()} [${level}] ${text}\n`).catch(() => { /* il log non è essenziale */ })
}

/** Aggiornamenti automatici da GitHub Releases. Nell'app non installata sono disattivati. */
export function setupUpdater(getWindow: () => BrowserWindow | null, beforeInstall: () => Promise<void>): Updater {
  const box = (options: Electron.MessageBoxOptions) => {
    const win = getWindow()
    return win ? dialog.showMessageBox(win, options) : dialog.showMessageBox(options)
  }

  if (!app.isPackaged) {
    return {
      checkNow() {
        void box({ type: 'info', title: 'MTC Books', message: t('desktop.update.devOnly'), buttons: [t('common.ok')] })
      },
    }
  }

  autoUpdater.logger = {
    info: (m: unknown) => log('info', m),
    warn: (m: unknown) => log('warn', m),
    error: (m: unknown) => log('error', m),
    debug: (m: unknown) => log('debug', m),
  }
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true // con «Più tardi» si installa alla prossima chiusura
  autoUpdater.allowPrerelease = false

  // manual: la verifica in corso l'ha chiesta l'utente, quindi gli esiti si mostrano (quelli periodici restano silenziosi).
  // checking: evita due verifiche sovrapposte. downloadedVersion: aggiornamento già pronto, non serve cercarne altri
  let manual = false
  let checking = false
  let downloadedVersion: string | null = null

  async function askRestart(version: string) {
    const { response } = await box({
      type: 'question',
      title: t('desktop.update.readyTitle'),
      message: t('desktop.update.readyMessage', { version }),
      detail: t('desktop.update.readyDetail'),
      buttons: [t('desktop.update.restart'), t('desktop.update.later')],
      defaultId: 0,
      cancelId: 1,
      noLink: true,
    })
    if (response !== 0) return
    await beforeInstall()   // salva il libro: quitAndInstall chiude l'app senza passare dalla chiusura normale
    autoUpdater.quitAndInstall(true, true)   // installazione silenziosa, poi riavvio
  }

  autoUpdater.on('checking-for-update', () => { checking = true })

  autoUpdater.on('update-available', (info: UpdateInfo) => {
    if (manual) {
      void box({ type: 'info', title: t('desktop.update.availableTitle'), message: t('desktop.update.availableMessage', { version: info.version }), detail: t('desktop.update.availableDetail'), buttons: [t('common.ok')] })
    }
  })

  autoUpdater.on('update-not-available', () => {
    checking = false
    if (manual) void box({ type: 'info', title: 'MTC Books', message: t('desktop.update.upToDate', { version: app.getVersion() }), buttons: [t('common.ok')] })
    manual = false
  })

  autoUpdater.on('error', (error: Error) => {
    checking = false
    log('error', error)
    if (manual) {
      void box({ type: 'error', title: t('desktop.update.errorTitle'), message: t('desktop.update.errorMessage'), detail: `${error.message}\n\n${t('desktop.update.errorDetail')}`, buttons: [t('common.ok')] })
    }
    manual = false
  })

  autoUpdater.on('update-downloaded', (info: UpdateInfo) => {
    checking = false
    manual = false
    downloadedVersion = info.version
    void askRestart(info.version)
  })

  const silentCheck = () => {
    if (checking || downloadedVersion) return
    manual = false
    autoUpdater.checkForUpdates().catch((e) => log('error', e))
  }

  setTimeout(silentCheck, FIRST_CHECK_MS)
  setInterval(silentCheck, CHECK_EVERY_MS).unref()

  return {
    checkNow() {
      if (downloadedVersion) { void askRestart(downloadedVersion); return }
      if (checking) {
        void box({ type: 'info', title: 'MTC Books', message: t('desktop.update.alreadyChecking'), buttons: [t('common.ok')] })
        return
      }
      manual = true
      autoUpdater.checkForUpdates().catch((e) => log('error', e))
    },
  }
}