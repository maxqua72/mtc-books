<!-- Versione web: finestra che spiega che il PDF si esporta con l'app desktop e porta allo scaricamento -->
<template>
  <BaseModal :is-open="pdfNoticeOpen" labelledby="pdf-notice-title" @close="pdfNoticeOpen = false">
    <div class="px-6 py-5 space-y-3">
      <h3 id="pdf-notice-title" class="text-lg font-semibold text-neutral-900">{{ t('pdfNotice.title') }}</h3>
      <p class="text-sm text-neutral-600 leading-relaxed">
        {{ t('pdfNotice.body') }}
      </p>
      <p class="text-sm text-neutral-600 leading-relaxed">
        {{ t('pdfNotice.continue') }}
      </p>
    </div>
    <div class="border-t border-neutral-200 px-6 py-3 flex justify-end gap-2">
      <button type="button" @click="pdfNoticeOpen = false"
        class="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-lg transition">
        {{ t('common.close') }}
      </button>
      <a :href="DOWNLOAD_URL" target="_blank" rel="noopener noreferrer" @click="pdfNoticeOpen = false"
        class="bg-neutral-900 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-neutral-800 transition">
        {{ t('welcome.download') }}
      </a>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import { DOWNLOAD_URL } from '@mtc/shared'
import { pdfNoticeOpen } from '../platform/pdfNotice'
import BaseModal from './BaseModal.vue'
import { t } from '../i18n'
</script>
