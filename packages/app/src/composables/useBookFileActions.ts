// Aprire, salvare e creare libri: dialoghi, conflitti con il file su disco, stato condiviso del salvataggio
import { ref } from 'vue'
import { bt, t, uiLocale } from '../i18n'
import { useChessBookStore } from '../stores/chessBookStore'
import { platform } from '../platform'
import type { PickedBook } from '../platform/types'
import type { BookPeek } from '../stores/book/mtcbookIO'
import { bookFileName } from '../utils/bookFileName'

export type SaveOutcome = 'saved' | 'cancelled' | 'conflict' | 'no-file' | 'unchanged' | 'error'

// Stato condiviso tra intestazione e salvataggio automatico
export const autosavePaused = ref(false) // dopo un conflitto: il file è cambiato per mano di altri
export const autosaveError = ref(false)  // l'ultimo salvataggio automatico non è riuscito

// Un salvataggio alla volta: manuale, automatico e di chiusura non si sovrappongono
let queue: Promise<unknown> = Promise.resolve()
const serialize = <T>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job, job)
  queue = run.catch(() => undefined)
  return run
}

const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString(uiLocale.value) : t('file.unknownDate'))

export function useBookFileActions() {
  const store = useChessBookStore()

  const fileName = () => bookFileName(store.metadata.title)

  const handleNewBook = async () => {
    if (!confirm(store.fileDirty
      ? t('file.newConfirmDirty')
      : t('file.newConfirm'))) return
    await store.startNewBook(bt('book.newTitle'), bt('book.defaultAuthor'))
  }

  /** Testo della conferma prima di sostituire il libro aperto (null = nessuna conferma) */
  const confirmationFor = (peek: BookPeek | null): string | null => {
    if (!store.isBookLoaded) return null
    const sameBook = !!peek?.bookId && peek.bookId === store.metadata.bookId

    if (sameBook && peek.revision < (store.metadata.revision ?? 0)) {
      return t('file.olderVersion', { fileDate: fmt(peek.savedAt), openDate: fmt(store.metadata.savedAt) })
    }
    if (sameBook && store.fileDirty) {
      return t('file.sameBookDirty')
    }
    return store.fileDirty
      ? t('file.openConfirmDirty')
      : t('file.openConfirm')
  }

  /** Carica un libro già letto (dal selettore o aperto dal sistema) */
  const openPicked = async (picked: PickedBook) => {
    const peek = await store.peekBookFile(picked.data)
    if (peek?.tooNew) { alert(t('file.tooNew')); return }

    const question = confirmationFor(peek)
    if (question && !confirm(question)) return

    try {
      await store.loadMtcBook(picked.data)
      platform.files.commitOpen?.(picked.name)
      alert(t('file.openedReadOnly', { title: store.metadata.title }))
    } catch (error) {
      console.error(error)
      alert(t('file.loadError'))
    }
  }

  /** Dopo il ripristino da IndexedDB: ricollega il libro al suo file, che nel desktop è la fonte di verità */
  const reconnectLastFile = async () => {
    try {
      const result = await platform.files.reopenLast?.()
      if (!result || result.status === 'none') return

      if (result.status === 'missing') {
        alert(t('file.missing', { name: result.name }))
        return
      }

      const { book, changed } = result
      const peek = await store.peekBookFile(book.data)
      if (peek?.tooNew) {
        platform.files.forgetCurrentFile?.()   // non va sovrascritto: si perderebbero i dati del formato nuovo
        alert(t('file.tooNewRestored', { message: t('file.tooNew') }))
        return
      }
      // Un file senza bookId (versioni precedenti) lo riceve al primo salvataggio: vale il dato del main
      if (!peek || (peek.bookId && peek.bookId !== store.metadata.bookId)) {
        platform.files.forgetCurrentFile?.()   // è un altro libro: non va mai sovrascritto con questo
        return
      }

      if (changed) {
        const reload = confirm(t('file.changedOutside', { name: book.name }))
        if (!reload) { platform.files.forgetCurrentFile?.(); return }
        await store.loadMtcBook(book.data)
      }
      platform.files.commitOpen?.(book.name)
    } catch (error) {
      console.error(error)
    }
  }

  const handleOpenFile = async () => {
    const picked = await platform.files.pickBook() // prima istruzione: resta dentro il gesto dell'utente
    if (picked) await openPicked(picked)
  }

  /** Unico percorso di salvataggio. 'auto' non mostra mai dialoghi né alert. */
  const saveToFile = (mode: 'manual' | 'auto' | 'as'): Promise<SaveOutcome> => serialize(async () => {
    window.dispatchEvent(new CustomEvent('request-editor-sync'))
    try {
      if (mode === 'auto') {
        // Si controlla qui, in coda: un salvataggio manuale appena concluso rende inutile questo
        store.syncActiveSectionToCache()
        store.refreshFileDirty()
        if (!store.fileDirty) return 'unchanged'
      }

      const { blob, markSaved } = await store.exportMtcBook(store.activeSectionHtml)
      const name = fileName()
      let outcome: SaveOutcome

      if (mode === 'auto') {
        const result = await platform.files.autosaveBook!(blob, name)
        outcome = result
        autosaveError.value = result === 'error'
      } else if (mode === 'as') {
        outcome = (await platform.files.saveBookAs!(blob, name)) ? 'saved' : 'cancelled'
      } else {
        outcome = (await platform.files.saveBook(blob, name)) ? 'saved' : 'cancelled'
      }

      if (outcome === 'saved') {
        markSaved()
        await store.markFileSaved()
      }
      return outcome
    } catch (error) {
      console.error(error)
      if (mode === 'auto') { autosaveError.value = true; return 'error' }
      alert(t('file.saveError'))
      return 'error'
    }
  })

  const handleSaveFile = () => saveToFile('manual')
  const handleSaveAs = () => saveToFile('as')

  return { handleNewBook, handleOpenFile, handleSaveFile, handleSaveAs, openPicked, reconnectLastFile, saveToFile }
}