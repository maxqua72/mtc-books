// Testi dell'interfaccia per gli script del manuale: li legge dai cataloghi dell'app (packages/shared/src/i18n),
// così gli script cercano i pulsanti con le etichette vere in qualunque lingua, senza copiarle a mano.
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const i18nDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../shared/src/i18n')

// Le righe dei cataloghi hanno sempre la forma «  'chiave': 'testo',» (lo verifica anche scripts/check-i18n.mjs)
const read = (code) => {
  const out = new Map()
  for (const line of readFileSync(path.join(i18nDir, `${code}.ts`), 'utf8').split(/\r?\n/)) {
    const m = /^\s+'([^']+)': '((?:[^'\\]|\\.)*)',$/.exec(line)
    if (m) out.set(m[1], m[2].replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c)))
  }
  return out
}

/**
 * Funzione T(chiave, parametri) per la lingua data ('it' o 'en'), con plurali (parametro n) e segnaposto {nome}.
 * T.book(chiave) legge i testi del libro: per un libro nuovo coincidono con la lingua dell'interfaccia.
 */
export function labels(code) {
  const messages = read(code)
  const plural = new Intl.PluralRules(code)
  const T = (key, params = {}) => {
    const keys = typeof params.n === 'number' ? [`${key}.${plural.select(params.n)}`, `${key}.other`, key] : [key]
    const k = keys.find((x) => messages.has(x))
    if (!k) throw new Error(`Testo mancante nel catalogo ${code}: ${key}`)
    return messages.get(k).replace(/\{(\w+)\}/g, (all, name) => (name in params ? String(params[name]) : all))
  }
  T.book = T
  return T
}
