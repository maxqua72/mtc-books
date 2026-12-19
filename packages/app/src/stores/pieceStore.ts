// Famiglia di pezzi della scacchiera grande (anche editor e promozione), salvata nelle impostazioni locali
import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSetting, putSetting } from '../db'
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

const SETTING_ID = 'pieces'

const isPieceSetId = (value: unknown): value is PieceSetId => PIECE_SETS.some(p => p.id === value)

/**
 * Pezzi della scacchiera. Come il tema si salvano solo su questo dispositivo: non fanno parte del libro e non
 * cambiano i diagrammi stampati, che usano il font Chess Merida.
 */
export const usePieceStore = defineStore('pieces', () => {
  const pieces = ref<PieceSetId>('cburnett')

  const apply = () => { document.documentElement.dataset.pieces = pieces.value }

  /** Da chiamare all'avvio, prima di montare l'app. Non lancia mai: in caso di errore restano i pezzi predefiniti. */
  async function init() {
    try {
      const raw = await getSetting(SETTING_ID)
      const saved = raw && typeof raw === 'object' ? (raw as { pieces?: unknown }).pieces : null
      if (isPieceSetId(saved)) pieces.value = saved
    } catch (e) {
      console.error('[pieces] Impossibile leggere le impostazioni:', e)
    }
    apply()
  }

  async function setPieces(id: PieceSetId) {
    if (!isPieceSetId(id)) return
    pieces.value = id
    apply()
    try {
      await putSetting(SETTING_ID, { version: 1, pieces: id })
    } catch (e) {
      console.error('[pieces] Impossibile salvare le impostazioni:', e)
    }
  }

  return { pieces, init, setPieces }
})
