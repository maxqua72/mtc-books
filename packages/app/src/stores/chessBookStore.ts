// Store del libro: metadati, sezioni, sezione attiva, numerazione e sezioni generate, salvataggio locale. Vedi docs/architettura.md
import { defineStore } from 'pinia'
import { ref, computed, nextTick, watch } from 'vue'
import { bookLanguage, btIn, uiLanguage } from '../i18n'
import { db, putAsset, getAsset, saveFullStateToIndexedDB } from '../db'
import { createEmptyCover, normalizeCover } from '../utils/cover'
import { extractTreeIds } from '../utils/html'
import { newUuid, randomToken } from '../utils/ids'
import { sanitizeTrees, sanitizeSectionIndex } from '../utils/sanitize'
import { isContentSection, isCoverSection, isGeneratedSection, orderSections, withNewSection } from '../utils/sectionOrder'
import type { BoardShape } from '../utils/shapes'
import { useChessTreeStore, type ChessTree } from './chessTreeStore'
import { defaultMetadata, savedMetadata, type BookMetadata, type SaveStatus, type SectionIndexItem, type SectionType } from './book/types'
import { useCover } from './book/useCover'
import { useFileState } from './book/useFileState'
import { useReferenceIndex } from './book/useReferenceIndex'
import { withHeadingIds } from '../utils/headingNumbering'
import { useGeneratedToc } from './book/useGeneratedToc'
import { useGeneratedSections } from './book/useGeneratedSections'
import { parseMtcBook, buildMtcBook, type BookAsset, peekMtcBook } from './book/mtcbookIO'
import { scanChapter } from './book/sectionScan'
import { platform } from '../platform'

// I tipi restano importabili anche da qui
export type { SectionType, PageFormat, SaveStatus, SectionIndexItem, BookMetadata } from './book/types'

/**
 * Store del libro: stato di base, navigazione tra le sezioni e persistenza.
 * La logica specializzata sta in ./book/: copertina, numerazione diagrammi, indice,
 * stato della copia su disco, I/O del pacchetto .mtcbook.
 */
export const useChessBookStore = defineStore('chessBook', () => {
    // Sezioni già passate da sanitizeTrees: al ritorno non si ripete la ricostruzione
    const sanitizedSections = new Set<string>()

    // --- Scacchiera e segnali verso l'editor ---
    const activeFen = ref('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    const insertSignal = ref(0)
    const diagramPreview = ref(false)            // mouse su «Inserisci Diagramma»: l'editor mostra dove finirà
    // Anteprima di una divisione: id della mossa dopo cui andrà il diagramma (il riquadro lo disegna il blocco albero)
    const diagramPreviewSplitAt = ref<string | null>(null)
    const activeShapes = ref<BoardShape[]>([])   // frecce da copiare nel prossimo diagramma inserito
    const exportServerChapterSignal = ref(0)
    const exportServerFullBookSignal = ref(0)

    const isBookLoaded = ref(false)
    const saveStatus = ref<SaveStatus>('saved')
    const savedLocallyAt = ref<number | null>(null)   // ultima scrittura riuscita della copia interna (IndexedDB)

    // --- Struttura del libro ---
    const metadata = ref<BookMetadata>(defaultMetadata())
    // I testi stampati (bt) seguono la lingua del libro aperto
    watch(() => metadata.value.language, code => { bookLanguage.value = code ?? 'it' }, { immediate: true, flush: 'sync' })
    const sectionIndex = ref<SectionIndexItem[]>([])
    const activeSectionId = ref<string | null>(null)
    // HTML della sola sezione aperta nell'editor
    const activeSectionHtml = ref<string>('')
    // "Disco virtuale": JSON grezzo di ogni sezione, analizzato solo all'apertura. Chiave: id sezione.
    const zippedSectionsCache = ref<Record<string, string>>({})

    // --- Moduli specializzati ---
    const cover = useCover({ sectionIndex, activeSectionId, zippedSectionsCache, metadata })
    const fileState = useFileState({ metadata, sectionIndex, zippedSectionsCache })
    const scanSources = {
        activeSectionId, activeSectionHtml, zippedSectionsCache,
        activeTrees: computed(() => useChessTreeStore().trees),
    }
    const { diagramLabels, diagramList, headingLabels, headingList, solutionPlaces, unresolvedRefs } = useReferenceIndex(sectionIndex, scanSources, metadata)
    const generatedTocHtml = useGeneratedToc(sectionIndex, scanSources, metadata)
    const { bookTrees, generatedHtml } = useGeneratedSections(sectionIndex, scanSources)

    // --- Getter ---
    const activeSectionInfo = computed(() =>
        sectionIndex.value.find(s => s.id === activeSectionId.value) || null
    )

    const currentChapterNumber = computed(() => {
        if (!activeSectionId.value) return 1
        // Solo i capitoli reali: copertina e indice non contano
        const chapters = sectionIndex.value.filter(s => s.type === 'chapter')
        const currentIndex = chapters.findIndex(s => s.id === activeSectionId.value)
        return currentIndex !== -1 ? currentIndex + 1 : 1
    })

    const peekBookFile = (buffer: ArrayBuffer | Blob) => peekMtcBook(buffer)

    /** id dei diagrammi presenti nei capitoli diversi da quello attivo (usa le analisi già in cache) */
    function diagramIdsOutsideActive(): Set<string> {
        const ids = new Set<string>()
        for (const s of sectionIndex.value) {
            if (!isContentSection(s.type) || s.id === activeSectionId.value) continue
            for (const d of scanChapter(s.id, scanSources).diagrams) if (d.id) ids.add(d.id)
        }
        return ids
    }

    /** id dei titoli presenti nelle sezioni diverse da quella attiva (per non duplicarli incollando) */
    function headingIdsOutsideActive(): Set<string> {
        const ids = new Set<string>()
        for (const s of sectionIndex.value) {
            if (!isContentSection(s.type) || s.id === activeSectionId.value) continue
            for (const h of scanChapter(s.id, scanSources).headings) if (h.id) ids.add(h.id)
        }
        return ids
    }

    // --- Azioni semplici (segnali) ---
    const updateActiveFen = (fen: string) => { activeFen.value = fen }
    const updateActiveShapes = (shapes: BoardShape[]) => { activeShapes.value = shapes }
    const triggerInsertDiagram = () => { insertSignal.value++ }
    const triggerServerChapterPdfExport = () => { exportServerChapterSignal.value++ }
    const triggerServerFullBookPdfExport = () => { exportServerFullBookSignal.value++ }

    // --- Cache della sezione attiva ---
    function syncActiveSectionToCache(opts: { html?: string; prune?: boolean } = {}) {
        const id = activeSectionId.value
        if (!id) return

        // Indice e sezioni generate: contenuto calcolato, non entra mai nella cache
        if (activeSectionInfo.value?.type === 'index' || isGeneratedSection(activeSectionInfo.value?.type)) return

        // Copertina e quarta di copertina non hanno HTML né partite: si salva il loro modello
        if (isCoverSection(activeSectionInfo.value?.type)) {
            if (cover.coverModel.value) {
                zippedSectionsCache.value[id] = JSON.stringify({
                    id, html: '', trees: [], cover: cover.coverModel.value
                })
            }
            return
        }

        const treeStore = useChessTreeStore()
        const html = opts.html ?? activeSectionHtml.value

        let trees = treeStore.trees
        if (opts.prune) {
            // copia filtrata, NON modifica lo store
            const used = new Set(extractTreeIds(html))
            trees = trees.filter(t => used.has(t.id))
        }
        zippedSectionsCache.value[id] = JSON.stringify({ id, html, trees })
    }

    /**
     * Cambia la sezione attiva gestendo la memoria (apertura lazy).
     * @param nextSectionId sezione da caricare
     * @param currentEditorContent HTML aggiornato dell'editor, per congelare la sezione in uscita
     */
    async function changeActiveSection(nextSectionId: string, currentEditorContent?: string) {
        const chessTreeStore = useChessTreeStore()

        if (activeSectionId.value && currentEditorContent !== undefined) {
            syncActiveSectionToCache({ html: currentEditorContent, prune: true })
        }

        const nextType = sectionIndex.value.find(s => s.id === nextSectionId)?.type
        const cachedData = zippedSectionsCache.value[nextSectionId]
        let nextHtml = ''
        let nextTrees: ChessTree[] = []
        let nextCover: unknown = null

        if (cachedData) {
            try {
                const parsed = JSON.parse(cachedData)
                nextHtml = parsed.html || ''
                nextTrees = sanitizedSections.has(nextSectionId)
                    ? (Array.isArray(parsed.trees) ? parsed.trees : [])
                    : sanitizeTrees(parsed.trees)
                sanitizedSections.add(nextSectionId)
                nextCover = parsed.cover ?? null
            } catch (e) {
                console.error('Errore nel parsing della sezione:', e)
            }
        }

        // Prima partite e copertina negli store, poi la sezione attiva (che fa ripartire l'editor)
        const isCover = isCoverSection(nextType)
        chessTreeStore.setChapterTrees(isCover ? [] : nextTrees)
        cover.coverModel.value = isCover ? normalizeCover(nextCover) : null

        activeSectionId.value = nextSectionId
        activeSectionHtml.value = nextHtml

        if (isCover) void cover.refreshCoverImageUrl()
        else cover.clearCoverImageUrl()
    }

    /** Crea una nuova sezione al suo posto: copertina in testa, poi indice, un capitolo dopo gli altri,
     *  una sezione senza numero in fondo alle sezioni iniziali (place 'front') o finali ('back') */
    function createNewSection(title: string, type: SectionType = 'chapter', place: 'front' | 'back' = 'front') {
        const id = `sec-${randomToken()}`
        sectionIndex.value = withNewSection(sectionIndex.value, { id, type, title }, place)
        zippedSectionsCache.value[id] = JSON.stringify(
            isCoverSection(type)
                ? { id, html: '', trees: [], cover: createEmptyCover() }
                : { id, html: '' }
        )
        return id
    }

    /** Testo del primo Titolo 1 (h2) del capitolo; '' se manca. Per i capitoli non aperti legge la cache. */
    function firstHeadingTitle(sectionId: string): string {
        return scanChapter(sectionId, scanSources).headings.find(h => h.level === '1')?.text ?? ''
    }

    /** Porta il nome del capitolo al testo del titolo, se il collegamento è attivo. Un titolo vuoto non cancella il nome. */
    function applyHeadingTitle(sectionId: string, headingText: string) {
        const item = sectionIndex.value.find(s => s.id === sectionId)
        if (!item || !isContentSection(item.type) || item.syncTitle === false) return
        const title = headingText.replace(/\s+/g, ' ').trim().slice(0, 200)
        if (title && item.title !== title) item.title = title
    }

    /** Opzione del capitolo: il nome segue (true) o no (false) il primo titolo. Riattivandola, il nome si riallinea subito. */
    function setSyncTitle(sectionId: string, value: boolean) {
        const item = sectionIndex.value.find(s => s.id === sectionId)
        if (!item || !isContentSection(item.type) || fileState.isLocked.value) return
        if (value) {
            delete item.syncTitle
            applyHeadingTitle(sectionId, firstHeadingTitle(sectionId))
        } else {
            item.syncTitle = false
        }
    }

    // --- Persistenza locale (IndexedDB) ---

    /** Salva tutto in IndexedDB. Con refreshDirty ricalcola anche lo stato della copia su disco. */
    async function persistToIndexedDB(opts: { refreshDirty?: boolean } = {}) {
        syncActiveSectionToCache()   // niente prune: l'autosave non cancella mai alberi
        if (opts.refreshDirty) fileState.refreshFileDirty()
        await saveFullStateToIndexedDB(
            metadata.value,
            sectionIndex.value,
            activeSectionId.value,
            zippedSectionsCache.value,
            cover.collectAssetIds(),
            fileState.fileDirty.value
        )
    }

    /** Ripristina la sessione da IndexedDB al ricaricamento della pagina */
    async function restoreFromIndexedDB(): Promise<boolean> {
        try {
            const savedState = await db.bookState.get('current_book')
            if (!savedState) return false
            fileState.setLocked(true)   // dopo un ricaricamento si riparte in sola lettura

            metadata.value = { ...defaultMetadata(), ...savedState.metadata }
            sectionIndex.value = orderSections(sanitizeSectionIndex(savedState.sectionIndex))

            // Si mantiene la stringa JSON integra ({ id, html, trees })
            zippedSectionsCache.value = {}
            for (const sec of await db.sections.toArray()) zippedSectionsCache.value[sec.id] = withHeadingIds(sec.json, () => newUuid('h'))
            sanitizedSections.clear()

            // Stato della copia su disco: se non era noto (dati vecchi) lo si considera non aggiornato
            fileState.resetFileBaseline(savedState.dirtyVsFile ?? true)

            const sectionToOpen = savedState.activeSectionId || sectionIndex.value[0]?.id
            if (sectionToOpen) await changeActiveSection(sectionToOpen)

            isBookLoaded.value = true
            return true
        } catch (error) {
            console.error('Errore nel ripristino da IndexedDB:', error)
            return false
        }
    }

    // --- Nuovo libro e file .mtcbook ---

    async function startNewBook(title: string, author: string) {
        platform.files.forgetCurrentFile?.()
        fileState.setLocked(false)   // un libro nuovo è subito modificabile
        // Azzera tutto PRIMA: con activeSectionId null changeActiveSection non congela nulla
        activeSectionId.value = null
        activeSectionHtml.value = ''
        zippedSectionsCache.value = {}
        sectionIndex.value = []
        useChessTreeStore().setChapterTrees([])

        // Un libro nuovo nasce nella lingua dell'interfaccia; l'italiano non si scrive (è il valore predefinito)
        const language = uiLanguage.value
        metadata.value = { ...defaultMetadata(), title, author, ...(language !== 'it' ? { language } : {}) }

        const firstId = createNewSection(btIn(language, 'book.section.chapter', { n: 1 }), 'chapter')
        await changeActiveSection(firstId)
        isBookLoaded.value = true
        fileState.resetFileBaseline(true)   // mai salvato su file
        await persistToIndexedDB()
    }

    /** Apre un file .mtcbook: legge subito metadati e indice, i capitoli restano congelati nella cache */
    async function loadMtcBook(fileBuffer: ArrayBuffer | Blob) {
        const pkg = await parseMtcBook(fileBuffer)   // se il file non è valido si lancia qui, prima di toccare lo stato
        platform.files.forgetCurrentFile?.()

        fileState.setLocked(true)   // un libro aperto da file è in sola lettura finché non si sblocca
        useChessTreeStore().setChapterTrees([])

        metadata.value = pkg.metadata
        // Libri salvati con l'indice in fondo: si apre con l'indice dopo la copertina
        sectionIndex.value = orderSections(pkg.sectionIndex)
        zippedSectionsCache.value = pkg.sections
        sanitizedSections.clear()

        for (const a of pkg.assets) await putAsset({ id: a.id, blob: a.blob, type: a.type, name: a.id })

        if (sectionIndex.value.length > 0) {
            await changeActiveSection(sectionIndex.value[0].id)
            await nextTick()
        }
        isBookLoaded.value = true

        // La copia di lavoro in IndexedDB diventa questo libro (altrimenti F5 riaprirebbe quello precedente)
        syncActiveSectionToCache()
        fileState.resetFileBaseline(false)
        await persistToIndexedDB()
    }

    /**
     * Prepara il .mtcbook dello stato attuale. `currentEditorContent` = HTML dell'editor attivo.
     * Revisione e date cambiano nel libro aperto solo chiamando `markSaved`, a scrittura riuscita.
     */
    async function exportMtcBook(currentEditorContent: string): Promise<{ blob: Blob; markSaved: () => void }> {
        syncActiveSectionToCache({ html: currentEditorContent, prune: true })
        const saved = savedMetadata(metadata.value, platform.capabilities.nativeFiles ? 'desktop' : 'web')

        const assets: BookAsset[] = []
        for (const id of cover.collectAssetIds()) {
            const asset = await getAsset(id)
            if (asset) assets.push({ id, blob: asset.blob, type: asset.type })
        }

        const blob = await buildMtcBook({
            metadata: saved,
            sectionIndex: sectionIndex.value,
            sections: zippedSectionsCache.value,
            assets
        })

        const markSaved = () => {
            const { updatedAt, revision, savedAt, savedBy } = saved
            metadata.value = { ...metadata.value, updatedAt, revision, savedAt, savedBy }
        }
        return { blob, markSaved }
    }

    return {
        // Scacchiera e segnali
        activeFen, insertSignal, diagramPreview, diagramPreviewSplitAt, activeShapes,
        updateActiveFen, updateActiveShapes, triggerInsertDiagram,
        exportServerChapterSignal, exportServerFullBookSignal,
        triggerServerChapterPdfExport, triggerServerFullBookPdfExport,

        // Struttura del libro
        isBookLoaded, metadata, sectionIndex, activeSectionId, activeSectionHtml, zippedSectionsCache,
        activeSectionInfo, currentChapterNumber, generatedTocHtml, generatedHtml, bookTrees, diagramIdsOutsideActive,
        diagramLabels, diagramList, headingLabels, headingList, solutionPlaces, unresolvedRefs, headingIdsOutsideActive,

        // Operazioni
        changeActiveSection, createNewSection, syncActiveSectionToCache,
        applyHeadingTitle, setSyncTitle,
        startNewBook, loadMtcBook, exportMtcBook,

        // Salvataggio e ripristino
        saveStatus, savedLocallyAt, persistToIndexedDB, restoreFromIndexedDB,
        isLocked: fileState.isLocked, fileDirty: fileState.fileDirty,
        setLocked: fileState.setLocked, markFileSaved: fileState.markFileSaved,
        refreshFileDirty: fileState.refreshFileDirty, peekBookFile,

        // Copertina
        coverModel: cover.coverModel, coverImageUrl: cover.coverImageUrl,
        setCoverImage: cover.setCoverImage, removeCoverImage: cover.removeCoverImage,
        buildCoverHtml: cover.buildCoverHtml, collectAssetIds: cover.collectAssetIds,
    }
})
