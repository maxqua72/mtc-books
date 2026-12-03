// Lingue incluse nell'app (italiano e inglese) e funzioni comuni; le altre arrivano dai pacchetti lingua
import type { Catalog } from './core.js'
import { itBook, itUi } from './it.js'
import { enBook, enUi } from './en.js'

export * from './core.js'
import type { BookKey, UiKey } from './it.js'
export type { UiKey, BookKey }

/** Radice delle chiavi plurali: «table.rows» per «table.rows.one» e «table.rows.other» (si chiede con il parametro n) */
type PluralRoot<K> = K extends `${infer Root}.one` ? Root : never
/** Chiave da passare a t(): una chiave del catalogo oppure la radice di una chiave plurale */
export type UiText = UiKey | PluralRoot<UiKey>
export type BookText = BookKey | PluralRoot<BookKey>

export const IT: Catalog = { code: 'it', name: 'Italiano', ui: itUi, book: itBook }
export const EN: Catalog = { code: 'en', name: 'English', ui: enUi, book: enBook }
export const BUILTIN_LANGUAGES: readonly Catalog[] = [IT, EN]

/** Lingua predefinita a partire da quella del sistema: italiano per l'italiano, inglese per tutto il resto */
export const defaultLanguage = (systemLocale: string | undefined): 'it' | 'en' =>
  (systemLocale ?? '').toLowerCase().startsWith('it') ? 'it' : 'en'
