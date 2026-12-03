<template>
  <!-- Chiuso all'apertura: aperto spingerebbe troppo in basso i comandi della console, come «Inserisci Diagramma» -->
  <details class="rounded border border-neutral-200">
    <summary class="px-2 py-1.5 text-[11px] font-semibold text-neutral-700 cursor-pointer select-none">
      {{ t('engine.settings') }}
      <!-- Gli avvisi stanno dentro: con il riquadro chiuso li segnala il titolo -->
      <span v-if="warnings.length" class="ml-1 text-amber-700 font-medium"><i class="fa-solid fa-triangle-exclamation"></i> {{ t('engine.toCheck') }}</span>
    </summary>
    <div class="p-2 space-y-2.5">
      <p v-for="w in warnings" :key="w" class="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">{{ w }}</p>

      <EngineOptionField v-for="o in featured" :key="o.name" :option="o" :label="labelOf(o)" :hint="hintOf(o)" />

      <div class="flex gap-2">
        <button type="button" @click="applyRecommended"
          class="flex-1 py-1 text-[11px] font-semibold border border-neutral-300 rounded hover:bg-neutral-100 transition"
          :title="t('engine.recommendedHint', { threads: recommended.threads, hash: recommended.hash })">{{ t('engine.recommended') }}</button>
        <button type="button" @click="engine.resetOptions()"
          class="flex-1 py-1 text-[11px] font-semibold border border-neutral-300 rounded hover:bg-neutral-100 transition">{{ t('engine.resetDefaults') }}</button>
      </div>

      <details v-if="engine.advancedOptions.length">
        <summary class="text-[11px] font-medium text-neutral-500 cursor-pointer select-none">{{ t('engine.advanced', { n: engine.advancedOptions.length }) }}</summary>
        <p class="text-[10px] text-amber-700 mt-1">{{ t('engine.advancedWarning') }}</p>
        <div class="space-y-2 mt-2">
          <EngineOptionField v-for="o in engine.advancedOptions" :key="o.name" :option="o" :label="o.name" />
        </div>
      </details>

      <div class="border-t border-neutral-200 pt-2 space-y-2">
        <span class="text-[11px] font-semibold text-neutral-600">{{ t('engine.analysis') }}</span>

        <label class="block text-[11px] text-neutral-600">{{ t('engine.mode') }}
          <select :value="engine.prefs.mode" class="w-full text-xs border border-neutral-200 rounded px-2 py-1 bg-white"
            @change="engine.setPrefs({ mode: ($event.target as HTMLSelectElement).value as SearchMode })">
            <option value="infinite">{{ t('engine.mode.infinite') }}</option>
            <option value="depth">{{ t('engine.mode.depth') }}</option>
            <option value="time">{{ t('engine.mode.time') }}</option>
          </select>
        </label>

        <label v-if="engine.prefs.mode === 'depth'" class="block text-[11px] text-neutral-600">{{ t('engine.depth') }}
          <input type="number" min="1" max="99" :value="engine.prefs.depth" class="w-full text-xs border border-neutral-200 rounded px-2 py-1 bg-white"
            @change="engine.setPrefs({ depth: Number(($event.target as HTMLInputElement).value) })" />
        </label>

        <label v-if="engine.prefs.mode === 'time'" class="block text-[11px] text-neutral-600">{{ t('engine.time') }}
          <input type="number" min="0.1" max="600" step="0.5" :value="engine.prefs.timeMs / 1000" class="w-full text-xs border border-neutral-200 rounded px-2 py-1 bg-white"
            @change="engine.setPrefs({ timeMs: Math.round(Number(($event.target as HTMLInputElement).value) * 1000) })" />
        </label>

        <label class="flex items-center gap-2 text-[11px] text-neutral-600">
          <input type="checkbox" :checked="engine.prefs.showArrow"
            @change="engine.setPrefs({ showArrow: ($event.target as HTMLInputElement).checked })" />
          {{ t('engine.showArrow') }}
        </label>
        <label class="flex items-center gap-2 text-[11px] text-neutral-600">
          <input type="checkbox" :checked="engine.prefs.autoStart"
            @change="engine.setPrefs({ autoStart: ($event.target as HTMLInputElement).checked })" />
          {{ t('engine.autoStart') }}
        </label>
      </div>
    </div>
  </details>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { EngineOption, SearchMode } from '@mtc/shared'
import { useEngineStore } from '../../../stores/engineStore'
import EngineOptionField from './EngineOptionField.vue'
import { t, type UiKey } from '../../../i18n'

const engine = useEngineStore()

// Stesse opzioni di FEATURED in desktop/src/main/engine/engineManager.ts
const ORDER = ['multipv', 'threads', 'hash', 'skill level', 'uci_limitstrength', 'uci_elo', 'syzygypath']
const LABELS: Record<string, UiKey> = {
  multipv: 'engine.opt.multipv',
  threads: 'engine.opt.threads',
  hash: 'engine.opt.hash',
  'skill level': 'engine.opt.skill',
  uci_limitstrength: 'engine.opt.limit',
  uci_elo: 'engine.opt.elo',
  syzygypath: 'engine.opt.syzygy',
}
const HINTS: Record<string, UiKey> = {
  uci_elo: 'engine.opt.eloHint',
  syzygypath: 'engine.opt.syzygyHint',
}

const key = (o: EngineOption) => o.name.toLowerCase()
const featured = computed(() =>
  [...engine.featuredOptions].sort((a, b) => ORDER.indexOf(key(a)) - ORDER.indexOf(key(b))))
const labelOf = (o: EngineOption) => (LABELS[key(o)] ? t(LABELS[key(o)]) : o.name)
const hintOf = (o: EngineOption) => (HINTS[key(o)] ? t(HINTS[key(o)]) : undefined)

const valueOf = (name: string) => Number(engine.options.find((o) => key(o) === name)?.value)

const warnings = computed(() => {
  const out: string[] = []
  const { cpus, memoryMb } = engine.system
  const threads = valueOf('threads')
  const hash = valueOf('hash')
  if (threads > cpus) out.push(t('engine.warnThreads', { threads, cpus }))
  if (hash > memoryMb / 2) out.push(t('engine.warnHash', { hash, ram: memoryMb }))
  return out
})

// Proposta prudente: un processore libero per l'interfaccia e un ottavo della RAM per l'hash
const recommended = computed(() => {
  const { cpus, memoryMb } = engine.system
  let hash = 64
  while (hash * 2 <= memoryMb / 8 && hash < 4096) hash *= 2
  return { threads: Math.min(16, Math.max(1, cpus - 1)), hash }
})

async function applyRecommended() {
  const wanted: [string, number][] = [['Threads', recommended.value.threads], ['Hash', recommended.value.hash]]
  for (const [name, value] of wanted) {
    if (engine.options.some((o) => o.name === name)) await engine.setOption(name, String(value))
  }
}
</script>