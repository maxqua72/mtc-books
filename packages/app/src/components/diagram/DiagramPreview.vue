<template>
  <!-- Anteprima dello stile: stessa struttura e stesse classi di ChessDiagramNode, senza editor -->
  <div class="diagram-preview" :style="{ paddingLeft: reserve.left + 'px', paddingRight: reserve.right + 'px' }">
    <div class="chess-diagram-container" :class="[classes, { 'has-number-title': !!title }]">
      <div class="diagram-card" :style="{ '--diagram-size': sizePx + 'px' }">
        <div v-if="title" class="diagram-number-title">{{ title }}</div>
        <div class="board-wrapper">
          <div v-if="badge" class="diagram-number-badge"><div class="badge-text">{{ badge }}</div></div>
          <div v-if="diagramStyle.turnShow" class="turn-indicator" :class="turn"></div>
          <pre class="chess-pure-text">{{ board }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { fenToBoardString } from '../../utils/chessFormatter'
import { diagramStyleClasses, type DiagramStyle } from '../../utils/diagramStyle'
import { sideReservePx } from '../../utils/diagramSizes'

// Posizione predefinita dell'anteprima (muove il Bianco)
const SAMPLE_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3'

const props = withDefaults(defineProps<{
  diagramStyle: DiagramStyle
  label?: string
  fen?: string
  flipped?: boolean
  sizePx?: number
  /** false nelle sezioni senza numero: niente numero nell'anteprima */
  numbered?: boolean
}>(), { label: '1.1', fen: SAMPLE_FEN, flipped: false, sizePx: 14, numbered: true })

const turn = computed<'white' | 'black'>(() => props.fen.trim().split(/\s+/)[1] === 'b' ? 'black' : 'white')
const label = computed(() => props.numbered && props.diagramStyle.numbered ? props.label : '')
const badge = computed(() => props.diagramStyle.numberPosition !== 'top' ? label.value : '')
const title = computed(() => props.diagramStyle.numberPosition === 'top' && label.value
  ? `${props.diagramStyle.numberPrefix} ${label.value}`.trim() : '')
const classes = computed(() => diagramStyleClasses(props.diagramStyle, turn.value, props.flipped))
const board = computed(() => fenToBoardString(props.fen, props.flipped, { coordinates: props.diagramStyle.coordinates }))
const reserve = computed(() => sideReservePx(props.sizePx, badge.value, props.diagramStyle))
</script>

<style scoped>
.diagram-preview {
  display: flex;
  justify-content: center;
  background: #ffffff;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  padding-top: 4px;
  padding-bottom: 4px;
  font-family: Lora, Georgia, serif;
  font-size: 11pt;
  color: #171717;
}
.diagram-preview :deep(.chess-diagram-container) {
  margin: 0 !important;
}
</style>
