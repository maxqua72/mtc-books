// Aspetto della scacchiera grande (colori e famiglia di pezzi), salvato nelle impostazioni locali
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSetting, putSetting } from '../db'
import { BOARD_THEMES, type BoardThemeId } from '../utils/boardThemes'
import '../assets/pieces/mindthecheck.css'
import '../assets/pieces/mindthecheck-staunton.css'

// cburnett è quella di Chessground; le altre stanno in assets/pieces, e il loro CSS vale quando la pagina ha
// data-pieces con il loro id. I nomi sono nomi propri: non si traducono.
export const PIECE_SETS = [
  { id: 'cburnett', name: 'Cburnett' },
  { id: 'mindthecheck', name: 'MindTheCheck' },
  { id: 'mindthecheck-staunton', name: 'MindTheCheck Staunton' },
] as const
export type PieceSetId = (typeof PIECE_SETS)[number]['id']

const SETTING_ID = 'board'

const isPieceSetId = (value: unknown): value is PieceSetId => PIECE_SETS.some(p => p.id === value)
const isBoardThemeId = (value: unknown): value is BoardThemeId => BOARD_THEMES.some(b => b.id === value)

/**
 * Colori e pezzi della scacchiera. Come il tema si salvano solo su questo dispositivo: non fanno parte del libro
 * e non cambiano i diagrammi stampati, che usano il font Chess Merida.
 */
export const useBoardStore = defineStore('board', () => {
  const pieces = ref<PieceSetId>('cburnett')
  const colors = ref<BoardThemeId>('wood')

  const apply = () => { document.documentElement.dataset.pieces = pieces.value }

  /** Da chiamare all'avvio, prima di montare l'app. Non lancia mai: in caso di errore resta l'aspetto predefinito. */
  async function init() {
    try {
      const raw = await getSetting(SETTING_ID)
      const saved = raw && typeof raw === 'object' ? raw as { pieces?: unknown; colors?: unknown } : {}
      if (isPieceSetId(saved.pieces)) pieces.value = saved.pieces
      if (isBoardThemeId(saved.colors)) colors.value = saved.colors
    } catch (e) {
      console.error('[board] Impossibile leggere le impostazioni:', e)
    }
    apply()
  }

  async function save() {
    try {
      await putSetting(SETTING_ID, { version: 1, pieces: pieces.value, colors: colors.value })
    } catch (e) {
      console.error('[board] Impossibile salvare le impostazioni:', e)
    }
  }

  async function setPieces(id: PieceSetId) {
    pieces.value = id
    apply()
    await save()
  }

  async function setColors(id: BoardThemeId) {
    colors.value = id
    await save()
  }

  return { pieces, colors, init, setPieces, setColors }
})
