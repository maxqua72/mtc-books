// Esportazione PDF: capitolo corrente o libro intero.
// Qui si prepara solo l'HTML: il PDF lo genera pdf-core, nell'app desktop o sul server.
import { nextTick, ref, watch, type ShallowRef } from 'vue'
import type { Editor } from '@tiptap/vue-3'
import { useChessBookStore } from '../stores/chessBookStore'
import { usePdfStore, type ExportSection } from '../stores/pdfStore'
import { treeIdsInDoc } from '../utils/editorDoc'
import type { PageLayout } from './usePageLayout'
import typographyStyles from '../assets/styles/book-typography.css?raw'
import pdfPrintStyles from '../assets/styles/pdf-print.css?raw'
import { figurinizeHtml } from '../utils/figurines'
import { addPdfLinks } from '../utils/pdfLinks'
import { capabilities } from '../platform'
import { showPdfDesktopNotice } from '../platform/pdfNotice'
import { COLUMN_GAP_MM } from '../utils/twoColumns'
import { bindingPageCss } from '../utils/binding'
import { isCoverSection, isGeneratedSection } from '../utils/sectionOrder'
import { t } from '../i18n'

type EditorRef = ShallowRef<Editor | undefined>

export function usePdfExport(editor: EditorRef, layout: PageLayout) {
  const store = useChessBookStore()
  const pdfStore = usePdfStore()

  /** true mentre il client assembla i capitoli (prima di generare il PDF) */
  const isAssembling = ref(false)
  const assemblyLabel = ref('')

  // CSS del PDF: variabili del libro + tipografia condivisa + regole di stampa
  const buildCss = (chapterIndex: number) => {
    const { top, right, bottom, left } = layout.margins.value
    const { paragraph, diagram, variation } = layout.spacing.value
    const variables = `
    :root {
      --page-margin-top: ${top}mm;
      --page-margin-right: ${right}mm;
      --page-margin-bottom: ${bottom}mm;
      --page-margin-left: ${left}mm;
      --page-width: ${layout.pageSize.value.width};
      --chapter-index: ${chapterIndex};
      --paragraph-spacing: ${paragraph}mm;
      --diagram-spacing: ${diagram}mm;
      --variation-spacing: ${variation}mm;
      --column-gap: ${COLUMN_GAP_MM}mm;
    }
  `
    // Numerazione spenta: stessa specificità delle regole di pdf-print.css ma più in basso, quindi vince
    const noNumbering = store.metadata.showNumbering ? '' : `
      .show-numbering h2::before, .show-numbering h3::before, .show-numbering h4::before,
      .book-print-container h2::before, .book-print-container h3::before, .book-print-container h4::before {
        content: none !important;
      }`

    // Il foglio di @page deve coincidere con quello delle opzioni del PDF: se è diverso, Chromium impagina
    // sul foglio di @page e poi riduce tutto al formato scelto (testo più piccolo di 11 pt, margini sbagliati).
    const { width, height } = layout.pageSize.value
    const pageRule = `@page { size: ${width} ${height}; }`
    // Fronte/retro: nelle pagine pari la rilegatura passa a destra (dopo pdf-print.css, che fissa i margini di @page)
    const bindingRule = bindingPageCss(layout.binding.value, left, right)

    // Prima la tipografia condivisa con l'editor, poi le regole di stampa (nessuna proprietà in comune)
    return `${variables}\n${typographyStyles}\n${pdfPrintStyles}\n${noNumbering}\n${pageRule}\n${bindingRule}`

  }

  // Fronte/retro: il numero di pagina va sul lato esterno, lontano dalla rilegatura
  const outerPageNumbers = () => layout.binding.value === 'duplex'

  /**
   * Riquadri nella copia per il PDF: quelli più alti di un terzo della pagina si possono dividere (si misurano
   * nell'editor, la copia non ha altezza); via il titolo vuoto e i paragrafi vuoti in fondo.
   */
  const prepareTextBoxes = (root: Element, clone: HTMLElement) => {
    const { top, bottom } = layout.margins.value
    const pageMm = parseFloat(layout.pageSize.value.height) - top - bottom
    const limit = (pageMm / 3) * (96 / 25.4)
    const originals = root.querySelectorAll<HTMLElement>('.text-box')
    clone.querySelectorAll<HTMLElement>('.text-box').forEach((box, i) => {
      if ((originals[i]?.offsetHeight ?? 0) > limit) box.classList.add('is-long')
      const title = box.querySelector(':scope > .text-box-title')
      if (title && !title.textContent?.trim()) title.remove()
      while (box.childElementCount > 1 && box.lastElementChild?.tagName === 'P' && !box.lastElementChild.textContent?.trim()) {
        box.lastElementChild.remove()
      }
    })
  }

  /**
   * HTML reale del DOM dell'editor (con i componenti Vue già espansi), ripulito dall'interfaccia di lavoro.
   * Il numero di capitolo non si imposta qui: lo applica pdf-core con `--chapter-index` sulla sezione.
   */
  const captureEditorHtml = (): string | null => {
    const root = editor.value?.view.dom ?? document.querySelector('.tiptap')
    if (!root) return null

    const clone = root.cloneNode(true) as HTMLElement
    prepareTextBoxes(root, clone)
    // Comandi dell'editor e riquadri di anteprima (PGN o diagramma da inserire): non fanno parte del libro
    clone.querySelectorAll('.block-header, .diagram-actions-menu, .pgn-insert-marker').forEach(el => el.remove())
    // Tabelle: via la selezione di celle e di nodi dell'editor (velo e contorno non vanno stampati)
    clone.querySelectorAll('.selectedCell, .ProseMirror-selectednode').forEach(el => {
      el.classList.remove('selectedCell', 'ProseMirror-selectednode')
    })
    // Evidenziazioni di «Cerca»: si toglie l'involucro, il testo resta
    clone.querySelectorAll('.search-match').forEach(el => el.replaceWith(...Array.from(el.childNodes)))
    clone.querySelectorAll('.search-comment-current').forEach(el => el.classList.remove('search-comment-current'))
    // Didascalie vuote dei diagrammi: nel PDF lascerebbero una riga bianca sotto la scacchiera
    clone.querySelectorAll('.diagram-caption').forEach(el => {
      if (!el.textContent?.trim() && !el.querySelector('img')) el.remove()
    })
    // Riquadri commento vuoti (es. quello della mossa attiva): nel PDF forzerebbero un a-capo
    clone.querySelectorAll('.move-comment-box').forEach(el => {
      if (!el.textContent?.trim()) el.remove()
    })
    // Paragrafi vuoti in fondo alla sezione (es. quello dopo un diagramma): se non stanno nella pagina
    // ne aprono una nuova, bianca ma numerata
    while (clone.lastElementChild?.tagName === 'P' && !clone.lastElementChild.textContent?.trim()
      && !clone.lastElementChild.querySelector('img, span[data-type]')) {
      clone.lastElementChild.remove()
    }
    // Riferimenti, «Soluzione di…» e rimandi alle soluzioni: collegamenti cliccabili nel PDF
    addPdfLinks(clone)
    // Qui passano capitoli e sezioni senza numero: copertina e indice hanno un HTML proprio e restano a colonna unica.
    // Una sezione senza numero esportata da sola non ha la classe della sezione del libro: la porta con sé.
    if (store.activeSectionInfo?.type === 'text') return `<div class="is-structural-page">${clone.innerHTML}</div>`
    return layout.twoColumns.value ? `<div class="book-columns">${clone.innerHTML}</div>` : clone.innerHTML
  }

  // Dopo changeActiveSection i watcher hanno già fatto setContent: si attende che i blocchi albero attesi siano nel DOM
  const waitForSectionRender = async (timeoutMs = 4000) => {
    const raf = () => new Promise<void>(r => requestAnimationFrame(() => r()))
    await nextTick()

    const start = performance.now()
    while (performance.now() - start < timeoutMs) {
      const ed = editor.value
      const expected = ed ? treeIdsInDoc(ed.state.doc).length : 0
      const rendered = ed ? ed.view.dom.querySelectorAll('.chess-tree-block-container').length : 0
      if (expected === rendered) break
      await raf()
    }

    await document.fonts.ready   // i font Merida/Cases devono essere pronti per la misura del DOM
    await raf()
    await raf()
  }

  /** Capitolo attivo (o copertina, se è quella aperta) */
  const exportChapter = async () => {
    if (!capabilities.localPdf && !capabilities.cloudPdf) { showPdfDesktopNotice(); return }

    const active = store.activeSectionInfo
    if (active?.type === 'index' || active?.type === 'games' || active?.type === 'players') {
      alert(t('pdf.indexesOnlyBook'))
      return
    }
    const pageSize = store.metadata.pageFormat || 'a4'

    // Legenda dei simboli: HTML generato, senza numero come le altre sezioni senza numero
    if (active && isGeneratedSection(active.type)) {
      try {
        await pdfStore.exportCurrentChapter({
          htmlContent: `<div class="is-structural-page">${figurinizeHtml(store.generatedHtml(active))}</div>`,
          customCss: buildCss(1),
          title: active.title,
          chapterNumber: 1,
          pageSize,
          outerPageNumbers: outerPageNumbers()
        })
      } catch {
        alert(t('pdf.sectionError'))
      }
      return
    }

    if (isCoverSection(store.activeSectionInfo?.type)) {
      try {
        store.syncActiveSectionToCache()
        
        await pdfStore.exportCurrentChapter({
          htmlContent: await store.buildCoverHtml(store.activeSectionId!),
          customCss: buildCss(1),
          title: store.activeSectionInfo?.title || t('pdf.fileCover'),
          chapterNumber: 1,
          pageSize
        })
      } catch {
        alert(t('pdf.coverError'))
      }
      return
    }

    if (!editor.value) return
    const htmlContent = captureEditorHtml()
    if (htmlContent === null) {
      alert(t('pdf.noEditor'))
      return
    }

    const chapterNumber = store.currentChapterNumber
    try {
      await pdfStore.exportCurrentChapter({
        htmlContent,
        customCss: buildCss(chapterNumber),
        title: store.activeSectionInfo?.title || t('pdf.fileChapter'),
        chapterNumber,
        pageSize,
        outerPageNumbers: outerPageNumbers()
      })
    } catch {
      alert(t('pdf.chapterError'))
    }
  }

  /** Libro intero: si apre ogni capitolo nell'editor per catturarne il DOM reale, poi si torna dov'era l'utente */
  const exportBook = async () => {

    if (!capabilities.localPdf && !capabilities.cloudPdf) { showPdfDesktopNotice(); return }
    
    if (isAssembling.value) return   // evita due export concorrenti (doppio click)
    if (store.sectionIndex.length === 0) {
      alert(t('pdf.noChapters'))
      return
    }

    const orphans = store.unresolvedRefs.length
    if (orphans > 0 && !confirm(
      t('pdf.orphans', { n: orphans })
    )) return

    isAssembling.value = true
    const originalSectionId = store.activeSectionId
    let restored = false

    const restoreOriginalSection = async () => {
      if (restored) return
      restored = true
      if (originalSectionId && store.activeSectionId !== originalSectionId) {
        await store.changeActiveSection(originalSectionId)
        await nextTick()
      }
    }

    try {
      // CONGELA il capitolo attivo (editor -> store -> cache, con html e alberi):
      // senza questo passaggio le modifiche recenti andrebbero perse al ripristino finale
      window.dispatchEvent(new CustomEvent('request-editor-sync'))
      if (store.activeSectionInfo?.type !== 'index') store.syncActiveSectionToCache()

      const sections: ExportSection[] = []
      let chapterCounter = 0

      for (const section of store.sectionIndex) {
        assemblyLabel.value = t('pdf.progressSection', { i: store.sectionIndex.indexOf(section) + 1, total: store.sectionIndex.length, title: section.title })
        if (section.type === 'chapter') chapterCounter++

        let html = ''
        if (section.type === 'index') {
          html = figurinizeHtml(store.generatedTocHtml)
        } else if (isGeneratedSection(section.type)) {
          html = figurinizeHtml(store.generatedHtml(section))
        } else if (isCoverSection(section.type)) {
          html = await store.buildCoverHtml(section.id)
        } else {
          if (store.activeSectionId !== section.id) await store.changeActiveSection(section.id)
          await waitForSectionRender()
          html = captureEditorHtml() ?? ''
        }

        sections.push({ id: section.id, title: section.title, type: section.type, chapterNumber: chapterCounter, html })
      }

      // Si riporta l'utente dov'era PRIMA di generare il PDF (che può essere lungo)
      await restoreOriginalSection()

      await pdfStore.exportFullBook({
        sections,
        customCss: buildCss(1),
        bookTitle: store.metadata.title || t('pdf.fileBook'),
        pageSize: store.metadata.pageFormat || 'a4',
        outerPageNumbers: outerPageNumbers()
      })
    } catch (err) {
      console.error('Errore esportazione libro:', err)
      alert(t('pdf.bookError'))
    } finally {
      await restoreOriginalSection()   // se qualcosa è fallito a metà, ripristina comunque
      isAssembling.value = false
      assemblyLabel.value = ''
    }
  }

  // Segnali dall'header
  watch(() => store.exportServerChapterSignal, () => { void exportChapter() })
  watch(() => store.exportServerFullBookSignal, () => { void exportBook() })

  return { isAssembling, assemblyLabel }
}