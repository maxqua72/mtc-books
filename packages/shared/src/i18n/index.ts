// Lingue incluse nell'app (italiano e inglese) e funzioni comuni; le altre arrivano dai pacchetti lingua
import type { Catalog } from './core.js'
import { itBook, itUi } from './it.js'
import { enBook, enUi } from './en.js'

export * from './core.js'
export type { UiKey, BookKey } from './it.js'

export const IT: Catalog = { code: 'it', name: 'Italiano', ui: itUi, book: itBook }
export const EN: Catalog = { code: 'en', name: 'English', ui: enUi, book: enBook }
export const BUILTIN_LANGUAGES: readonly Catalog[] = [IT, EN]

/** Lingua predefinita a partire da quella del sistema: italiano per l'italiano, inglese per tutto il resto */
export const defaultLanguage = (systemLocale: string | undefined): 'it' | 'en' =>
  (systemLocale ?? '').toLowerCase().startsWith('it') ? 'it' : 'en'
