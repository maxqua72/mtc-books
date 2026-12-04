// Collegamenti interni del PDF: riferimenti a diagrammi e titoli, «Soluzione di…» e il rimando sotto l'esercizio
// diventano <a href="#…"> verso un'ancora. Chromium li trasforma in collegamenti cliccabili del PDF.
// Si lavora sulla copia del DOM dell'editor che va al PDF (usePdfExport), non sull'editor.

/** Ancora di un diagramma o di un titolo */
export const refAnchor = (id: string) => `ref-${id}`
/** Ancora della soluzione di un esercizio (la prima «Soluzione di…» che lo cita) */
export const solutionAnchor = (diagramId: string) => `sol-${diagramId}`

/** Mette il contenuto di `el` dentro un collegamento verso `#anchor` */
function wrapInLink(el: Element, anchor: string) {
  if (el.querySelector('a')) return
  const a = el.ownerDocument.createElement('a')
  a.className = 'ref-link'
  a.setAttribute('href', `#${anchor}`)
  while (el.firstChild) a.appendChild(el.firstChild)
  el.appendChild(a)
}

/**
 * Aggiunge ancore e collegamenti a `root`. I riferimenti orfani («?») restano testo.
 * Un bersaglio che sta in un'altra sezione funziona nel PDF del libro; nel PDF del solo capitolo il clic non fa nulla.
 */
export function addPdfLinks(root: HTMLElement) {
  // Ancore. Il titolo ha un'ancora interna: il suo attributo id lo usa pdf-core per l'indice
  root.querySelectorAll<HTMLElement>('.chess-diagram-container[data-diagram-id]').forEach(el => {
    el.id = refAnchor(el.dataset.diagramId!)
  })
  root.querySelectorAll<HTMLElement>('[data-heading-id]').forEach(el => {
    const a = el.ownerDocument.createElement('a')
    a.id = refAnchor(el.dataset.headingId!)
    el.prepend(a)
  })
  const solved = new Set<string>()
  root.querySelectorAll<HTMLElement>('.solution-ref[data-target-id]').forEach(el => {
    const target = el.dataset.targetId!
    if (!solved.has(target)) {
      solved.add(target)
      el.id = solutionAnchor(target)
    }
  })

  // Collegamenti
  root.querySelectorAll<HTMLElement>('.diagram-ref[data-target-id], .section-ref[data-target-id], .solution-ref[data-target-id]')
    .forEach(el => { if (!el.classList.contains('is-broken')) wrapInLink(el, refAnchor(el.dataset.targetId!)) })
  root.querySelectorAll<HTMLElement>('.diagram-solution[data-solution-of]').forEach(el => {
    wrapInLink(el, solutionAnchor(el.dataset.solutionOf!))
  })
}
