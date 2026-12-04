// Preferenze della lingua salvate su questo dispositivo (IndexedDB, come il tema): lingua dell'interfaccia e
// pacchetti lingua importati. Mai nel file .mtcbook: la lingua del libro sta invece nei suoi metadati.
import { toRaw } from 'vue'
import { IT, defaultLanguage, validatePack, type Catalog, type PackResult } from '@mtc/shared'
import { getSetting, putSetting } from '../db'
import { languagePacks, languages, uiLanguage } from './index'

const LANGUAGE_SETTING = 'language'
const PACKS_SETTING = 'language-packs'

const systemLanguage = () => defaultLanguage(globalThis.navigator?.language)

const applyDocumentLanguage = () => { document.documentElement.lang = uiLanguage.value }

// Le finestre di dialogo del desktop sono del processo principale: conosce solo italiano e inglese
const notifyDesktop = () => window.mtcDesktop?.setLanguage?.(uiLanguage.value === 'it' ? 'it' : 'en')

/** Da chiamare all'avvio, prima di montare l'app. Non lancia mai: in caso di errore vale la lingua del sistema. */
export async function initLanguages(): Promise<void> {
  uiLanguage.value = systemLanguage()
  try {
    const savedPacks = (await getSetting(PACKS_SETTING)) as { packs?: unknown } | undefined
    const list = Array.isArray(savedPacks?.packs) ? savedPacks.packs : []
    languagePacks.value = list.map(p => validatePack(p, IT).catalog).filter((c): c is Catalog => !!c)
    const saved = (await getSetting(LANGUAGE_SETTING)) as { code?: unknown } | undefined
    if (typeof saved?.code === 'string' && languages.value.some(c => c.code === saved.code)) uiLanguage.value = saved.code
  } catch (e) {
    console.error('[i18n] Impossibile leggere le impostazioni della lingua:', e)
  }
  applyDocumentLanguage()
  notifyDesktop()
}

/** Cambia la lingua dell'interfaccia e la ricorda su questo dispositivo */
export async function setUiLanguage(code: string): Promise<void> {
  if (!languages.value.some(c => c.code === code)) return
  uiLanguage.value = code
  applyDocumentLanguage()
  notifyDesktop()
  try {
    await putSetting(LANGUAGE_SETTING, { version: 1, code })
  } catch (e) {
    console.error('[i18n] Impossibile salvare la lingua:', e)
  }
}

// toRaw: i testi dentro il ref sono proxy reattivi, che IndexedDB non sa copiare (DataCloneError)
const savePacks = async () => {
  try {
    await putSetting(PACKS_SETTING, {
      version: 1,
      packs: languagePacks.value.map(c => ({ meta: { code: c.code, name: c.name, version: c.version }, ui: { ...toRaw(c.ui) }, book: { ...toRaw(c.book) } })),
    })
  } catch (e) {
    // Il pacchetto resta usabile in questa sessione; al prossimo avvio non ci sarà
    console.error('[i18n] Impossibile salvare i pacchetti lingua:', e)
  }
}

/** Importa un pacchetto lingua da testo JSON. Un pacchetto con lo stesso codice viene sostituito */
export async function importLanguagePack(json: string): Promise<PackResult> {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return { catalog: null, errors: ['not-json'], missing: 0 }
  }
  const result = validatePack(raw, IT)
  const pack = result.catalog
  if (!pack) return result
  languagePacks.value = [...languagePacks.value.filter(c => c.code !== pack.code), pack]
  await savePacks()
  return result
}

/** Toglie un pacchetto importato; se era la lingua dell'interfaccia si torna a quella del sistema */
export async function removeLanguagePack(code: string): Promise<void> {
  languagePacks.value = languagePacks.value.filter(c => c.code !== code)
  await savePacks()
  if (uiLanguage.value === code) await setUiLanguage(systemLanguage())
}

/** Il pacchetto è stato importato dall'utente (si può togliere) */
export const isImportedLanguage = (code: string) => languagePacks.value.some(c => c.code === code)
