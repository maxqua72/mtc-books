// Lingue dell'app: lingua dell'interfaccia (preferenza di questo dispositivo) e lingua del libro (proprietà del libro).
// t() traduce l'interfaccia, bt() i testi stampati nel libro. Sono reattive: cambiando lingua i componenti si ridisegnano.
// Questo modulo non tocca le impostazioni salvate (vedi settings.ts): così lo possono usare anche utils e test.
import { computed, ref } from 'vue'
import { BUILTIN_LANGUAGES, EN, IT, lookup, type BookText, type Catalog, type Params, type UiText } from '@mtc/shared'

export type { UiKey, BookKey, UiText, BookText } from '@mtc/shared'

/** Pacchetti lingua importati dall'utente (oltre a italiano e inglese) */
export const languagePacks = ref<Catalog[]>([])
/** Lingua dell'interfaccia: italiano finché settings.ts non legge quella salvata o quella del sistema */
export const uiLanguage = ref<string>('it')
/** Lingua del libro aperto: la imposta lo store del libro dai metadati */
export const bookLanguage = ref<string>('it')

/** Tutte le lingue disponibili: incluse e importate */
export const languages = computed<Catalog[]>(() => [...BUILTIN_LANGUAGES, ...languagePacks.value])

const catalogOf = (code: string): Catalog => languages.value.find(c => c.code === code) ?? EN
// Ricadute: la lingua scelta, poi l'inglese, poi l'italiano (lingua di riferimento, sempre completa)
const chain = (c: Catalog, part: 'ui' | 'book') => [c[part], EN[part], IT[part]]

/** Testo dell'interfaccia nella lingua scelta */
export function t(key: UiText, params?: Params): string {
  const c = catalogOf(uiLanguage.value)
  return lookup(chain(c, 'ui'), c.code, key, params)
}

/** Testo stampato nel libro, nella lingua del libro */
export function bt(key: BookText, params?: Params): string {
  return btIn(bookLanguage.value, key, params)
}

/** Testo del libro in una lingua precisa (anteprime, scelta della lingua) */
export function btIn(code: string, key: BookText, params?: Params): string {
  const c = catalogOf(code)
  return lookup(chain(c, 'book'), c.code, key, params)
}

/** Codice per Intl (date, ore, numeri) della lingua dell'interfaccia */
export const uiLocale = computed(() => (uiLanguage.value === 'it' ? 'it-IT' : uiLanguage.value === 'en' ? 'en-GB' : uiLanguage.value))
