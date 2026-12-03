// PDF nel browser: invece di esportare mostra l'invito a usare l'app desktop
import type { PdfPlatform } from '../types'
import { showPdfDesktopNotice } from '../pdfNotice'

export const webPdfNotice: PdfPlatform = {
  async exportChapter() { showPdfDesktopNotice() },
  async exportBook() { showPdfDesktopNotice() },
}