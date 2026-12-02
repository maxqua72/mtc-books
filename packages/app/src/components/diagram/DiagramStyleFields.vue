<template>
  <!-- Opzioni dello stile dei diagrammi: le stesse per libro, capitolo e singolo diagramma.
       Nel capitolo e nel diagramma ogni opzione può restare «Come il libro» / «Come il capitolo». -->
  <fieldset :disabled="disabled" class="space-y-3 border-0 p-0 m-0 min-w-0">
    <div v-for="group in visibleGroups" :key="group.title">
      <p class="text-[11px] font-semibold text-neutral-500 mb-1.5">{{ group.title }}</p>
      <div class="grid grid-cols-2 gap-x-3 gap-y-2">
        <div v-for="f in group.fields" :key="f.key" :class="{ 'col-span-2': f.wide }">
          <label :for="`${uid}-${f.key}`" class="block text-[11px] text-neutral-500 mb-1">{{ f.label }}</label>
          <!-- Testo prima del numero: valori pronti, «Nessuno» o «Altro…» con un testo libero -->
          <template v-if="f.key === 'numberPrefix'">
            <div class="relative">
              <select :id="`${uid}-${f.key}`" :value="prefixChoice" :class="[control, { 'text-transparent': prefixChoice === INHERIT }]"
                @change="choosePrefix(($event.target as HTMLSelectElement).value)">
                <option v-if="inherit !== 'none'" :value="INHERIT" :class="optionClass">{{ prefixLabel(parentStyle.numberPrefix) }} ({{ inheritNote }})</option>
                <option v-for="w in PREFIX_PRESETS" :key="w" :value="w" :class="optionClass">{{ w }}</option>
                <option :value="NONE" :class="optionClass">{{ STYLE_LABELS.numberPrefixNone }}</option>
                <option :value="OTHER" :class="optionClass">Altro…</option>
              </select>
              <InheritedValue v-if="prefixChoice === INHERIT" :value="prefixLabel(parentStyle.numberPrefix)" />
              <SelectArrow />
            </div>
            <input v-if="prefixChoice === OTHER" type="text" :maxlength="NUMBER_PREFIX_MAX" :value="otherText"
              aria-label="Testo prima del numero, personalizzato" placeholder="Es. Problema"
              @change="setPrefix(($event.target as HTMLInputElement).value)" :class="[control, 'mt-1.5']" />
          </template>
          <div v-else class="relative">
            <select :id="`${uid}-${f.key}`" :value="selectValue(f.key)"
              :class="[control, { 'text-transparent': selectValue(f.key) === INHERIT }]"
              @change="setValue(f.key, ($event.target as HTMLSelectElement).value)">
              <option v-if="inherit !== 'none'" :value="INHERIT" :class="optionClass">{{ optionLabel(f, parentValue(f.key)) }} ({{ inheritNote }})</option>
              <option v-for="o in f.options" :key="o.value" :value="o.value" :class="optionClass">{{ o.label }}</option>
            </select>
            <InheritedValue v-if="selectValue(f.key) === INHERIT" :value="optionLabel(f, parentValue(f.key))" />
            <SelectArrow />
          </div>
        </div>
      </div>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { computed, h, ref, useId } from 'vue'
import {
  NUMBER_PREFIX_MAX, PREFIX_PRESETS, STYLE_LABELS, cleanDiagramStyle, cleanPrefix,
  type BookDiagramStyle, type BookDiagramStyleOverrides,
} from '../../utils/diagramStyle'

const props = withDefaults(defineProps<{
  /** Valori impostati a questo livello (le opzioni assenti si ereditano) */
  modelValue: BookDiagramStyleOverrides | null | undefined
  /** none = libro (nessuna eredità); book = capitolo; chapter = singolo diagramma */
  inherit: 'none' | 'book' | 'chapter'
  /** Stile del livello sopra: valori ereditati e anteprima dell'opzione «Come…» */
  parentStyle: BookDiagramStyle
  showFormat?: boolean
  showNumbering?: boolean
  disabled?: boolean
}>(), { showFormat: false, showNumbering: true, disabled: false })

const emit = defineEmits<{ (e: 'update:modelValue', value: BookDiagramStyleOverrides): void }>()

const uid = useId()
const INHERIT = '__inherit'
const control = 'appearance-none pr-8 w-full border border-neutral-200 rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 bg-white disabled:opacity-60'
const inheritLabel = computed(() => props.inherit === 'chapter' ? 'Come il capitolo' : 'Come il libro')
const inheritNote = computed(() => inheritLabel.value.toLowerCase())
// Il testo della tendina è trasparente quando il valore è ereditato (lo mostra InheritedValue):
// le voci dell'elenco aperto devono restare leggibili
const optionClass = 'text-neutral-900'

/**
 * Valore ereditato nella tendina chiusa: il valore in evidenza, «(come il capitolo)» in grigio.
 * Una <option> non può avere due colori: il testo sta sopra la tendina, che lascia passare i clic.
 */
const InheritedValue = (p: { value: string }) => h('span', {
  class: ['absolute inset-y-0 left-0 right-8 flex items-center pl-[11px] text-sm pointer-events-none truncate',
    props.disabled ? 'opacity-60' : ''],
  'aria-hidden': 'true',
}, [h('span', { class: 'text-neutral-900' }, p.value), h('span', { class: 'text-neutral-400 ml-1' }, `(${inheritNote.value})`)])
InheritedValue.props = ['value']

// Freccia della tendina disegnata (appearance-none): quella del browser sparirebbe con il testo trasparente
const SelectArrow = () => h('i', {
  class: ['fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-neutral-500 pointer-events-none',
    props.disabled ? 'opacity-60' : ''],
  'aria-hidden': 'true',
})

type Key = keyof BookDiagramStyle
interface Field { key: Key; label: string; options: { value: string; label: string }[]; wide?: boolean }

const YES_NO = [{ value: 'true', label: 'Sì' }, { value: 'false', label: 'No' }]
const choices = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))

const current = computed<BookDiagramStyleOverrides>(() => props.modelValue ?? {})
/** Stile effettivo a questo livello: decide quali opzioni contano */
const effective = computed<BookDiagramStyle>(() => ({ ...props.parentStyle, ...current.value }))

const visibleGroups = computed(() => {
  const e = effective.value
  const numbering: Field[] = !props.showNumbering ? [] : [
    { key: 'numbered', label: 'Numerato', options: YES_NO },
    ...(e.numbered ? [
      { key: 'numberPosition' as Key, label: 'Posizione del numero', options: choices(STYLE_LABELS.numberPosition) },
      e.numberPosition === 'top'
        ? { key: 'numberPrefix' as Key, label: 'Testo prima del numero', options: [] }
        : { key: 'numberLook' as Key, label: 'Aspetto del numero', options: choices(STYLE_LABELS.numberLook) },
      ...(props.showFormat ? [{ key: 'numberFormat' as Key, label: 'Formato del numero', options: choices(STYLE_LABELS.numberFormat), wide: true }] : []),
    ] : []),
  ]
  const turn: Field[] = [
    { key: 'turnShow', label: 'Mostra chi muove', options: YES_NO },
    ...(e.turnShow ? [
      { key: 'turnShape' as Key, label: 'Forma', options: choices(STYLE_LABELS.turnShape) },
      { key: 'turnSide' as Key, label: 'Lato', options: choices(STYLE_LABELS.turnSide) },
      { key: 'turnHeight' as Key, label: 'Altezza', options: choices(STYLE_LABELS.turnHeight) },
    ] : []),
  ]
  return [
    { title: 'Numerazione', fields: numbering },
    { title: 'Tratto', fields: turn },
    { title: 'Scacchiera', fields: [{ key: 'coordinates' as Key, label: 'Coordinate', options: YES_NO }] },
  ].filter(g => g.fields.length)
})

const parentValue = (key: Key) => String(props.parentStyle[key])
const optionLabel = (f: Field, value: string) => f.options.find(o => o.value === value)?.label ?? value
const selectValue = (key: Key) => key in current.value ? String(current.value[key]) : (props.inherit === 'none' ? String(props.parentStyle[key]) : INHERIT)

const emitWith = (key: Key, value: unknown) => {
  const next: Record<string, unknown> = { ...current.value }
  if (value === undefined) delete next[key]
  else next[key] = value
  emit('update:modelValue', cleanDiagramStyle(next, props.showFormat))
}

const setValue = (key: Key, raw: string) => {
  if (raw === INHERIT) return emitWith(key, undefined)
  emitWith(key, raw === 'true' ? true : raw === 'false' ? false : raw)
}

// --- Testo prima del numero ---
const NONE = '__none'
const OTHER = '__other'
const isPreset = (v: string) => (PREFIX_PRESETS as readonly string[]).includes(v)
const prefixLabel = (v: string) => v === '' ? STYLE_LABELS.numberPrefixNone : v
// «Altro…» scelto ma testo non ancora scritto: la tendina resta su «Altro…»
const otherMode = ref(false)
const prefixChoice = computed(() => {
  const own = current.value.numberPrefix
  const value = own ?? (props.inherit === 'none' ? props.parentStyle.numberPrefix : undefined)
  if (otherMode.value) return OTHER
  if (value === undefined) return INHERIT
  if (value === '') return NONE
  return isPreset(value) ? value : OTHER
})
const otherText = computed(() => {
  const v = current.value.numberPrefix ?? ''
  return isPreset(v) ? '' : v
})
const choosePrefix = (choice: string) => {
  otherMode.value = choice === OTHER
  if (choice === OTHER) return
  if (choice === INHERIT) emitWith('numberPrefix', undefined)
  else emitWith('numberPrefix', choice === NONE ? '' : choice)
}
const setPrefix = (raw: string) => {
  const value = cleanPrefix(raw)
  otherMode.value = !isPreset(value) && value !== ''
  emitWith('numberPrefix', value)
}
</script>
