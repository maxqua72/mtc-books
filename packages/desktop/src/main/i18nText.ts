// Testi del processo principale nella lingua dell'interfaccia. Senza Electron: lo usano anche i moduli provati dai test.
import { EN, IT, lookup, type Params, type UiText } from '@mtc/shared'

// Italiano finché i18n.ts non legge la lingua del sistema (all'avvio) o quella scelta nella pagina
let language: 'it' | 'en' = 'it'

export const getMainLanguage = () => language
export const setMainLanguage = (code: 'it' | 'en') => { language = code }

/** Testo dell'interfaccia per il processo principale */
export function t(key: UiText, params?: Params): string {
  const chain = language === 'it' ? [IT.ui, EN.ui] : [EN.ui, IT.ui]
  return lookup(chain, language, key, params)
}
