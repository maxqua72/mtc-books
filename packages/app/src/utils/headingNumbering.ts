// Numeri dei titoli (per i riferimenti a capitoli e paragrafi) e posizione delle soluzioni degli esercizi.
// La numerazione è la stessa dell'indice generale (useGeneratedToc) e dei titoli nell'editor e nel PDF (contatori CSS):
// contano solo i capitoli; Titolo 1 = «3», Titolo 2 = «3.1», Titolo 3 = «3.1.2».

export type HeadingLevel = '1' | '2' | '3'

export interface ScannedHeading { id: string | null; level: HeadingLevel; text: string }

/** Una sezione con testo (capitolo o sezione senza numero), come la restituisce l'analisi dei capitoli */
export interface RefSection {
  sectionId: string
  type: 'chapter' | 'text'
  title: string
  headings: ScannedHeading[]
  /** «Soluzione di…» nella sezione, nell'ordine del testo, con il titolo che le precede (null = nessuno) */
  solutions: { targetId: string; headingId: string | null }[]
}

export interface HeadingLabel {
  number: string          // '' = titolo senza numero (sezione senza numero o numerazione spenta)
  title: string
  level: HeadingLevel
  sectionId: string
}

/** Dove sta la soluzione di un esercizio */
export interface SolutionPlace {
  sectionId: string
  headingId: string | null
  place: string           // «§ 5.2», oppure il titolo se non c'è numero
}

export type SectionRefFormat = 'number' | 'full'

export interface RefIndex {
  headings: Map<string, HeadingLabel>
  /** Per id del diagramma: la prima «Soluzione di…» che lo cita */
  solutions: Map<string, SolutionPlace>
}

/** Testo da mostrare per un titolo: solo il titolo se non ha numero */
const placeOf = (number: string, title: string): string => (number ? `§ ${number}` : title)

/**
 * Indice dei titoli e delle soluzioni, nell'ordine del libro.
 * `numbered` = numerazione dei titoli attiva (Proprietà del libro); `untitled` = testo per un titolo vuoto.
 */
export function buildRefIndex(sections: RefSection[], numbered: boolean, untitled: string): RefIndex {
  const headings = new Map<string, HeadingLabel>()
  const solutions = new Map<string, SolutionPlace>()
  let chapter = 0

  for (const section of sections) {
    const isChapter = section.type === 'chapter'
    if (isChapter) chapter++
    let sub = 0
    let subSub = 0
    for (const h of section.headings) {
      let number = ''
      // Stessi contatori dell'indice generale, anche quando la numerazione è spenta
      if (h.level === '2') { sub++; subSub = 0 }
      else if (h.level === '3') subSub++
      if (numbered && isChapter) {
        number = h.level === '1' ? String(chapter) : h.level === '2' ? `${chapter}.${sub}` : `${chapter}.${sub}.${subSub}`
      }
      if (h.id && !headings.has(h.id)) {
        headings.set(h.id, { number, title: h.text || untitled, level: h.level, sectionId: section.sectionId })
      }
    }

    for (const s of section.solutions) {
      if (solutions.has(s.targetId)) continue
      const heading = s.headingId ? headings.get(s.headingId) : undefined
      const place = heading
        ? placeOf(heading.number, heading.title)
        : placeOf(numbered && isChapter ? String(chapter) : '', section.title || untitled)
      solutions.set(s.targetId, { sectionId: section.sectionId, headingId: s.headingId, place })
    }
  }
  return { headings, solutions }
}

// Apertura di un titolo nell'HTML di Tiptap (h2, h3, h4) che non ha ancora l'id
const HEADING_WITHOUT_ID = /<h([234])\b((?:(?!data-heading-id)[^>])*)>/g

/**
 * Dà un id ai titoli che non ce l'hanno (libri salvati prima dei riferimenti ai titoli), così si possono citare
 * anche quelli delle sezioni mai aperte. `json` è il JSON grezzo di una sezione ({ html, trees }): se non cambia
 * nulla torna la stessa stringa.
 */
export function withHeadingIds(json: string, generate: () => string): string {
  if (!/<h[234]\b/.test(json)) return json
  try {
    const section = JSON.parse(json)
    if (typeof section?.html !== 'string') return json
    const html = section.html.replace(HEADING_WITHOUT_ID, (_m: string, level: string, attrs: string) =>
      `<h${level} data-heading-id="${generate()}"${attrs}>`)
    return html === section.html ? json : JSON.stringify({ ...section, html })
  } catch {
    return json
  }
}

/** Testo di un riferimento a un titolo: «2.1» o «2.1 Elementi tattici»; senza numero sempre il titolo */
export function headingRefText(label: HeadingLabel, format: SectionRefFormat): string {
  if (!label.number) return label.title
  return format === 'number' ? label.number : `${label.number} ${label.title}`
}
