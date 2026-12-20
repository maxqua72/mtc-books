// Colori della scacchiera grande, gli stessi di Openings Repertoire, e stile con cui si disegnano
import { FRAMES, type FrameId } from './boardFrames'

export interface BoardTheme {
  id: string
  light: string
  dark: string
  /** Velo sull'ultima mossa; senza, quello di Chessground */
  last?: string
  frame?: FrameId
  /** Filo chiaro attorno ai pezzi neri, dove la casa scura è quasi nera */
  halo?: boolean
}

export const BOARD_THEMES = [
  { id: 'wood', light: '#f0d9b5', dark: '#b58863' },
  { id: 'terracotta', light: '#f6e8dc', dark: '#c28a6c', last: 'rgba(231, 192, 76, 0.58)' },
  { id: 'cherry', light: '#efe1c9', dark: '#c97344', last: 'rgba(219, 194, 60, 0.62)', frame: 'maple' },
  { id: 'queens-gambit', light: '#efcf98', dark: '#57504a', last: 'rgba(207, 149, 18, 0.5)', frame: 'inlay', halo: true },
  { id: 'green', light: '#f3e6d2', dark: '#638b7b', last: 'rgba(227, 185, 80, 0.6)' },
  { id: 'slate', light: '#ebebe8', dark: '#92989c', last: 'rgba(230, 193, 67, 0.54)' },
  { id: 'paper', light: '#f2efeb', dark: '#aaa090', last: 'rgba(230, 207, 143, 0.7)', frame: 'paper' },
] as const satisfies readonly BoardTheme[]
export type BoardThemeId = (typeof BOARD_THEMES)[number]['id']

/** Posizione libera: verde, perché si distingua dall'albero attivo, dove le mosse si salvano nel libro */
const FREE: BoardTheme = { id: 'free', light: '#feffde', dark: '#88a668' }

/** Le 64 case; a1 è scura */
function squaresImage({ light, dark }: BoardTheme): string {
  let path = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) path += `M${x} ${y}h1v1h-1z`
  return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">' +
    `<rect width="8" height="8" fill="${light}"/><path fill="${dark}" d="${path}"/></svg>`) + '")'
}

/**
 * Colori da mostrare. La scelta vale con un albero attivo; la posizione libera resta verde, o marrone
 * quando la scelta è già un verde: i due stati devono distinguersi sempre.
 */
export function visibleTheme(id: BoardThemeId, linked: boolean): BoardTheme {
  if (linked) return BOARD_THEMES.find(b => b.id === id) ?? BOARD_THEMES[0]
  return id === 'green' ? BOARD_THEMES[0] : FREE
}

/** Classi e variabili CSS con cui ChessboardView disegna una combinazione */
export function boardLook(theme: BoardTheme) {
  const frame = theme.frame && FRAMES[theme.frame]
  const style: Record<string, string> = { '--board-squares': squaresImage(theme), '--board-light': theme.light }
  if (theme.last) style['--board-last'] = theme.last
  if (frame) {
    style['--board-frame'] = frame.image
    // lo spessore è una parte del lato delle case, il margine una parte di tutto lo spazio
    style['--board-frame-out'] = (-frame.ratio * 100).toFixed(3) + '%'
    style['--board-frame-in'] = (frame.ratio / (1 + 2 * frame.ratio) * 100).toFixed(3) + '%'
  }
  return { style, classes: { 'own-last': !!theme.last, framed: !!frame, halo: !!theme.halo } }
}
