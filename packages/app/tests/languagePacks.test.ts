// Test dei pacchetti lingua pubblicati (cartella languages/ della radice): validi, senza chiavi sconosciute,
// con gli stessi segnaposto dell'inglese, e con l'indice aggiornato. I testi non ancora tradotti si segnalano soltanto
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { EN, IT, validatePack } from '@mtc/shared'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const dir = path.join(root, 'languages')
const files = readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json')

const PLURAL = /\.(zero|one|two|few|many|other)$/
// Testi in cui le graffe sono un commento PGN da tradurre, non un segnaposto
const PGN_BRACES = new Set(['pgnSource.placeholder'])
const placeholders = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]))].sort()

/** Testo inglese di riferimento per una chiave del pacchetto (una forma di plurale si confronta con «.other») */
const englishFor = (part: 'ui' | 'book', key: string): string | undefined => {
  const en = EN[part] as Record<string, string>
  return en[key] ?? (PLURAL.test(key) ? en[key.replace(PLURAL, '.other')] : undefined)
}

test('i pacchetti esistono', () => {
  assert.ok(files.length > 0)
})

for (const file of files) {
  const pack = JSON.parse(readFileSync(path.join(dir, file), 'utf8'))

  // I testi mancanti non fanno fallire il test: nell'app restano in inglese e l'elenco delle lingue dice quanti sono.
  // Così un testo nuovo dell'interfaccia non obbliga a tradurlo subito in tutti i pacchetti (vedi docs/pacchetti-lingua.md)
  test(`${file}: valido`, (t) => {
    assert.equal(`${pack.meta.code}.json`, file)
    const result = validatePack(pack, IT)
    assert.deepEqual(result.errors, [])
    assert.ok(result.catalog)
    if (result.missing) t.diagnostic(`testi da tradurre: ${result.missing} (restano in inglese)`)
  })

  test(`${file}: nessuna chiave sconosciuta, stessi segnaposto dell'inglese`, () => {
    const problems: string[] = []
    for (const part of ['ui', 'book'] as const) {
      for (const [key, text] of Object.entries(pack[part] as Record<string, string>)) {
        const en = englishFor(part, key)
        if (en === undefined) { problems.push(`chiave sconosciuta: ${key}`); continue }
        if (/[<>]/.test(text)) problems.push(`markup in ${key}`)
        if (PGN_BRACES.has(key)) continue
        if (PLURAL.test(key)) {
          // Plurali: segnaposto tra quelli della forma «other» inglese. La forma «one» del russo vale anche per 21, 31…,
          // quindi può mostrare {n} anche dove l'inglese scrive «1»
          const allowed = new Set(placeholders((EN[part] as Record<string, string>)[key.replace(PLURAL, '.other')] ?? en))
          const extra = placeholders(text).filter(p => !allowed.has(p))
          if (extra.length) problems.push(`segnaposto sconosciuti in ${key}: «${text}»`)
        } else if (placeholders(text).join() !== placeholders(en).join()) {
          problems.push(`segnaposto diversi in ${key}: «${text}»`)
        }
      }
    }
    assert.deepEqual(problems, [])
  })
}

test('languages/index.json è aggiornato', () => {
  execFileSync(process.execPath, ['scripts/languages-index.mjs', '--check'], { cwd: root, stdio: 'pipe' })
})
