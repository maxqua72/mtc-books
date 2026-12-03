import { uiLanguage } from '../i18n'

/**
 * Apre una pagina del manuale nella lingua dell'interfaccia: sul web in una nuova scheda, nel desktop nella finestra
 * del manuale. Il manuale inglese (in /manual/en/) ha gli stessi nomi di pagina; le lingue dei pacchetti usano quello.
 */
export const openManualPage = (page = 'index') =>
  window.open(`${import.meta.env.BASE_URL}manual/${uiLanguage.value === 'it' ? '' : 'en/'}${page}.html`, '_blank', 'noopener')
