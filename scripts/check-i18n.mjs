// Controllo delle traduzioni (comando: pnpm check:i18n).
// 1. it.ts ed en.ts hanno le stesse chiavi (lo impone anche il controllo dei tipi) e nessun testo vuoto.
// 2. Nessun testo scritto direttamente nei template Vue (testo tra i tag, title/label/placeholder/aria-label statici)
//    né in alert/confirm/prompt, né nel CSS (content: '…'): deve passare da t() o bt(). Le eccezioni stanno in ALLOWED.
import { readFileSync, readdirSync } from 'node:fs'
import { extname, join } from 'node:path'

const I18N = 'packages/shared/src/i18n'
const SOURCES = ['packages/app/src', 'packages/desktop/src']

// Testi che non si traducono: marchi, simboli, sigle, esempi tecnici
const ALLOWED = new Set(['Aa', 'ab', 'MTC Books', 'MTC BOOKS', 'FEN', 'PGN', 'UCI', 'PDF', 'A', '✕', '¶↑', '¶↓', '+', '…', '50%', '75%', '100% (A4)', '125%', '150%'])

let errors = 0
const fail = (msg) => { console.error(msg); errors++ }

// --- 1. Cataloghi ---
const keysOf = (file) => {
  const src = readFileSync(join(I18N, file), 'utf8')
  const out = { ui: new Map(), book: new Map() }
  let part = null
  for (const line of src.split(/\r?\n/)) {
    if (/^export const \w+Ui\b/.test(line)) part = 'ui'
    else if (/^export const \w+Book\b/.test(line)) part = 'book'
    const m = /^\s+'([^']+)': '((?:[^'\\]|\\.)*)',$/.exec(line)
    if (m && part) out[part].set(m[1], m[2])
  }
  return out
}
const it = keysOf('it.ts')
const en = keysOf('en.ts')
for (const part of ['ui', 'book']) {
  for (const [k, v] of it[part]) {
    if (!en[part].has(k)) fail(`[${part}] chiave senza inglese: ${k}`)
    if (!v.trim()) fail(`[${part}] testo italiano vuoto: ${k}`)
  }
  for (const [k, v] of en[part]) {
    if (!it[part].has(k)) fail(`[${part}] chiave inglese in più: ${k}`)
    if (!v.trim()) fail(`[${part}] testo inglese vuoto: ${k}`)
  }
}

// --- 2. Testi scritti direttamente ---
function* files(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* files(p)
    else if (['.vue', '.ts', '.css'].includes(extname(p)) && !p.endsWith('.test.ts')) yield p
  }
}

for (const dir of SOURCES) {
  for (const file of files(dir)) {
    const src = readFileSync(file, 'utf8')
    const report = (line, text) => fail(`${file}:${line}: testo non tradotto: ${text.trim().slice(0, 80)}`)
    const lineOf = (index) => src.slice(0, index).split('\n').length

    if (file.endsWith('.vue')) {
      const m = /<template>([\s\S]*)<\/template>/.exec(src)
      if (m) {
        // Commenti e interpolazioni {{ }} diventano spazi (stesse posizioni): un «>» in un'espressione non chiude un tag
        const blank = (c) => c.replace(/[^\n]/g, ' ')
        const tpl = m[1].replace(/<!--[\s\S]*?-->/g, blank).replace(/\{\{[\s\S]*?\}\}/g, blank)
        const offset = m.index + '<template>'.length
        // Testo tra i tag (senza le interpolazioni {{ }})
        for (const t of tpl.matchAll(/>([^<>]+)</g)) {
          const text = t[1].replace(/\{\{[\s\S]*?\}\}/g, ' ')
          if (/[A-Za-zÀ-ÿ]{2,}/.test(text) && !ALLOWED.has(text.trim())) report(lineOf(offset + t.index), text)
        }
        // Attributi di testo statici
        for (const a of tpl.matchAll(/\s(title|label|placeholder|aria-label|alt|data-placeholder)="([^"]*[A-Za-zÀ-ÿ]{2,}[^"]*)"/g)) {
          if (!ALLOWED.has(a[2].trim())) report(lineOf(offset + a.index), `${a[1]}="${a[2]}"`)
        }
        // Tooltip con una stringa fissa
        for (const v of tpl.matchAll(/v-tooltip(?:\.desc)?="'([^']+)'"/g)) report(lineOf(offset + v.index), v[1])
      }
    }
    // Testo nel CSS (content: '…'): non si traduce, va passato con una variabile (vedi BookEditor.vue)
    // Solo nei fogli di stile (file .css e blocchi <style>): «content: 'inline*'» degli schemi Tiptap non è testo
    const cssStart = file.endsWith('.css') ? 0 : file.endsWith('.vue') ? src.indexOf('<style') : -1
    if (cssStart >= 0) {
      for (const c of src.slice(cssStart).matchAll(/content:\s*(['"])([^'"]*[A-Za-zÀ-ÿ]{3,}[^'"]*)\1/g)) {
        report(lineOf(cssStart + c.index), `content: ${c[2]}`)
      }
    }
    // alert/confirm/prompt con un testo fisso
    for (const c of src.matchAll(/\b(alert|confirm|prompt)\(\s*(['"`])([^'"`]*[A-Za-zÀ-ÿ]{3,}[^'"`]*)\2/g)) {
      report(lineOf(c.index), `${c[1]}(${c[3]})`)
    }
  }
}

console.log(errors ? `${errors} problemi nelle traduzioni` : `Traduzioni a posto (${it.ui.size} testi dell'interfaccia, ${it.book.size} del libro)`)
process.exit(errors ? 1 : 0)
