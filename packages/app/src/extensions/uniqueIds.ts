// Plugin ProseMirror che dà un id stabile ai nodi citati dai riferimenti (diagrammi, titoli)
import { Plugin, PluginKey } from '@tiptap/pm/state'

export interface UniqueIdOptions {
  key: string                       // nome del plugin
  nodeName: string                  // tipo di nodo con l'attributo `id`
  generate: () => string
  /** id usati nelle altre sezioni: si chiede solo quando arriva contenuto da fuori (incolla, trascina) */
  idsElsewhere: () => Set<string>
}

/**
 * Assegna un id ai nodi che non ce l'hanno (nuovi o di libri precedenti) e rigenera quello dei duplicati
 * (copia e incolla). Tagliare e incollare conserva l'id, quindi i riferimenti restano validi.
 * L'assegnazione resta fuori dalla cronologia: Ctrl+Z non deve toglierla.
 */
export function uniqueIdPlugin({ key, nodeName, generate, idsElsewhere }: UniqueIdOptions): Plugin {
  return new Plugin({
    key: new PluginKey(key),
    appendTransaction: (transactions, _oldState, newState) => {
      if (!transactions.some(tr => tr.docChanged)) return null

      // Il confronto con le altre sezioni serve solo quando arriva contenuto da fuori
      const incoming = transactions.some(tr => ['paste', 'drop'].includes(tr.getMeta('uiEvent')))
      let elsewhere: Set<string> | null = null
      const usedElsewhere = (id: string) => incoming && (elsewhere ??= idsElsewhere()).has(id)

      const seen = new Set<string>()
      const tr = newState.tr
      let modified = false

      newState.doc.descendants((node, pos) => {
        if (node.type.name !== nodeName) return
        const id = node.attrs.id as string | null
        if (!id || seen.has(id) || usedElsewhere(id)) {
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, id: generate() })
          modified = true
        } else {
          seen.add(id)
        }
      })

      return modified ? tr.setMeta('addToHistory', false) : null
    },
  })
}

/** Un id letto dall'HTML è valido solo se corto e fatto di lettere, cifre, _ e - */
export const parseIdAttr = (value: string | null): string | null =>
  value && /^[\w-]{1,80}$/.test(value) ? value : null
