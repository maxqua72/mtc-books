// Simboli di annotazione PGN (NAG): quali offre l'interfaccia e come si scrivono nel testo.
// Per aggiungerne uno basta una riga qui, con il suo disegno in nagGlyphs.ts: console, rendering e PDF lo seguono.
// Un codice senza disegno si scrive come testo (`symbol`): sono i segni di qualità della mossa.
import { bt, t, type BookKey, type UiKey } from '../i18n'
import { NAG_GLYPHS, type NagGlyph } from './nagGlyphs'

// I significati sono testi tradotti: «nag.<codice>» nell'interfaccia, «book.nag.<codice>» nella legenda del libro
// `also`: codici con lo stesso significato (per l'altro colore, o più sfumati) che un PGN può contenere. Si mostrano con
// lo stesso simbolo e nei dati restano come sono
export interface NagDef { code: number; symbol: string; also?: number[] }
export interface NagGroup {
  id: 'quality' | 'eval' | 'other'
  exclusive: boolean   // al massimo un simbolo del gruppo per mossa
  items: NagDef[]
}

export const NAG_GROUPS: NagGroup[] = [
  {
    id: 'quality', exclusive: true,
    items: [
      { code: 1, symbol: '!' },
      { code: 2, symbol: '?' },
      { code: 3, symbol: '!!' },
      { code: 4, symbol: '??' },
      { code: 5, symbol: '!?' },
      { code: 6, symbol: '?!' },
      { code: 7, symbol: '□', also: [8] },
    ],
  },
  {
    id: 'eval', exclusive: true,
    items: [
      { code: 10, symbol: '=', also: [11, 12] },
      { code: 13, symbol: '∞' },
      { code: 14, symbol: '⩲' },
      { code: 15, symbol: '⩱' },
      { code: 16, symbol: '±' },
      { code: 17, symbol: '∓' },
      { code: 18, symbol: '+−', also: [20] },
      { code: 19, symbol: '−+', also: [21] },
    ],
  },
  {
    id: 'other', exclusive: false,
    items: [
      { code: 140, symbol: '∆' },
      { code: 141, symbol: '∇' },
      { code: 146, symbol: 'N' },
      { code: 22, symbol: '⨀', also: [23] },
      { code: 32, symbol: '↑↑', also: [30, 31, 33, 34, 35] },
      { code: 36, symbol: '↑', also: [37, 38, 39] },
      { code: 40, symbol: '→', also: [41] },
      { code: 132, symbol: '⇆', also: [130, 131, 133, 134, 135] },
      { code: 44, symbol: '=∞', also: [45, 46, 47] },
      { code: 26, symbol: '○', also: [24, 25, 27, 28, 29, 238] },
      { code: 239, symbol: '⇔', also: [149] },
      { code: 240, symbol: '⇗', also: [150] },
      { code: 241, symbol: '⊞', also: [48, 49, 50, 51, 52, 53] },
      { code: 242, symbol: '⟫', also: [54, 55, 56, 57, 58, 59] },
      { code: 243, symbol: '⟪', also: [60, 61, 62, 63, 64, 65] },
      { code: 246, symbol: '⧉', also: [151, 152] },
    ],
  },
]

/** Significato di un simbolo nell'interfaccia (palette) */
export const nagLabel = (code: number) => t(`nag.${code}` as UiKey)
/** Significato di un simbolo nella legenda del libro, nella lingua del libro */
export const nagBookLabel = (code: number) => bt(`book.nag.${code}` as BookKey)
export const nagGroupTitle = (id: NagGroup['id']) => t(`nag.group.${id}` as UiKey)
export const nagBookGroupTitle = (id: NagGroup['id']) => bt(`book.nag.group.${id}` as BookKey)

const codesOf = (item: NagDef): number[] => [item.code, ...(item.also ?? [])]

/** Il simbolo è tra quelli della mossa, anche con un codice equivalente */
export const hasNag = (nags: Iterable<number>, item: NagDef): boolean => {
  const codes = codesOf(item)
  for (const n of nags) if (codes.includes(n)) return true
  return false
}

const GROUP_BY_CODE = new Map<number, NagGroup>()
const ITEM_BY_CODE = new Map<number, NagDef>()
NAG_GROUPS.forEach(g => g.items.forEach(i => codesOf(i).forEach(c => { GROUP_BY_CODE.set(c, g); ITEM_BY_CODE.set(c, i) })))

/** Aggiunge o toglie un NAG. Nei gruppi esclusivi il nuovo sostituisce quello precedente. */
export const toggleNagInList = (nags: number[], code: number): number[] => {
  const item = ITEM_BY_CODE.get(code)
  if (item && hasNag(nags, item)) return nags.filter(n => ITEM_BY_CODE.get(n) !== item)
  if (nags.includes(code)) return nags.filter(n => n !== code)
  const group = GROUP_BY_CODE.get(code)
  const base = group?.exclusive
    ? nags.filter(n => GROUP_BY_CODE.get(n) !== group)
    : nags
  return [...base, code]
}

/** Un simbolo dopo la mossa: disegno se c'è, altrimenti testo */
export interface NagPart { code: number; text: string; glyph?: NagGlyph }

/**
 * Simboli da mostrare dopo la mossa, nell'ordine dei gruppi. I NAG sconosciuti (da PGN) non si mostrano.
 * I segni di testo («!?») vanno attaccati alla mossa; i disegni ne sono staccati.
 */
export const nagParts = (nags?: number[]): NagPart[] => {
  if (!nags?.length) return []
  return NAG_GROUPS.flatMap(g => g.items)
    .filter(i => hasNag(nags, i))
    .map(i => ({ code: i.code, text: i.symbol, glyph: NAG_GLYPHS[i.code] }))
}
