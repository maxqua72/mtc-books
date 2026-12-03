// PDF nel desktop: invia la richiesta al processo principale, riceve l'avanzamento e può annullare
import type { PdfProgress } from '@mtc/shared'
import type { PdfPlatform } from '../types'
import { t, type UiKey } from '../../i18n'

const pdf = () => window.mtcDesktop!.pdf

const LABELS: Record<PdfProgress['stage'], UiKey> = {
  loading: 'pdfProgress.loading',
  toc: 'pdfProgress.toc',
  final: 'pdfProgress.final',
  saving: 'pdfProgress.saving',
}

// Gli errori che attraversano l'IPC arrivano con un prefisso tecnico: si toglie
const clean = (e: unknown) =>
  new Error((e instanceof Error ? e.message : String(e)).replace(/^Error invoking remote method '[^']+': (?:Error: )?/, ''))

export const desktopPdf: PdfPlatform = {
  async exportChapter(req) {
    try { await pdf().exportChapter(req) } catch (e) { throw clean(e) }
  },
  async exportBook(req) {
    try { await pdf().exportBook(req) } catch (e) { throw clean(e) }
  },
  onProgress: (cb) => pdf().onProgress((p) => cb(t(LABELS[p.stage]))),
  cancel: () => pdf().cancel(),
}