<template>
  <!-- Diagramma di cella: senza numero né didascalia, largo quanto la cella (book-typography.css) -->
  <node-view-wrapper class="cell-diagram" :class="turnClasses" data-type="cell-diagram">
    <div class="diagram-card">
      <div class="board-wrapper" contenteditable="false">
        <div v-if="turnShown" class="turn-indicator" :class="activeColor"
          :title="activeColor === 'white' ? 'Mossa al Bianco' : 'Mossa al Nero'"></div>

        <DiagramActionsMenu v-if="!store.isLocked" variant="cell" :flipped="flipped" :turn-shown="turnShown"
          @flip="toggleFlip" @turn="toggleTurnShown" @load-on-board="loadOnBoard"
          @paragraph="insertParagraph" @remove="deleteNode" />

        <pre class="chess-pure-text">{{ boardString }}</pre>

        <ShapesOverlay :shapes="node.attrs.shapes" :flipped="flipped" />
      </div>
    </div>
  </node-view-wrapper>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { nodeViewProps, NodeViewWrapper } from '@tiptap/vue-3'
import { useChessBookStore } from '../stores/chessBookStore'
import { useChessTreeStore } from '../stores/chessTreeStore'
import { isLegalFen } from '../utils/fen'
import { fenToBoardString } from '../utils/chessFormatter'
import { resolveDiagramStyle, turnAtTop } from '../utils/diagramStyle'
import { useInsertParagraph } from '../composables/useInsertParagraph'
import DiagramActionsMenu from './diagram/DiagramActionsMenu.vue'
import ShapesOverlay from './diagram/ShapesOverlay.vue'

const store = useChessBookStore()
const treeStore = useChessTreeStore()
const props = defineProps(nodeViewProps)

const insertParagraph = useInsertParagraph(props)

const flipped = computed(() => !!props.node.attrs.flipped)
const toggleFlip = () => props.updateAttributes({ flipped: !flipped.value })

const activeColor = computed<'white' | 'black'>(() =>
  String(props.node.attrs.fen).trim().split(/\s+/)[1] === 'b' ? 'black' : 'white')

// Il colore del segno viene dal FEN; il diagramma sceglie solo se mostrarlo.
// Forma e posizione sono quelle dello stile dei diagrammi del capitolo o del libro (senza numero: qui non c'è)
const style = computed(() => resolveDiagramStyle(store.metadata.diagramStyle, store.activeSectionInfo?.diagramStyle))
const turnShown = computed(() => props.node.attrs.turnShow ?? style.value.turnShow)
// Valore uguale a quello ereditato: non si salva (segue lo stile se cambia)
const toggleTurnShown = () => {
  const next = !turnShown.value
  props.updateAttributes({ turnShow: next === style.value.turnShow ? null : next })
}
const turnClasses = computed(() => !turnShown.value ? ['turn-hidden'] : [
  `turn-${style.value.turnSide}`,
  ...(style.value.turnShape === 'square' ? ['turn-square'] : []),
  turnAtTop(style.value.turnHeight, activeColor.value, flipped.value) ? 'turn-top' : 'turn-bottom',
])

const boardString = computed(() => fenToBoardString(props.node.attrs.fen, flipped.value))

// Come per i diagrammi del testo: posizione e orientamento sulla scacchiera, in modalità libera
const loadOnBoard = () => {
  const fen = props.node.attrs.fen as string
  if (!isLegalFen(fen)) {
    alert('La posizione di questo diagramma non è una posizione legale: impossibile caricarla.')
    return
  }
  treeStore.deactivateTree()
  treeStore.setBoardFen(fen)
  treeStore.boardFlipped = flipped.value
}
</script>
