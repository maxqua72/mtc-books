// Rigenera gli screenshot del manuale fotografando la vera app desktop con un libro di esempio.
// Prerequisiti: pnpm --filter @mtc/app build, poi in packages/desktop: node scripts/copy-assets.mjs && pnpm exec tsup
// Avvio: pnpm --filter @mtc/manual screenshots (italiano e inglese); una lingua sola: node scripts/capture.mjs --lang=en
// Usa una cartella dati temporanea: i libri e i profili motore dell'utente non vengono toccati.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { _electron as electron } from 'playwright'
import { labels } from './labels.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const desktopDir = path.resolve(here, '../../desktop')
// Lingua dell'interfaccia (e quindi del libro nuovo): gli screenshot inglesi vanno in screenshots/en
const LANG = process.argv.find((a) => a.startsWith('--lang='))?.slice(7) ?? 'it'
const T = labels(LANG)
const outDir = path.resolve(here, LANG === 'it' ? '../public/screenshots' : `../public/screenshots/${LANG}`)
const debugDir = process.env.MANUAL_DEBUG_DIR
const userData = mkdtempSync(path.join(tmpdir(), 'mtc-manual-'))
mkdirSync(outDir, { recursive: true })

// Testi scritti nel libro di prova, nella lingua degli screenshot
const TEXT = {
  it: {
    event: 'Parigi', black: 'Duca di Brunswick e Conte Isouard', passive: 'Una scelta passiva.', solid: 'era più solida.',
    bookTitle: 'Le partite immortali', author: 'Autore di esempio', heading: 'La partita dell’Opera',
    intro: 'Parigi, 1858: Paul Morphy gioca in un palco del teatro dell’Opera e mostra quanto valgano sviluppo rapido e iniziativa.',
    keyPoint: 'Il punto chiave',
    movesText: 'Il punto chiave arriva con 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1: il Bianco sacrifica materiale, poi Qb8+ e Rd8# chiudono la partita.',
    dictated: 'Dopo uno Empoli quattro Empoli 5 2 cavallo Firenze tre il nero gioca cavallo Como sei poi alfiere Bologna 5 e infine a Rocco corto',
    dictatedEnd: 'Rocco corto', caption: 'La posizione finale: matto', exercise: 'Esercizio',
    task1: 'Trova la mossa migliore.', task2: 'Come continua il Bianco?', manualPage: 'Diagrammi', search: 'promozione',
    find: 'Bianco', replaceWith: 'Nero',
    boxTitle: 'Ricorda', boxText: 'Chi è in vantaggio di sviluppo deve aprire il gioco prima che l’avversario completi lo schieramento.',
    solution: ': la Donna dà scacco in b8 e la Torre chiude con il matto in d8.',
  },
  en: {
    event: 'Paris', black: 'Duke of Brunswick and Count Isouard', passive: 'A passive choice.', solid: 'was more solid.',
    bookTitle: 'The Immortal Games', author: 'Sample Author', heading: 'The Opera Game',
    intro: 'Paris, 1858: Paul Morphy plays in a box at the Opera and shows the value of quick development and initiative.',
    keyPoint: 'The key moment',
    movesText: 'The key moment comes with 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1: White gives up material, then Qb8+ and Rd8# end the game.',
    dictated: 'After one echo four echo five two knight foxtrot three Black plays knight charlie six then bishop bravo five and finally castles kingside',
    dictatedEnd: 'castles kingside', caption: 'The final position: mate', exercise: 'Exercise',
    task1: 'Find the best move.', task2: 'How does White continue?', manualPage: 'Diagrams', search: 'promotion',
    find: 'White', replaceWith: 'Black',
    boxTitle: 'Remember', boxText: 'If you are ahead in development, open the position before your opponent finishes developing.',
    solution: ': the Queen checks on b8 and the Rook mates on d8.',
  },
}[LANG]
// Testo da cercare alla lettera dentro un'espressione regolare
const re = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const PGN = `[Event "${TEXT.event}"]
[White "Morphy, Paul"]
[Black "${TEXT.black}"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 {${TEXT.passive}} 4. dxe5 Bxf3 5. Qxf3 dxe5
6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 (9... Qc7 {${TEXT.solid}}) 10. Nxb5 cxb5
11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7
16. Qb8+ Nxb8 17. Rd8# 1-0`

const failures = []
let page

const step = async (name, run) => {
  try {
    await run()
    console.log(`ok   ${name}`)
  } catch (error) {
    failures.push(name)
    console.error(`FAIL ${name}: ${String(error?.message ?? error).split('\n')[0]}`)
    if (debugDir) await page.screenshot({ path: path.join(debugDir, `fail-${name}.png`) }).catch(() => {})
    await page.keyboard.press('Escape').catch(() => {})
  }
}

const shot = (name, target = page) => target.screenshot({ path: path.join(outDir, `${name}.png`), animations: 'disabled' })
const button = (name) => page.getByRole('button', { name, exact: false }).first()
const left = () => page.locator('aside').first()
const right = () => page.locator('aside.th-right')
const tab = async (name) => { await right().getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(200) }
const settle = () => page.waitForTimeout(400)
// Finestra alta per i pannelli che altrimenti scorrono
const resize = async (height) => {
  await app.evaluate(({ BrowserWindow }, h) => BrowserWindow.getAllWindows()[0].setContentSize(1440, h), height)
  await page.waitForTimeout(500)
}
const clip = async (name, box) => page.screenshot({ path: path.join(outDir, `${name}.png`), clip: box })
// Le mosse sono disegnate con le figurine: si cercano per posizione, non per testo
const moves = () => page.locator('.chess-tree-block-container').first().locator('.chess-move-item')
const QB3 = 12, BXB5 = 21

const app = await electron.launch({
  executablePath: createRequire(path.join(desktopDir, 'package.json'))('electron'),
  args: ['.', '--dist', '--no-sandbox', '--force-device-scale-factor=2', `--lang=${LANG}`, `--user-data-dir=${userData}`],
  cwd: desktopDir,
  // Su Linux (workflow degli screenshot) Chromium prende la lingua dall'ambiente, non da --lang
  env: { ...process.env, LANG: LANG === 'it' ? 'it_IT.UTF-8' : 'en_GB.UTF-8', LANGUAGE: LANG },
})

try {
  const actual = await app.evaluate(({ app: a }) => a.getPath('userData'))
  if (path.resolve(actual) !== path.resolve(userData)) throw new Error(`Cartella dati inattesa: ${actual}`)

  page = await app.firstWindow()
  page.on('dialog', (d) => { console.log(`dialogo: ${d.message().slice(0, 90)}`); void d.accept() })
  await page.waitForLoadState('domcontentloaded')
  await page.getByRole('button', { name: T('welcome.create') }).waitFor()
  await settle()

  await step('schermata-iniziale', () => clip('schermata-iniziale', { x: 0, y: 0, width: 1440, height: 800 }))

  await step('nuovo-libro', async () => {
    await button(T('welcome.create')).click()
    await settle()
    await clip('nuovo-libro', { x: 0, y: 0, width: 1440, height: 800 })
    await page.getByPlaceholder(T('welcome.titlePlaceholder')).fill(TEXT.bookTitle)
    await page.getByPlaceholder(T('welcome.authorPlaceholder')).fill(TEXT.author)
    await button(T('welcome.start')).click()
    await page.locator('.ProseMirror').first().waitFor()
    // Primo libro: parte il tour di benvenuto, che coprirebbe le altre schermate
    await page.locator('.driver-popover').waitFor({ timeout: 5000 })
    await page.keyboard.press('Escape')
    await page.locator('.driver-popover').waitFor({ state: 'detached' })
    await settle()
  })

  await step('testo', async () => {
    const editor = page.locator('.ProseMirror').first()
    await editor.click()
    await page.keyboard.press('Control+A')
    await page.keyboard.type(TEXT.heading)
    await page.getByRole('button', { name: T('toolbar.styles') }).click()
    await page.getByRole('menuitem', { name: T('toolbar.heading1') }).click()
    await page.keyboard.press('End')
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: T('toolbar.styles') }).click()
    await page.getByRole('menuitem', { name: T('toolbar.normal') }).click()
    await page.keyboard.type(TEXT.intro)
    await page.keyboard.press('Enter')
    await settle()
  })

  await step('mosse-nel-testo', async () => {
    await page.keyboard.type(TEXT.movesText)
    await page.waitForTimeout(600)
    await shot('mosse-nel-testo', page.locator('.ProseMirror p').filter({ hasText: TEXT.keyPoint }))
    await page.keyboard.press('Enter')
    await settle()
  })

  await step('converti-mosse', async () => {
    const text = TEXT.dictated
    await page.keyboard.type(text)
    // Finestra stretta: il pulsante può stare fra gli «Altri strumenti»
    const more = page.getByRole('button', { name: T('toolbar.more'), exact: true })
    if (await more.isVisible()) await more.click()
    await button(T('toolbar.convert')).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await settle()
    await shot('converti-mosse', dialog)
    await dialog.getByRole('button', { name: T('common.cancel'), exact: true }).click()
    const less = page.getByRole('button', { name: T('toolbar.less'), exact: true })
    if (await less.isVisible()) await less.click()
    // Toglie la frase: il paragrafo resta vuoto, con il cursore, come prima di questo passo
    await page.locator('.ProseMirror p').filter({ hasText: TEXT.dictatedEnd }).click({ clickCount: 3 })
    await page.keyboard.press('Backspace')
    await settle()
  })

  await step('import-pgn', async () => {
    await tab(T('console.tab.pgn'))
    await right().locator('textarea').fill(PGN)
    await settle()
    await resize(1290)
    await shot('import-pgn', right())
    await resize(900)
    await button(T('pgnPanel.import')).click()
    await page.locator('.chess-tree-block-container').first().waitFor()
    // L'esito compare in un avviso in basso che resta 10 secondi: coprirebbe le schermate successive
    await page.getByRole('button', { name: T('notice.close') }).click()
    await settle()
  })

  await step('diagramma', async () => {
    const block = page.locator('.chess-tree-block-container').first()
    await moves().last().click()
    await settle()
    await button(T('console.insertDiagram')).click()
    const diagram = page.locator('.chess-diagram-container').first()
    await diagram.waitFor()
    await settle()
    const card = diagram.locator('.diagram-card')
    await card.hover()
    await diagram.locator('.diagram-caption').click()
    await page.keyboard.type(TEXT.caption)
    await page.keyboard.press('Enter')
    await settle()
    await card.hover()
    await page.waitForTimeout(400)
    const box = await card.boundingBox()
    await clip('diagramma', { x: box.x - 70, y: box.y - 16, width: box.width + 220, height: box.height + 32 })
  })

  // Finestra «Stile del diagramma» del diagramma appena inserito
  await step('stile-diagramma', async () => {
    const diagram = page.locator('.chess-diagram-container').first()
    await diagram.locator('.board-wrapper').hover()
    await diagram.getByRole('button', { name: new RegExp(`^${re(T('diagramStyle.title'))}`) }).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await dialog.getByLabel(T('style.numberPosition')).selectOption('top')
    // Finestra alta: la finestra di stile mostra tutte le opzioni senza scorrere
    await resize(1250)
    await settle()
    await shot('stile-diagramma', dialog)
    await resize(900)
    await dialog.getByRole('button', { name: T('diagramStyle.reset') }).click()
    await dialog.getByRole('button', { name: T('common.close'), exact: true }).last().click()
    await settle()
  })

  await step('area-lavoro', async () => {
    await tab(T('console.tab.fen')) // l'importazione PGN aperta mostra un segnaposto nel documento
    await moves().nth(BXB5).click()
    await settle()
    await page.mouse.move(5, 5)
    await settle()
    await shot('area-lavoro')
  })

  await step('albero-mosse', async () => {
    const block = page.locator('.chess-tree-block-container').first()
    await block.hover()
    await settle()
    await shot('albero-mosse', block)
  })

  await step('simboli', async () => {
    await tab(T('console.tab.nags'))
    await resize(1150)
    await shot('simboli', right())
  })

  await step('fen', async () => {
    await tab(T('console.tab.fen'))
    await shot('console-fen', right())
  })

  await step('editor-scacchiera', async () => {
    await button(T('status.unlink')).click()
    await settle()
    await button(T('fen.editor')).click()
    await settle()
    await resize(1020)
    await shot('editor-scacchiera', right())
    await button(T('common.cancel')).click()
    await resize(900)
  })

  // Barra «Cerca e sostituisci» con la riga di sostituzione, sopra il testo del capitolo
  await step('cerca', async () => {
    await page.locator('.ProseMirror').first().click({ position: { x: 5, y: 5 } })
    await page.keyboard.press('Control+h')
    const bar = page.getByRole('search')
    await bar.locator('input[type=search]').fill(TEXT.find)
    await bar.locator('input[type=text]').fill(TEXT.replaceWith)
    await bar.locator('input[type=search]').press('Enter')
    await settle()
    await page.mouse.move(5, 5)
    const frame = await page.locator('.th-frame').boundingBox()
    await clip('cerca', { x: frame.x, y: frame.y, width: frame.width, height: 420 })
    await bar.locator('input[type=search]').press('Escape')
    await settle()
  })

  // Menu «Inserisci riferimento» sulla scheda «Soluzione di…», poi il diagramma con il rimando alla soluzione
  await step('riferimenti', async () => {
    await page.locator('.ProseMirror > p').last().click()
    await page.keyboard.press('Control+End')
    await page.keyboard.press('Enter')
    const more = page.getByRole('button', { name: T('toolbar.more'), exact: true })
    if (await more.isVisible()) await more.click()
    await page.getByRole('button', { name: T('toolbar.insertRef'), exact: true }).click()
    const menu = page.getByRole('menu')
    await menu.getByRole('button', { name: T('ref.kind.solution'), exact: true }).click()
    await settle()
    await shot('riferimenti', menu)
    await menu.getByRole('menuitem').first().click()
    await page.keyboard.type(TEXT.solution)
    const less = page.getByRole('button', { name: T('toolbar.less'), exact: true })
    if (await less.isVisible()) await less.click()
    await settle()
    const card = page.locator('.chess-diagram-container').first().locator('.diagram-card')
    await card.scrollIntoViewIfNeeded()
    await page.mouse.move(5, 5)
    await settle()
    const box = await card.boundingBox()
    await clip('esercizio-soluzione', { x: box.x - 70, y: box.y - 16, width: box.width + 220, height: box.height + 32 })
  })

  await step('proprieta', async () => {
    await page.getByRole('button', { name: T('organizer.properties') }).click()
    await settle()
    await shot('proprieta-libro')
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('tab', { name: T('props.tab.diagrams') }).click()
    // Finestra alta: la scheda mostra numerazione, tratto e coordinate senza scorrere
    await resize(1400)
    await settle()
    await shot('proprieta-diagrammi', dialog)
    await resize(900)
    await button(T('props.saveClose')).click()
    await settle()
  })

  await step('impostazioni', async () => {
    await page.getByRole('button', { name: new RegExp(`^${re(T('settings.title'))}`) }).click()
    await settle()
    await shot('impostazioni')
    // Scheda «Aspetto» intera: temi, colori e pezzi della scacchiera
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('tab', { name: T('settings.tab.theme'), exact: true }).click()
    await resize(2000)
    await shot('impostazioni-aspetto', dialog)
    await resize(900)
    await page.keyboard.press('Escape')
    await settle()
  })

  await step('copertina', async () => {
    await left().getByRole('button', { name: T('organizer.cover') }).click()
    await settle()
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 900; c.height = 1270
      const x = c.getContext('2d')
      const g = x.createLinearGradient(0, 0, 0, 1270)
      g.addColorStop(0, '#1f2d3d'); g.addColorStop(1, '#6b7f8f')
      x.fillStyle = g; x.fillRect(0, 0, 900, 1270)
      for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) if ((r + f) % 2) {
        x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(90 + f * 90, 450 + r * 90, 90, 90)
      }
      return c.toDataURL('image/png').split(',')[1]
    })
    await page.locator('input[type=file][accept*="image/png"]').setInputFiles({
      name: 'sfondo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64'),
    })
    await page.getByText(T('cover.changeImage')).waitFor()
    await button(T('cover.addText')).click()
    await settle()
    const text = page.getByText(T.book('book.cover.newText'), { exact: true }).last()
    await text.dblclick()
    await page.keyboard.press('Control+A')
    await page.keyboard.type(TEXT.bookTitle)
    await page.keyboard.press('Escape')
    await settle()
    await page.locator(`main input[aria-label="${T('cover.colour')}"]`).fill('#ffffff')
    await page.locator('main input[max="300"]').fill('40')
    await page.keyboard.press('Tab')
    await settle()
    await resize(1240)
    await shot('copertina', page.locator('main'))
    await resize(900)
  })

  await step('indice', async () => {
    // Il nome comprende il glifo dell'icona; «Rinomina voce indice» è minuscolo e resta escluso
    await left().getByRole('button', { name: new RegExp(`${re(T('organizer.index'))}$`) }).click()
    await settle()
    await shot('indice', page.locator('main'))
  })

  await step('sezioni', async () => {
    await left().getByRole('button', { name: T('organizer.newChapter') }).click()
    await settle()
    await left().getByText(TEXT.heading).first().click()
    await settle()
    await left().getByText(TEXT.heading).first().hover()
    await settle()
    await shot('sezioni', left())
  })

  await step('menu-file', async () => {
    await left().getByText(TEXT.heading).first().click()
    await settle()
    await page.getByRole('button', { name: T('save.choose') }).click()
    await settle()
    const width = page.viewportSize()?.width ?? await page.evaluate(() => innerWidth)
    await page.screenshot({ path: path.join(outDir, 'menu-salva.png'), clip: { x: width - 560, y: 0, width: 560, height: 170 } })
    await page.getByRole('button', { name: T('save.choose') }).click()
    await page.locator('header [aria-haspopup="true"]').first().click()
    await settle()
    // Il menu ha anche «Esporta in PGN…» sotto le due voci del PDF
    await page.screenshot({ path: path.join(outDir, 'menu-esporta.png'), clip: { x: width - 620, y: 0, width: 620, height: 250 } })
    await page.mouse.click(700, 500)
    await settle()
  })

  // Finestra «Esporta in PGN» sul capitolo aperto
  await step('esportazione-pgn', async () => {
    await page.getByRole('button', { name: T('export.choose') }).click()
    await settle()
    await page.getByText(T('export.pgn')).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await settle()
    await shot('esportazione-pgn', dialog)
    await page.keyboard.press('Escape')
    await settle()
  })

  await step('motore', async () => {
    await tab(T('console.tab.engine'))
    await button(T('engine.search')).click()
    await right().getByRole('button', { name: T('engine.add'), exact: true }).first().click({ timeout: 20000 })
    const toggle = right().getByRole('switch')
    await toggle.waitFor({ timeout: 20000 })
    if ((await toggle.getAttribute('aria-checked')) !== 'true') await toggle.click()
    await moves().nth(QB3).click()
    await right().getByText(new RegExp(re(T('engine.depthOf', { depth: '0' })).replace('0', '\\d'))).waitFor({ timeout: 30000 })
    await page.waitForTimeout(4000)
    // Finestra alta quanto serve per tutta la colonna, senza spazio vuoto sotto la console
    const needed = await right().evaluate((el) => Math.ceil(el.getBoundingClientRect().top + el.scrollHeight))
    await resize(Math.min(1700, needed))
    await shot('motore', right())
    await resize(900)
  })

  // In fondo al capitolo, dopo le altre schermate dell'editor: una tabella di esercizi con due diagrammi di cella
  await step('tabella', async () => {
    // I diagrammi di cella prendono la posizione della mossa selezionata: dopo 11...Cbd7 muove il Bianco
    await moves().nth(BXB5 + 1).click()
    await settle()
    await page.locator('.ProseMirror > p').last().click()
    await page.keyboard.press('Control+End')
    await page.keyboard.press('Enter')
    const more = page.getByRole('button', { name: T('toolbar.more'), exact: true })
    if (await more.isVisible()) await more.click()
    await page.getByRole('button', { name: T('table.menu'), exact: true }).click()
    await page.getByLabel(T('table.size', { rows: T('table.rows', { n: 1 }), cols: T('table.cols', { n: 2 }) })).click()
    const less = page.getByRole('button', { name: T('toolbar.less'), exact: true })
    if (await less.isVisible()) await less.click()
    const table = page.locator('.ProseMirror table').last()
    const cells = table.locator('td')
    for (const [i, title] of [[0, `${TEXT.exercise} 1`], [1, `${TEXT.exercise} 2`]]) {
      await cells.nth(i).click()
      await page.keyboard.type(title)
      await page.keyboard.press('Enter')
      await button(T('console.insertDiagram')).click()
      await settle()
      await page.keyboard.type(i === 0 ? TEXT.task1 : TEXT.task2)
    }
    await cells.nth(0).locator('p').first().click()
    await page.mouse.move(5, 5)
    // Tabella al centro dell'editor: in fondo la coprirebbe la barra di scorrimento orizzontale
    await table.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await settle()
    const box = await table.boundingBox()
    await clip('tabella', { x: box.x - 16, y: box.y - 16, width: box.width + 32, height: box.height + 32 })
  })

  // Un riquadro dopo l'introduzione del capitolo, poi il menu «Riquadro» con il cursore dentro
  await step('riquadro', async () => {
    const intro = page.locator('.ProseMirror > p').first()
    await intro.scrollIntoViewIfNeeded()
    await intro.click()
    const openMenu = async () => {
      const more = page.getByRole('button', { name: T('toolbar.more'), exact: true })
      if (await more.isVisible()) await more.click()
      await page.getByRole('button', { name: T('box.menu'), exact: true }).click()
      await settle()
    }
    await openMenu()
    const menu = page.getByRole('menu')
    await menu.getByRole('button', { name: T('box.look.bar'), exact: true }).click()
    await menu.getByRole('button', { name: T('box.color.sage'), exact: true }).click()
    await menu.getByRole('menuitem', { name: T('box.insert') }).click()
    await page.keyboard.type(TEXT.boxTitle)
    await page.keyboard.press('Enter')
    await page.keyboard.type(TEXT.boxText)
    const box = page.locator('.ProseMirror .text-box').first()
    // Cursore altrove: il paragrafo in cui si scrive ha un segno che nel libro non c'è
    await page.locator('.ProseMirror p').filter({ hasText: TEXT.keyPoint }).click()
    await page.mouse.move(5, 5)
    await intro.scrollIntoViewIfNeeded()
    await settle()
    const from = await intro.boundingBox()
    const to = await box.boundingBox()
    await clip('riquadro', { x: from.x - 16, y: from.y - 12, width: from.width + 32, height: to.y + to.height - from.y + 28 })
    await box.locator('p').last().click()
    await openMenu()
    await page.mouse.move(5, 5)
    await settle()
    await shot('menu-riquadro', menu)
    await page.keyboard.press('Escape')
  })

  // Prova del manuale nella finestra vera, con la CSP vera
  await step('manuale', async () => {
    const opened = app.waitForEvent('window')
    await page.getByRole('button', { name: T('header.manual') }).click()
    const manual = await opened
    await manual.setViewportSize({ width: 1100, height: 760 }).catch(() => {})
    const problems = []
    manual.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
    manual.on('pageerror', (e) => problems.push(String(e)))
    await manual.waitForLoadState('load')
    await manual.waitForTimeout(1500)
    if (debugDir) await manual.screenshot({ path: path.join(debugDir, 'manuale-home.png') })
    await manual.locator('.VPSidebar').waitFor({ timeout: 15000 })
    await manual.locator('.VPSidebar').getByRole('link', { name: TEXT.manualPage }).click({ timeout: 10000 })
    await manual.getByRole('heading', { name: TEXT.manualPage, level: 1 }).waitFor({ timeout: 15000 })
    await manual.locator('.VPNavBarSearch button').first().click({ timeout: 10000 })
    await manual.getByRole('searchbox').or(manual.locator('input[type=search], .search-input')).first().fill(TEXT.search)
    await manual.waitForTimeout(1500)
    console.log(`manuale: url ${manual.url()}, errori console ${problems.length}`)
    problems.slice(0, 10).forEach((p) => console.log(`  ${p}`))
    if (debugDir) await manual.screenshot({ path: path.join(debugDir, 'manuale-ricerca.png') })
    if (problems.length) throw new Error(`errori nella console del manuale: ${problems.length}`)
  })
} finally {
  await app.close().catch(() => {})
  rmSync(userData, { recursive: true, force: true })
}

if (debugDir) writeFileSync(path.join(debugDir, 'esito.txt'), failures.join('\n') || 'tutto ok')
if (failures.length) {
  console.error(`Passi non riusciti: ${failures.join(', ')}`)
  process.exitCode = 1
}
