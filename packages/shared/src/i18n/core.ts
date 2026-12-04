// Nucleo delle traduzioni, uguale per app e desktop: testi con segnaposto, plurali, ricaduta sull'inglese,
// validazione dei pacchetti lingua caricati dall'utente. Nessuna dipendenza: i testi non vengono mai eseguiti.

/** Testi di una lingua: chiave piatta («toolbar.bold») → testo, con segnaposto «{nome}» */
export type Messages = Record<string, string>

/** Una lingua completa: interfaccia (ui) e testi stampati nel libro (book) */
export interface Catalog {
  code: string
  name: string
  /** Versione del pacchetto lingua (solo pacchetti): serve a proporre l'aggiornamento di quelli scaricati */
  version?: number
  ui: Messages
  book: Messages
}

export type Params = Record<string, string | number>

/** Sostituisce «{nome}» con il parametro; un segnaposto senza parametro resta com'è */
export function format(text: string, params?: Params): string {
  if (!params) return text
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in params ? String(params[name]) : all))
}

/**
 * Testo di `key` nella prima lingua che lo contiene (lingua scelta, poi le ricadute).
 * Plurali: con il parametro `n` si cerca prima «key.one» o «key.other» secondo le regole della lingua.
 * Una chiave assente ovunque restituisce la chiave stessa, così il problema si vede a colpo d'occhio.
 */
export function lookup(chain: Messages[], code: string, key: string, params?: Params): string {
  const n = params?.n
  const keys = typeof n === 'number' ? [`${key}.${pluralCategory(code, n)}`, `${key}.other`, key] : [key]
  for (const messages of chain) {
    for (const k of keys) {
      const text = messages[k]
      if (text !== undefined) return format(text, params)
    }
  }
  return key
}

const pluralCategory = (code: string, n: number): string => {
  try {
    return new Intl.PluralRules(code).select(n)
  } catch {
    return n === 1 ? 'one' : 'other'
  }
}

// --- Pacchetti lingua ---

export const PACK_MAX_TEXT = 2000
export const PACK_CODE = /^[a-z]{2,3}(-[A-Z]{2})?$/
// Forme di plurale oltre a «one» e «other» (Intl.PluralRules): il russo usa «few» e «many», l'arabo anche «zero» e «two»
const EXTRA_PLURALS = ['zero', 'two', 'few', 'many']

export interface PackResult {
  catalog: Catalog | null
  errors: string[]
  /** Chiavi presenti nella lingua di riferimento e assenti nel pacchetto: useranno l'inglese */
  missing: number
}

/**
 * Pacchetto lingua da dati di qualunque provenienza. Accetta solo stringhe brevi, senza markup, e solo le chiavi
 * che l'app conosce (`reference`); le chiavi sconosciute si scartano. Il codice non può sostituire italiano o inglese.
 */
export function validatePack(raw: unknown, reference: Catalog): PackResult {
  const errors: string[] = []
  const obj = raw as { meta?: { code?: unknown; name?: unknown; version?: unknown }; ui?: unknown; book?: unknown } | null
  if (!obj || typeof obj !== 'object') return { catalog: null, errors: ['not-an-object'], missing: 0 }
  const code = obj.meta?.code
  const name = obj.meta?.name
  if (typeof code !== 'string' || !PACK_CODE.test(code)) errors.push('bad-code')
  else if (code === 'it' || code === 'en') errors.push('builtin-code')
  if (typeof name !== 'string' || !name.trim() || name.length > 60) errors.push('bad-name')
  if (errors.length) return { catalog: null, errors, missing: 0 }

  let missing = 0
  const valid = (v: unknown): v is string => typeof v === 'string' && v.length <= PACK_MAX_TEXT && !/[<>]/.test(v)
  const pick = (src: unknown, ref: Messages): Messages => {
    const out: Messages = {}
    const input = src && typeof src === 'object' ? (src as Record<string, unknown>) : {}
    for (const key of Object.keys(ref)) {
      const v = input[key]
      if (valid(v)) out[key] = v
      else missing++
      // Un plurale («….other») può avere nel pacchetto le altre forme della sua lingua: sono facoltative
      if (key.endsWith('.other')) {
        const base = key.slice(0, -'.other'.length)
        for (const form of EXTRA_PLURALS) {
          const extra = input[`${base}.${form}`]
          if (valid(extra)) out[`${base}.${form}`] = extra
        }
      }
    }
    return out
  }
  const version = obj.meta?.version
  const catalog: Catalog = {
    code: code as string,
    name: (name as string).trim(),
    ...(Number.isInteger(version) && (version as number) > 0 ? { version: version as number } : {}),
    ui: pick(obj.ui, reference.ui),
    book: pick(obj.book, reference.book),
  }
  return { catalog, errors, missing }
}

/** Modello per i traduttori: tutte le chiavi con il testo inglese */
export function packTemplate(reference: Catalog, code = 'xx', name = 'Language name'): string {
  return JSON.stringify({ meta: { code, name, version: 1 }, ui: reference.ui, book: reference.book }, null, 2)
}
