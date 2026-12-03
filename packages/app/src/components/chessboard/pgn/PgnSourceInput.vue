<template>
  <!-- 1. Sorgente -->
  <div class="space-y-1.5">
    <div class="flex items-center justify-between">
      <span class="text-[11px] font-medium text-neutral-500">{{ t('pgnSource.title') }}</span>
      <div class="flex items-center gap-3">
        <button v-if="text" class="text-[11px] font-semibold text-neutral-500 underline" @click="emit('clear')"
          v-tooltip.desc="t('pgnSource.clearHint')">
          {{ t('pgnSource.clear') }}
        </button>
        <button class="text-[11px] font-semibold text-neutral-700 underline" @click="fileInput?.click()"
          v-tooltip.desc="t('pgnSource.loadHint')">
          {{ t('pgnSource.load') }}
        </button>
      </div>
      <input ref="fileInput" type="file" accept=".pgn,.txt,text/plain" class="hidden" @change="onFile" />
    </div>
    <textarea v-model="text" rows="4" :placeholder="t('pgnSource.placeholder')"
      class="w-full font-mono text-[11px] bg-neutral-50 border border-neutral-200 p-2 rounded focus:outline-none focus:ring-1 focus:ring-neutral-500 resize-none"></textarea>
    <p v-if="error" class="text-[11px] text-red-600">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { vTooltip } from '../../../directives/tooltip'
import { t } from '../../../i18n'

const text = defineModel<string>({ required: true })
defineProps<{ error?: string }>()
const emit = defineEmits<{ (e: 'file', file: File): void; (e: 'clear'): void }>()

const fileInput = ref<HTMLInputElement | null>(null)

const onFile = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) emit('file', file)
  input.value = ''   // permette di riscegliere lo stesso file
}
</script>
