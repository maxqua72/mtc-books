// Evidenzia nel documento il testo trovato da «Cerca» (decorazioni: il documento non cambia e nulla finisce nel file).
// Le occorrenze le calcola useBookSearch e le passa con setSearchHighlight; qui si disegnano e si seguono le modifiche.
import { Extension, type Editor } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

export interface SearchHighlightState {
  ranges: { from: number; to: number }[]
  current: number   // indice in ranges dell'occorrenza attuale, -1 se nessuna
}

export const searchHighlightKey = new PluginKey<DecorationSet>('searchHighlight')

const build = (doc: Parameters<typeof DecorationSet.create>[0], s: SearchHighlightState) =>
  DecorationSet.create(doc, s.ranges
    .filter((r) => r.from < r.to && r.to <= doc.content.size)
    .map((r, i) => Decoration.inline(r.from, r.to, { class: i === s.current ? 'search-match search-match-current' : 'search-match' })))

/** Sostituisce le evidenziazioni (lista vuota: le toglie). Non entra nella cronologia di Annulla. */
export function setSearchHighlight(editor: Editor, s: SearchHighlightState) {
  editor.view.dispatch(editor.state.tr.setMeta(searchHighlightKey, s).setMeta('addToHistory', false))
}

export const SearchHighlight = Extension.create({
  name: 'searchHighlight',

  addProseMirrorPlugins() {
    return [
      new Plugin<DecorationSet>({
        key: searchHighlightKey,
        state: {
          init: () => DecorationSet.empty,
          apply(tr, old) {
            const next = tr.getMeta(searchHighlightKey) as SearchHighlightState | undefined
            if (next) return build(tr.doc, next)
            // Mentre si scrive le evidenziazioni seguono il testo; la ricerca poi le ricalcola
            return tr.docChanged ? old.map(tr.mapping, tr.doc) : old
          },
        },
        props: {
          decorations(state) {
            return searchHighlightKey.getState(state)
          },
        },
      }),
    ]
  },
})
