// Licenze da distribuire con l'app: scrive packages/app/dist/licenses con il testo della GPL e l'elenco dei
// componenti di terzi. Lo lancia la build dell'app, quindi i file ci sono sia nella versione web sia nell'installatore.
// I pacchetti si leggono da node_modules (anche quelli portati da altri pacchetti); caratteri e disegni sono qui sotto.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'packages/app/dist/licenses')

// Punti di partenza: ciò che finisce nell'app, non gli strumenti di sviluppo. Electron aggiunge da sé le proprie licenze
const app = path.join(root, 'packages/app')
const START = [
  ...Object.keys(readJson(path.join(app, 'package.json')).dependencies).filter(n => !n.startsWith('@mtc/')).map(n => [app, n]),
  [path.join(root, 'packages/desktop'), 'electron-updater'],
  [path.join(root, 'packages/desktop'), 'pdfjs-dist'],
]
// Il manuale incluso usa il tema di VitePress, ma non il resto dei suoi pacchetti (strumenti di compilazione)
const WITHOUT_DEPENDENCIES = [[path.join(root, 'packages/manual'), 'vitepress']]

// Caratteri e disegni copiati nel progetto
const ASSETS = `- Lora: Copyright 2011 The Lora Project Authors (https://github.com/cyrealtype/Lora-Cyrillic),
  with Reserved Font Name "Lora". SIL Open Font License 1.1 (https://openfontlicense.org).
- EB Garamond: Copyright 2017 The EB Garamond Project Authors (https://github.com/octaviopardo/EBGaramond12).
  SIL Open Font License 1.1 (https://openfontlicense.org).
- Inter (manual): Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter).
  SIL Open Font License 1.1 (https://openfontlicense.org).
- Chess Merida, by Armando Hernandez Marroquin: released by its author as freeware.
- Chess Cases, by Matthieu Leschemelle: distributed as freeware.
- The Good Companions (GC2004D), by David L. Brown: distributed as freeware.
  The three chess fonts come without a licence text: the GNU GPL of MTC Books does not apply to them.
- MindTheCheck and MindTheCheck Staunton chess pieces, by Massimo Quagliani
  (MindTheCheck, https://www.mindthecheck.com):
  CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).
- Cburnett chess pieces, by Colin M.L. Burnett: included in chessground, see below.`

function readJson(file) { return JSON.parse(readFileSync(file, 'utf8')) }

/** Cartella di un pacchetto visto da un altro: risale le cartelle node_modules, come fa Node */
function locate(from, name) {
  for (let dir = from; ; dir = path.dirname(dir)) {
    try { return realpathSync(path.join(dir, 'node_modules', name)) } catch { /* più in alto */ }
    if (dir === path.dirname(dir)) return null
  }
}

const packages = new Map()
function add(from, name, follow) {
  const dir = locate(from, name)
  if (!dir) throw new Error(`Pacchetto non trovato: ${name} (da ${from})`)
  const info = readJson(path.join(dir, 'package.json'))
  const id = `${info.name} ${info.version}`
  if (packages.has(id)) return
  const texts = readdirSync(dir).filter(f => /^(licen[sc]e|copying|notice)/i.test(f) && !/\.(js|ts|json)$/i.test(f))
    .map(f => readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n').trim())
  const repo = typeof info.repository === 'string' ? info.repository : info.repository?.url
  const author = typeof info.author === 'string' ? info.author : info.author?.name
  packages.set(id, { license: typeof info.license === 'string' ? info.license : info.license?.type, texts, repo, author })
  if (follow) for (const dep of Object.keys(info.dependencies ?? {})) add(dir, dep, true)
}
START.forEach(([from, name]) => add(from, name, true))
WITHOUT_DEPENDENCIES.forEach(([from, name]) => add(from, name, false))

const unknown = [...packages].filter(([, p]) => !p.license).map(([id]) => id)
if (unknown.length) throw new Error(`Licenza non indicata: ${unknown.join(', ')}`)

const line = '='.repeat(78)
const list = [...packages].sort(([a], [b]) => a.localeCompare(b, 'en'))
const text = [
  'MTC Books - third-party components',
  '',
  'Copyright (C) 2026 Massimo Quagliani (MindTheCheck)',
  'MTC Books is free software under the GNU General Public License, version 3 or later (see LICENSE.txt).',
  'Source code: https://github.com/maxqua72/mtc-books',
  '',
  'It includes the components listed here, each under its own licence.',
  '', line, 'Fonts and drawings', line, '', ASSETS,
  '', line, `Software packages (${list.length})`, line, '',
  ...list.map(([id, p]) => `- ${id}: ${p.license}`),
  ...list.flatMap(([id, p]) => {
    const info = [p.author, p.repo?.replace(/^git\+/, '')].filter(Boolean).join(', ')
    const gpl = p.texts.some(t => t.startsWith('GNU GENERAL PUBLIC LICENSE'))
    return ['', line, `${id} (${p.license})`, info, line, '',
      gpl ? 'Text of the licence: see LICENSE.txt.' : p.texts.join('\n\n') || `The package contains no licence text. Licence stated by its authors: ${p.license}.`]
  }),
  '',
].join('\n')

mkdirSync(out, { recursive: true })
copyFileSync(path.join(root, 'LICENSE'), path.join(out, 'LICENSE.txt'))
writeFileSync(path.join(out, 'THIRD-PARTY-LICENSES.txt'), text)
console.log(`Licenze: ${list.length} pacchetti in ${path.relative(root, out)}`)
