// Genera languages/index.json dai pacchetti lingua della cartella languages/ (comando: pnpm languages:index).
// Per ogni pacchetto: codice, nome, versione e quanti testi mancano rispetto all'italiano (restano in inglese).
// Con --check non scrive nulla e fallisce se l'indice non è aggiornato (lo usa il test dei pacchetti).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'languages'
const INDEX = join(DIR, 'index.json')

// Chiavi del catalogo italiano (riferimento), lette come fa scripts/check-i18n.mjs
const reference = { ui: new Set(), book: new Set() }
let part = null
for (const line of readFileSync('packages/shared/src/i18n/it.ts', 'utf8').split(/\r?\n/)) {
  if (/^export const \w+Ui\b/.test(line)) part = 'ui'
  else if (/^export const \w+Book\b/.test(line)) part = 'book'
  const m = /^\s+'([^']+)': '/.exec(line)
  if (m && part) reference[part].add(m[1])
}

const languages = readdirSync(DIR)
  .filter(f => f.endsWith('.json') && f !== 'index.json')
  .sort()
  .map(f => {
    const pack = JSON.parse(readFileSync(join(DIR, f), 'utf8'))
    let missing = 0
    for (const p of ['ui', 'book']) for (const k of reference[p]) if (typeof pack[p]?.[k] !== 'string') missing++
    return { code: pack.meta.code, name: pack.meta.name, version: pack.meta.version ?? 1, missing }
  })

const text = JSON.stringify({ languages }, null, 2) + '\n'
if (process.argv.includes('--check')) {
  let current = ''
  try { current = readFileSync(INDEX, 'utf8') } catch { /* manca: non aggiornato */ }
  if (current.replace(/\r\n/g, '\n') !== text) {
    console.error('languages/index.json non è aggiornato: esegui pnpm languages:index')
    process.exit(1)
  }
  console.log(`Indice delle lingue aggiornato (${languages.length} pacchetti)`)
} else {
  writeFileSync(INDEX, text)
  console.log(`languages/index.json: ${languages.map(l => `${l.code}${l.missing ? ` (${l.missing} mancanti)` : ''}`).join(', ') || 'nessun pacchetto'}`)
}
