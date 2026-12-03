// Simboli di annotazione PGN (NAG): quali offre l'interfaccia e come si scrivono nel testo.
// Per aggiungerne uno basta una riga qui: console, rendering e PDF lo seguono.
// Si usano caratteri ASCII dove possibile; ∞ □ ∆ ∇ vanno verificati nel PDF (font Lora + fallback di Chromium).
import { bt, t, type BookKey, type UiKey } from '../i18n'

// I significati sono testi tradotti: «nag.<codice>» nell'interfaccia, «book.nag.<codice>» nella legenda del libro
export interface NagDef { code: number; symbol: string }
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
      { code: 7, symbol: '□' },
    ],
  },
  {
    id: 'eval', exclusive: true,
    items: [
      { code: 10, symbol: '=' },
      { code: 13, symbol: '∞' },
      { code: 14, symbol: '+=' },
      { code: 15, symbol: '=+' },
      { code: 16, symbol: '+/-' },
      { code: 17, symbol: '-/+' },
      { code: 18, symbol: '+-' },
      { code: 19, symbol: '-+' },
      { code: 20, symbol: '+--' },
      { code: 21, symbol: '--+' },
    ],
  },
  {
    id: 'other', exclusive: false,
    items: [
      { code: 140, symbol: '∆' },
      { code: 141, symbol: '∇' },
      { code: 146, symbol: 'N' },
    ],
  },
]

/** Significato di un simbolo nell'interfaccia (palette) */
export const nagLabel = (code: number) => t(`nag.${code}` as UiKey)
/** Significato di un simbolo nella legenda del libro, nella lingua del libro */
export const nagBookLabel = (code: number) => bt(`book.nag.${code}` as BookKey)
export const nagGroupTitle = (id: NagGroup['id']) => t(`nag.group.${id}` as UiKey)
export const nagBookGroupTitle = (id: NagGroup['id']) => bt(`book.nag.group.${id}` as BookKey)

const GROUP_BY_CODE = new Map<number, NagGroup>()
NAG_GROUPS.forEach(g => g.items.forEach(i => GROUP_BY_CODE.set(i.code, g)))

/** Aggiunge o toglie un NAG. Nei gruppi esclusivi il nuovo sostituisce quello precedente. */
export const toggleNagInList = (nags: number[], code: number): number[] => {
  if (nags.includes(code)) return nags.filter(n => n !== code)
  const group = GROUP_BY_CODE.get(code)
  const base = group?.exclusive
    ? nags.filter(n => !group.items.some(i => i.code === n))
    : nags
  return [...base, code]
}

/** Testo da mostrare dopo la mossa ("!?", " +=", "!! +-"...). I NAG sconosciuti (da PGN) non si mostrano. */
export const nagsToText = (nags?: number[]): string => {
  if (!nags?.length) return ''
  const parts: string[] = []
  let hasQuality = false
  for (const g of NAG_GROUPS) {
    const symbols = g.items.filter(i => nags.includes(i.code)).map(i => i.symbol)
    if (!symbols.length) continue
    if (g.id === 'quality') hasQuality = true
    parts.push(symbols.join(g.id === 'quality' ? '' : ' '))
  }
  if (!parts.length) return ''
  // il simbolo di qualità va attaccato alla mossa; gli altri ne sono staccati
  return (hasQuality ? '' : ' ') + parts.join(' ')
}
