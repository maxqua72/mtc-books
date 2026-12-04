<!-- Finestra Impostazioni, a schede: lingua dell'interfaccia, pacchetti lingua e controllo ortografico; tema; tour di benvenuto.
     Con le schede la finestra resta bassa; intestazione, schede e piede restano fermi e scorre solo il contenuto,
     così nulla viene tagliato quando la finestra del programma è piccola -->
<template>
  <BaseModal :is-open="isOpen" width-class="max-w-lg" panel-class="max-h-[92vh]" labelledby="settings-title" @close="emit('close')">

        <div class="flex items-center justify-between px-6 pt-4 pb-2 shrink-0">
          <h3 id="settings-title" class="text-lg font-semibold text-neutral-900">{{ t('settings.title') }}</h3>
          <button @click="emit('close')" :aria-label="t('common.close')"
            class="text-neutral-400 hover:text-neutral-700 transition p-1 rounded-md hover:bg-neutral-100">✕</button>
        </div>

        <div role="tablist" :aria-label="t('settings.tabs')" class="flex gap-1 px-6 shrink-0 border-b border-neutral-200">
          <button v-for="tb in TABS" :key="tb.id" type="button" role="tab" :id="`settings-tab-${tb.id}`"
            :aria-selected="tab === tb.id" :aria-controls="`settings-panel-${tb.id}`" @click="tab = tb.id"
            class="px-3 py-1.5 text-sm font-medium -mb-px border-b-2 transition"
            :class="tab === tb.id ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-800'">
            {{ t(tb.label) }}
          </button>
        </div>

        <div class="flex-1 min-h-0 overflow-y-auto">
        <div v-show="tab === 'language'" id="settings-panel-language" role="tabpanel" aria-labelledby="settings-tab-language">
        <!-- Lingua dell'interfaccia; i pacchetti lingua aggiungono altre lingue oltre a italiano e inglese -->
        <section class="px-6 py-4 space-y-2" aria-labelledby="language-title">
          <div class="flex items-center justify-between gap-3">
            <h4 id="language-title" class="text-sm font-semibold text-neutral-900">{{ t('settings.language') }}</h4>
            <select :value="uiLanguage" :aria-label="t('settings.language')"
              @change="setUiLanguage(($event.target as HTMLSelectElement).value)"
              class="text-xs border border-neutral-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500">
              <option v-for="l in languages" :key="l.code" :value="l.code">{{ l.name }}</option>
            </select>
          </div>
          <p class="text-[11px] text-neutral-500 leading-snug">{{ t('settings.languageHint') }}</p>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" @click="packInput?.click()"
              class="px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-lg hover:bg-neutral-50 transition">
              {{ t('settings.addLanguage') }}
            </button>
            <button type="button" @click="downloadTemplate"
              class="px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-lg hover:bg-neutral-50 transition">
              {{ t('settings.packTemplate') }}
            </button>
            <input ref="packInput" type="file" accept=".json,application/json" class="hidden" @change="onPackFile" />
          </div>
          <ul v-if="languagePacks.length" class="text-xs text-neutral-700 space-y-1">
            <li v-for="l in languagePacks" :key="l.code" class="flex items-center justify-between gap-2">
              <span>{{ l.name }} <span class="text-neutral-400">({{ l.code }})</span></span>
              <button type="button" @click="removeLanguagePack(l.code)" class="text-red-600 hover:underline">
                {{ t('settings.removeLanguage') }}
              </button>
            </li>
          </ul>
          <p v-if="packMessage" class="text-[11px] text-neutral-700 font-medium" aria-live="polite">{{ packMessage }}</p>
        </section>
        <!-- Il controllo ortografico è qui perché dipende dalla lingua del testo -->
        <section class="border-t border-neutral-200 px-6 py-4 space-y-2" aria-labelledby="spellcheck-title">
          <div class="flex items-center justify-between gap-3">
            <h4 id="spellcheck-title" class="text-sm font-semibold text-neutral-900">{{ t('settings.spellcheck') }}</h4>
            <label class="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
              <input type="checkbox" :checked="spellcheck.settings.enabled" @change="onEnabled" />
              {{ t('settings.spellcheckOn') }}
            </label>
          </div>

          <fieldset v-if="capabilities.spellcheckLanguages" class="flex flex-wrap gap-x-4 gap-y-1" :aria-label="t('settings.spellcheckLanguages')">
            <label v-for="l in SPELLCHECK_LANGUAGES" :key="l.code" class="flex items-center gap-1.5 text-xs text-neutral-700">
              <input type="checkbox" :checked="spellcheck.settings.languages.includes(l.code)"
                :disabled="spellcheck.settings.languages.length === 1 && spellcheck.settings.languages[0] === l.code"
                @change="onLanguage($event, l.code)" />
              {{ l.label }}
            </label>
          </fieldset>

          <p class="text-[11px] text-neutral-500 leading-snug">
            <template v-if="capabilities.spellcheckLanguages">
              {{ t('settings.spellcheckDesktop') }}
            </template>
            <template v-else>
              {{ t('settings.spellcheckWeb') }}
            </template>
          </p>
          <p v-if="spellcheck.message" class="text-[11px] text-neutral-700 font-medium" aria-live="polite">{{ spellcheck.message }}</p>
        </section>
        </div>

        <div v-show="tab === 'theme'" id="settings-panel-theme" role="tabpanel" aria-labelledby="settings-tab-theme"
          class="px-6 py-5 grid grid-cols-2 gap-3">
          <label v-for="th in THEMES" :key="th.id"
            class="block rounded-lg border-2 p-3 cursor-pointer transition"
            :class="store.theme === th.id ? 'border-neutral-900' : 'border-neutral-200 hover:border-neutral-400'">
            <div class="flex items-center gap-2 text-sm font-semibold text-neutral-900">
              <input type="radio" name="app-theme" :value="th.id" :checked="store.theme === th.id"
                @change="store.setTheme(th.id)" />
              {{ t(th.title) }}
            </div>
            <p class="text-xs text-neutral-500 mt-1 mb-2">{{ t(th.description) }}</p>

            <!-- Anteprima: ogni riquadro porta il proprio data-theme, quindi mostra i colori di quel tema -->
            <div class="pv" :data-theme="th.id" aria-hidden="true">
              <div class="pv-header"></div>
              <div class="pv-body">
                <div class="pv-left"></div>
                <div class="pv-main">
                  <div class="pv-toolbar"></div>
                  <div class="pv-desk"><div class="pv-sheet"><span></span></div></div>
                </div>
                <div class="pv-right"></div>
              </div>
            </div>
          </label>
        </div>

        <section v-show="tab === 'help'" id="settings-panel-help" role="tabpanel" aria-labelledby="settings-tab-help"
          class="px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <h4 id="tour-title" class="text-sm font-semibold text-neutral-900">{{ t('settings.tour') }}</h4>
            <p class="text-[11px] text-neutral-500 leading-snug">
              {{ bookStore.isBookLoaded ? t('settings.tourHint') : t('settings.tourNeedsBook') }}
            </p>
          </div>
          <button type="button" @click="onTour" :disabled="!bookStore.isBookLoaded"
            class="shrink-0 px-3 py-1.5 text-xs font-semibold border border-neutral-300 rounded-lg hover:bg-neutral-50 transition disabled:opacity-40 disabled:cursor-not-allowed">
            {{ t('settings.tourButton') }}
          </button>
        </section>
        </div>

        <div class="border-t border-neutral-200 px-6 py-3 flex items-center gap-3 shrink-0">
          <p class="flex-1 text-[11px] text-neutral-500 leading-snug">
            {{ t('settings.deviceOnly') }}
            <button type="button" @click="openManualPage('privacy')" class="underline hover:text-neutral-900 cursor-pointer">{{ t('welcome.privacy') }}</button>
          </p>
          <button @click="emit('close')"
            class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition">
            {{ t('common.close') }}
          </button>
        </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { EN, SPELLCHECK_LANGUAGES, packTemplate } from '@mtc/shared'
import { languagePacks, languages, t, uiLanguage } from '../i18n'
import { importLanguagePack, removeLanguagePack, setUiLanguage } from '../i18n/settings'
import { downloadBlob } from '../utils/download'
import { THEMES, useThemeStore } from '../stores/themeStore'
import { useSpellcheckStore } from '../stores/spellcheckStore'
import { capabilities } from '../platform'
import BaseModal from './BaseModal.vue'
import { openManualPage } from '../utils/manualPage'
import { useChessBookStore } from '../stores/chessBookStore'
import { startTour } from '../composables/useOnboardingTour'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const store = useThemeStore()
const spellcheck = useSpellcheckStore()
const bookStore = useChessBookStore()

// Schede; all'apertura si parte sempre dalla prima
const TABS = [
  { id: 'language', label: 'settings.tab.language' },
  { id: 'theme', label: 'settings.tab.theme' },
  { id: 'help', label: 'settings.tab.help' },
] as const
const tab = ref<(typeof TABS)[number]['id']>('language')
watch(() => props.isOpen, open => { if (open) tab.value = 'language' })

// Prima si chiude la finestra: il tour deve vedere i comandi, non coperti dalle impostazioni
async function onTour() {
  emit('close')
  await new Promise((r) => setTimeout(r, 150))
  await startTour()
}

// La casella mostra sempre lo stato salvato: se il salvataggio fallisce torna com'era
async function onEnabled(event: Event) {
  const box = event.target as HTMLInputElement
  await spellcheck.setEnabled(box.checked)
  box.checked = spellcheck.settings.enabled
}

// --- Pacchetti lingua ---
const packInput = ref<HTMLInputElement | null>(null)
const packMessage = ref('')
const PACK_MAX_BYTES = 2_000_000

async function onPackFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''   // si può scegliere di nuovo lo stesso file
  if (!file) return
  if (file.size > PACK_MAX_BYTES) { packMessage.value = t('settings.packTooBig'); return }
  const result = await importLanguagePack(await file.text())
  packMessage.value = !result.catalog ? t('settings.packInvalid')
    : result.missing ? t('settings.packAddedPartial', { name: result.catalog.name, n: result.missing })
      : t('settings.packAdded', { name: result.catalog.name })
}

// Modello per i traduttori: tutte le chiavi con il testo inglese
const downloadTemplate = () =>
  downloadBlob(new Blob([packTemplate(EN)], { type: 'application/json' }), 'mtc-books-language-template.json')

async function onLanguage(event: Event, code: string) {
  await spellcheck.toggleLanguage(code)
  ;(event.target as HTMLInputElement).checked = spellcheck.settings.languages.includes(code)
}
</script>

<style scoped>
/* Mini-schermata: le variabili --t-* arrivano dal data-theme del riquadro (vedi theme.css) */
.pv {
  display: flex;
  flex-direction: column;
  aspect-ratio: 16 / 10;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  overflow: hidden;
}
.pv-header { height: 12%; background: var(--t-header-bg); border-bottom: 1px solid var(--t-surface-border); }
.pv-body { flex: 1; display: flex; min-height: 0; }
.pv-left { width: 20%; background: var(--t-left-bg); border-right: 1px solid var(--t-surface-border); }
.pv-right { width: 24%; background: var(--t-right-bg); border-left: 1px solid var(--t-surface-border); }
.pv-main { flex: 1; display: flex; flex-direction: column; min-width: 0; background: var(--t-main-bg); }
.pv-toolbar { height: 14%; background: var(--t-toolbar-bg); border-bottom: 1px solid var(--t-surface-border); }
.pv-desk { flex: 1; display: flex; justify-content: center; padding: 6% 12% 0; background: var(--t-desk-bg); }
.pv-sheet { width: 100%; background: var(--t-sheet-bg); padding: 8% 10%; }
.pv-sheet span { display: block; height: 4px; width: 55%; border-radius: 2px; background: var(--t-accent); }
</style>
