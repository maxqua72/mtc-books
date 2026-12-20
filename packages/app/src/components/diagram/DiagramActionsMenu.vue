<template>
  <!-- Action bar a comparsa (fuori dalla scacchiera, a destra): 4 righe da 3 pulsanti.
       mousedown.prevent: il clic non sposta la selezione del browser, che l'editor rileggerebbe
       sovrascrivendo quella impostata dal pulsante (es. cursore nella didascalia) -->
  <div class="diagram-actions-menu" @mousedown.prevent>
    <template v-for="(group, gi) in groups" :key="gi">
      <div v-if="gi > 0" class="action-divider"></div>
      <button v-for="b in group" :key="b.id" v-tooltip="b.title" @click="b.run"
        class="action-btn" :class="{ active: b.active, 'delete-btn-icon': b.danger }">
        <svg v-if="b.icon.kind === 'svg'" xmlns="http://www.w3.org/2000/svg" :width="b.icon.size" :height="b.icon.size"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          :stroke-linecap="b.icon.linecap" :stroke-linejoin="b.icon.linejoin" v-html="b.icon.inner"></svg>
        <i v-else-if="b.icon.kind === 'fa'" :class="['fa-solid', b.icon.name]" style="font-size: 13px"></i>
        <span v-else style="font-size: 11px; font-weight: 700">{{ b.icon.text }}</span>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { DiagramSizeLevel } from '../../utils/diagramSizes'
import { vTooltip } from '../../directives/tooltip'
import { t } from '../../i18n'

type Align = 'left' | 'center' | 'right'

const props = withDefaults(defineProps<{
  /** cell = diagramma in una cella di tabella o in un riquadro: niente allineamento, fila e didascalia */
  variant?: 'full' | 'cell'
  sizeLevel?: DiagramSizeLevel
  /** Pulsanti della dimensione nella variant cell: nei riquadri sì, nelle tabelle no */
  showSize?: boolean
  align?: Align
  showAlign?: boolean
  flipped: boolean
  captionActive?: boolean
  /** «Affianca al diagramma precedente»: none = non disponibile, done = già affiancati */
  pairState?: 'none' | 'available' | 'done'
  /** Segno di chi muove visibile (solo variant cell, per l'interruttore «Mostra chi muove») */
  turnShown?: boolean
}>(), { variant: 'full', sizeLevel: 'medium', showSize: false, align: 'center', showAlign: false, captionActive: false, pairState: 'none', turnShown: true })

const emit = defineEmits<{
  (e: 'size', level: DiagramSizeLevel): void
  (e: 'align', value: Align): void
  (e: 'pair'): void
  (e: 'editCaption'): void
  (e: 'flip'): void
  (e: 'turn'): void
  (e: 'style'): void
  (e: 'loadOnBoard'): void
  (e: 'paragraph', where: 'before' | 'after'): void
  (e: 'remove'): void
}>()

type Icon =
  | { kind: 'svg'; size: number; inner: string; linecap?: 'round'; linejoin?: 'round' }   // inner: markup statico, scritto qui sotto
  | { kind: 'fa'; name: string }
  | { kind: 'text'; text: string }

interface MenuButton {
  id: string
  title: string
  icon: Icon
  active?: boolean
  danger?: boolean
  run: () => void
}

const sizeBtn = (level: DiagramSizeLevel, title: string, size: number, rect: string): MenuButton => ({
  id: `size-${level}`, title, active: props.sizeLevel === level, run: () => emit('size', level),
  icon: { kind: 'svg', size, inner: rect },
})

const alignBtn = (value: Align, title: string, inner: string): MenuButton => ({
  id: `align-${value}`, title, active: props.align === value, run: () => emit('align', value),
  icon: { kind: 'svg', size: 16, inner, linecap: 'round' },
})

const flipBtn = (): MenuButton => ({ id: 'flip', title: t('diagram.flip'), active: props.flipped,
  run: () => emit('flip'), icon: { kind: 'fa', name: 'fa-arrows-rotate' } })
const loadBtn = (): MenuButton => ({ id: 'load', title: t('diagram.load'), run: () => emit('loadOnBoard'),
  icon: { kind: 'fa', name: 'fa-chess-board' } })
const paragraphRow = (): MenuButton[] => [
  { id: 'p-before', title: t('diagram.paragraphBefore'), run: () => emit('paragraph', 'before'),
    icon: { kind: 'text', text: '¶↑' } },
  { id: 'p-after', title: t('diagram.paragraphAfter'), run: () => emit('paragraph', 'after'),
    icon: { kind: 'text', text: '¶↓' } },
  {
    id: 'remove', title: t('diagram.remove'), danger: true, run: () => emit('remove'),
    icon: {
      kind: 'svg', size: 16,
      inner: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />',
    },
  },
]

const sizeRow = (): MenuButton[] => [
  sizeBtn('small', t('diagram.sizeSmall'), 14, '<rect x="6" y="6" width="12" height="12" rx="1" />'),
  sizeBtn('medium', t('diagram.sizeMedium'), 16, '<rect x="4" y="4" width="16" height="16" rx="2" />'),
  sizeBtn('large', t('diagram.sizeLarge'), 18, '<rect x="2" y="2" width="20" height="20" rx="2" />'),
]

// Diagramma di cella: dimensione (solo nei riquadri); tratto, inversione, scacchiera; paragrafi ed eliminazione
const cellGroups = (): MenuButton[][] => [
  ...(props.showSize ? [sizeRow()] : []),
  [
    {
      id: 'turn', run: () => emit('turn'), active: props.turnShown,
      title: props.turnShown ? t('diagram.turnShown') : t('diagram.turnHidden'),
      icon: { kind: 'svg', size: 14, inner: '<circle cx="12" cy="12" r="8" />' },
    },
    flipBtn(),
    loadBtn(),
  ],
  paragraphRow(),
]

// Un array per riga della barra: i separatori si disegnano tra un gruppo e l'altro
const groups = computed<MenuButton[][]>(() => props.variant === 'cell' ? cellGroups() : [
  // Riga 1: dimensione
  sizeRow(),
  // Riga 2: allineamento (assente a due colonne, dove il diagramma è sempre centrato)
  ...(props.showAlign ? [[
    alignBtn('left', t('diagram.alignLeft'),
      '<rect x="3" y="3" width="8" height="8" rx="1" /><path d="M15 5h6M15 9h6M3 15h18M3 19h18" />'),
    alignBtn('center', t('diagram.alignCenter'),
      '<rect x="8" y="3" width="8" height="8" rx="1" /><path d="M3 15h18M3 19h18" />'),
    alignBtn('right', t('diagram.alignRight'),
      '<rect x="13" y="3" width="8" height="8" rx="1" /><path d="M3 5h6M3 9h6M3 15h18M3 19h18" />'),
  ]] : []),
  // Riga 2b: fila di due diagrammi con il precedente (solo se c'è un diagramma subito prima)
  ...(props.showAlign && props.pairState !== 'none' ? [[
    {
      id: 'pair', active: props.pairState === 'done', run: () => emit('pair'),
      title: t('diagram.pair'),
      icon: { kind: 'svg' as const, size: 16, inner: '<rect x="2" y="6" width="9" height="9" rx="1" /><rect x="13" y="6" width="9" height="9" rx="1" />' },
    },
  ]] : []),
  // Riga 3: didascalia, inversione, scacchiera
  [
    {
      id: 'caption', title: t('diagram.caption'), active: props.captionActive,
      run: () => emit('editCaption'),
      icon: {
        kind: 'svg', size: 15, linecap: 'round', linejoin: 'round',
        inner: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>',
      },
    },
    flipBtn(),
    loadBtn(),
  ],
  // Riga 3b: stile (numerazione, tratto, coordinate)
  [
    { id: 'style', title: t('diagram.style'), run: () => emit('style'),
      icon: { kind: 'fa', name: 'fa-sliders' } },
  ],
  // Riga 4: paragrafi attorno al blocco, eliminazione
  paragraphRow(),
])
</script>

<style scoped>
/* Fuori dalla scacchiera, a destra */
.diagram-actions-menu {
  position: absolute;
  /* Allinea il menu alla prima linea nera della scacchiera */
  top: 4px;
  /* --menu-offset: spazio occupato a destra da numero o segno del tratto */
  left: calc(100% + 6px + var(--menu-offset, 0px));
  display: grid;
  grid-template-columns: repeat(3, 28px);
  gap: 2px;

  background-color: #ffffff;
  border: 1px solid #e5e5e5;
  border-radius: 6px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.08);
  padding: 2px;

  opacity: 0;
  pointer-events: none;
  transition: opacity 0.12s ease;
  z-index: 30;
}

/* PONTE INVISIBILE: mantiene l'hover attivo nel micro-spazio tra scacchiera e menu */
.diagram-actions-menu::before {
  content: '';
  position: absolute;
  top: -10px;
  bottom: -10px;
  /* Copre anche lo spazio del numero o del tratto a destra (--menu-offset): passando sopra non si perde l'hover */
  left: calc(-15px - var(--menu-offset, 0px));
  right: 0;
  background: transparent;
  z-index: -1;
}

.action-btn {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: #525252;
  cursor: pointer;
  transition: background-color 0.1s, color 0.1s;
}

.action-btn:hover {
  background-color: #f5f5f5;
  color: #171717;
}

.action-btn.active {
  background-color: #e5e5e5;
  color: #171717;
}

.delete-btn-icon:hover {
  background-color: #fee2e2;
  color: #dc2626;
}

.action-divider {
  grid-column: 1 / -1;
  height: 1px;
  background-color: #e5e5e5;
  margin: 2px 4px;
}
</style>
<style>
/* Non scoped: .diagram-card sta nel componente padre. Nel PDF il menu è nascosto da pdf-print.css */
.diagram-card:hover .diagram-actions-menu,
.diagram-card:focus-within .diagram-actions-menu {
  opacity: 1;
  pointer-events: auto;
}
</style>
