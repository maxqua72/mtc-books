// Porta in vista il bersaglio di un riferimento (diagramma, titolo, soluzione), aprendo la sua sezione se serve
import { nextTick } from 'vue'
import type { Editor } from '@tiptap/core'
import type { Node as PMNode } from '@tiptap/pm/model'
import { useChessBookStore } from '../stores/chessBookStore'

const raf = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

const findPos = (editor: Editor, match: (node: PMNode) => boolean): number | null => {
  let found: number | null = null
  editor.state.doc.descendants((node, pos) => {
    if (found !== null) return false
    if (match(node)) {
      found = pos
      return false
    }
  })
  return found
}

/** Apre la sezione se non è quella attiva, poi scorre fino al primo nodo che soddisfa `match` e lo fa lampeggiare */
async function goToNode(editor: Editor, sectionId: string, match: (node: PMNode) => boolean) {
  const store = useChessBookStore()
  if (store.activeSectionId !== sectionId) {
    window.dispatchEvent(new CustomEvent('request-editor-sync'))
    await store.changeActiveSection(sectionId, store.activeSectionHtml)
    await nextTick()
    await raf()
    await raf()
  }

  const pos = findPos(editor, match)
  if (pos === null) return
  const dom = editor.view.nodeDOM(pos) as HTMLElement | null
  if (!dom) return

  dom.scrollIntoView({ behavior: 'smooth', block: 'center' })
  dom.classList.add('diagram-flash')
  setTimeout(() => dom.classList.remove('diagram-flash'), 1600)
}

/** Porta in vista il diagramma, cambiando capitolo se serve */
export async function goToDiagram(editor: Editor, id: string) {
  const target = useChessBookStore().diagramLabels.get(id)
  if (target) await goToNode(editor, target.sectionId, n => n.type.name === 'chessDiagram' && n.attrs.id === id)
}

/** Porta in vista un titolo (riferimento a capitolo o paragrafo) */
export async function goToHeading(editor: Editor, id: string) {
  const target = useChessBookStore().headingLabels.get(id)
  if (target) await goToNode(editor, target.sectionId, n => n.type.name === 'heading' && n.attrs.id === id)
}

/** Porta alla soluzione dell'esercizio `diagramId` (la prima «Soluzione di…» che lo cita) */
export async function goToSolution(editor: Editor, diagramId: string) {
  const place = useChessBookStore().solutionPlaces.get(diagramId)
  if (place) await goToNode(editor, place.sectionId, n => n.type.name === 'solutionRef' && n.attrs.targetId === diagramId)
}

/** Da chi non ha l'editor (i commenti delle mosse) */
export const requestGoToDiagram = (id: string) =>
  window.dispatchEvent(new CustomEvent('go-to-diagram', { detail: { id } }))

/** Da chi non ha l'editor: un titolo citato in un commento */
export const requestGoToHeading = (id: string) =>
  window.dispatchEvent(new CustomEvent('go-to-diagram', { detail: { id, kind: 'heading' } }))
