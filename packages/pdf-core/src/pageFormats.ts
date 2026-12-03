// Opzioni di pagina per Chromium: formato con nome oppure larghezza e altezza in millimetri
import { NAMED_PAGE_FORMATS, PAGE_FORMATS_MM } from '@mtc/shared'

/** Opzioni di pagina per Chromium: i formati con nome (A4) si passano per nome, gli altri in millimetri */
export function pdfPageOptions(pageSize: string): { format?: string; width?: string; height?: string } {
  const key = pageSize.toLowerCase()
  const size = PAGE_FORMATS_MM[key]
  return size && !NAMED_PAGE_FORMATS.includes(key)
    ? { width: `${size.width}mm`, height: `${size.height}mm` }
    : { format: pageSize }
}