<template>
  <!-- Menu «Tabella»: fuori da una tabella la inserisce, dentro la modifica (righe, colonne, stile delle celle) -->
  <ToolbarMenu :title="t('table.menu')" :active="inTable" :disabled="!canEdit" panel-class="w-64 py-1">
    <template #button><i class="fa-solid fa-table-cells"></i></template>
    <template #default="{ close }">
      <!-- Inserimento: griglia per scegliere righe e colonne -->
      <div v-if="!inTable" class="px-3 py-2" @mouseleave="hover = { rows: 0, cols: 0 }">
        <p class="text-[11px] font-medium text-neutral-500 mb-1.5">{{ t('table.insert') }}</p>
        <div class="grid gap-0.5" :style="{ gridTemplateColumns: `repeat(${GRID}, 18px)` }">
          <template v-for="r in GRID" :key="r">
            <button v-for="c in GRID" :key="c" type="button" @mousedown.prevent
              @mouseenter="hover = { rows: r, cols: c }" @click="insertTable(r, c); close()"
              :aria-label="sizeLabel(r, c)"
              class="w-[18px] h-[18px] border rounded-sm"
              :class="r <= hover.rows && c <= hover.cols ? 'bg-neutral-800 border-neutral-800' : 'bg-white border-neutral-300'"></button>
          </template>
        </div>
        <p class="text-[11px] text-neutral-500 mt-1.5 h-4">
          {{ hover.rows ? sizeLabel(hover.rows, hover.cols) : t('table.pick') }}
        </p>
      </div>

      <template v-else>
        <p :class="heading">{{ t('table.rowsAndCols') }}</p>
        <button v-for="a in STRUCTURE" :key="a.label" role="menuitem" :class="item" @mousedown.prevent
          @click="a.run(); close()">
          <i :class="['fa-solid', a.icon, 'w-4 text-center text-neutral-500']"></i> {{ t(a.label) }}
        </button>
        <button role="menuitem" :class="item" @mousedown.prevent @click="run(c => c.toggleHeaderRow()); close()">
          <i class="fa-solid fa-heading w-4 text-center text-neutral-500"></i> {{ t('table.headerRow') }}
          <i v-if="firstRowIsHeader" class="fa-solid fa-check ml-auto text-[10px]"></i>
        </button>

        <div :class="divider"></div>
        <p :class="heading">{{ t('table.select') }}</p>
        <div class="flex gap-1 px-3 pb-1">
          <button v-for="s in SELECT" :key="s.label" :class="chip" @mousedown.prevent @click="s.run()">{{ t(s.label) }}</button>
        </div>

        <div :class="divider"></div>
        <p :class="heading">{{ t('table.cellStyle') }} <span class="font-normal">({{ selectionLabel }})</span></p>

        <p :class="label">{{ t('table.background') }}</p>
        <div class="flex items-center gap-1 px-3 pb-1.5">
          <button :class="[swatch, !current.background ? swatchOn : '']" @mousedown.prevent
            v-tooltip="t('table.noBackground')" @click="setAttr('background', null)">
            <i class="fa-solid fa-slash text-[9px] text-neutral-400"></i>
          </button>
          <button v-for="c in CELL_BACKGROUNDS" :key="c.value" :class="[swatch, current.background === c.value ? swatchOn : '']"
            :style="{ backgroundColor: c.value }" @mousedown.prevent v-tooltip="t('table.backgroundOf', { colour: t(c.label) })"
            @click="setAttr('background', c.value)"></button>
        </div>

        <p :class="label">{{ t('table.border') }}</p>
        <div class="flex gap-1 px-3 pb-1.5">
          <button v-for="w in WIDTHS" :key="w.value" :class="[chip, current.borderWidth === w.value ? chipOn : '']"
            @mousedown.prevent @click="setBorderWidth(w.value)">{{ t(w.label) }}</button>
        </div>
        <div class="flex items-center gap-1 px-3 pb-2">
          <button v-for="c in CELL_BORDER_COLORS" :key="c.value"
            :class="[swatch, current.borderColor === c.value ? swatchOn : '']" @mousedown.prevent
            v-tooltip="t('table.borderOf', { colour: t(c.label) })" @click="setBorderColor(c.value)">
            <span class="block w-3 h-3 rounded-sm border-2" :style="{ borderColor: c.value }"></span>
          </button>
          <button :class="chip" class="ml-auto" @mousedown.prevent v-tooltip="t('table.borderDefaultHint')"
            @click="resetBorder">{{ t('table.borderDefault') }}</button>
        </div>

        <div :class="divider"></div>
        <button role="menuitem" :class="item" class="text-red-600" @mousedown.prevent
          @click="run(c => c.deleteTable()); close()">
          <i class="fa-solid fa-trash-can w-4 text-center"></i> {{ t('table.delete') }}
        </button>
      </template>
    </template>
  </ToolbarMenu>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ChainedCommands, Editor } from '@tiptap/vue-3'
import { CellSelection, TableMap, selectedRect, selectionCell } from '@tiptap/pm/tables'
import ToolbarMenu from './ToolbarMenu.vue'
import { useChessBookStore } from '../../stores/chessBookStore'
import { isContentSection } from '../../utils/sectionOrder'
import { vTooltip } from '../../directives/tooltip'
import { CELL_BACKGROUNDS, CELL_BORDER_COLORS, DEFAULT_BORDER_COLOR, type CellBorderWidth } from '../../utils/tables'
import { t, type UiKey } from '../../i18n'

const props = defineProps<{ editor: Editor }>()

const GRID = 6
const hover = ref({ rows: 0, cols: 0 })
const sizeLabel = (r: number, c: number) => t('table.size', { rows: t('table.rows', { n: r }), cols: t('table.cols', { n: c }) })

const heading = 'px-3 pt-1.5 pb-1 text-[11px] font-semibold text-neutral-500'
const label = 'px-3 pb-1 text-[11px] text-neutral-500'
const item = 'w-full text-left px-3 py-1.5 text-xs flex items-center gap-2 hover:bg-neutral-100'
const divider = 'h-px bg-neutral-200 my-1'
const chip = 'px-2 py-0.5 text-[11px] rounded border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
const chipOn = 'bg-neutral-800 text-white border-neutral-800 hover:bg-neutral-800'
const swatch = 'w-6 h-6 rounded border border-neutral-300 flex items-center justify-center hover:ring-1 hover:ring-neutral-500'
const swatchOn = 'ring-2 ring-neutral-800'

const inTable = computed(() => props.editor.isActive('table'))

// Dallo store, non da editor.isEditable: quello non è reattivo e il pulsante resterebbe disabilitato
// dopo «Modifica attiva» o dopo il ritorno da una sezione di sola lettura (indice, legenda)
const store = useChessBookStore()
const canEdit = computed(() => !store.isLocked && isContentSection(store.activeSectionInfo?.type))

const run = (fn: (c: ChainedCommands) => ChainedCommands) => fn(props.editor.chain().focus()).run()

const insertTable = (rows: number, cols: number) => canEdit.value &&
  run(c => c.insertTable({ rows, cols, withHeaderRow: false }))

const STRUCTURE: { label: UiKey; icon: string; run: () => void }[] = [
  { label: 'table.addRowAbove', icon: 'fa-arrow-up', run: () => run(c => c.addRowBefore()) },
  { label: 'table.addRowBelow', icon: 'fa-arrow-down', run: () => run(c => c.addRowAfter()) },
  { label: 'table.addColLeft', icon: 'fa-arrow-left', run: () => run(c => c.addColumnBefore()) },
  { label: 'table.addColRight', icon: 'fa-arrow-right', run: () => run(c => c.addColumnAfter()) },
  { label: 'table.deleteRow', icon: 'fa-minus', run: () => run(c => c.deleteRow()) },
  { label: 'table.deleteCol', icon: 'fa-minus', run: () => run(c => c.deleteColumn()) },
]

const firstRowIsHeader = computed(() => {
  const table = props.editor.state.selection.$from.node(tableDepth())
  return table?.firstChild?.firstChild?.type.name === 'tableHeader'
})

const tableDepth = () => {
  const $from = props.editor.state.selection.$from
  for (let d = $from.depth; d > 0; d--) if ($from.node(d).type.name === 'table') return d
  return 0
}

// --- Selezione di righe, colonne, tabella: lo stile si applica poi a tutte le celle selezionate ---
const selectCells = (kind: 'row' | 'column' | 'table') => {
  const { state, view } = props.editor
  let $cell
  try { $cell = selectionCell(state) } catch { return }
  let sel: CellSelection
  if (kind === 'row') sel = CellSelection.rowSelection($cell)
  else if (kind === 'column') sel = CellSelection.colSelection($cell)
  else {
    const { table, tableStart } = selectedRect(state)
    const map = TableMap.get(table)
    sel = CellSelection.create(state.doc, tableStart + map.map[0], tableStart + map.map[map.map.length - 1])
  }
  view.dispatch(state.tr.setSelection(sel))
  view.focus()
}

const SELECT: { label: UiKey; run: () => void }[] = [
  { label: 'table.selRow', run: () => selectCells('row') },
  { label: 'table.selCol', run: () => selectCells('column') },
  { label: 'table.selTable', run: () => selectCells('table') },
]

const selectionLabel = computed(() => {
  const sel = props.editor.state.selection
  if (!(sel instanceof CellSelection)) return t('table.cursorCell')
  let n = 0
  sel.forEachCell(() => { n++ })
  return t('table.cells', { n })
})

// --- Stile ---
const cellAttrs = () => {
  const a = props.editor.getAttributes('tableCell')
  return Object.keys(a).length ? a : props.editor.getAttributes('tableHeader')
}
const current = computed(() => {
  void props.editor.state   // si ricalcola a ogni transazione
  const a = cellAttrs()
  return {
    background: (a.background as string | null) ?? null,
    borderColor: (a.borderColor as string | null) ?? DEFAULT_BORDER_COLOR,
    borderWidth: (a.borderWidth as CellBorderWidth | null) ?? 'thin',
  }
})

const setAttr = (name: string, value: string | null) => run(c => c.setCellAttribute(name, value))

const WIDTHS: { value: CellBorderWidth; label: UiKey }[] = [
  { value: 'none', label: 'table.width.none' },
  { value: 'thin', label: 'table.width.thin' },
  { value: 'medium', label: 'table.width.medium' },
  { value: 'thick', label: 'table.width.thick' },
]
// Sottile è lo spessore predefinito: si salva come null
const setBorderWidth = (w: CellBorderWidth) => setAttr('borderWidth', w === 'thin' ? null : w)
// Un colore su una cella senza bordo rimette il bordo sottile, altrimenti non si vedrebbe
const setBorderColor = (color: string) => run(c => {
  const chain = c.setCellAttribute('borderColor', color === DEFAULT_BORDER_COLOR ? null : color)
  return current.value.borderWidth === 'none' ? chain.setCellAttribute('borderWidth', null) : chain
})
const resetBorder = () => run(c => c.setCellAttribute('borderWidth', null).setCellAttribute('borderColor', null))
</script>
