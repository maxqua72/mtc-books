// Pacchetti lingua da scaricare: catalogo pubblicato nel repository mtc-books-releases (cartella languages/).
// I file nascono nella cartella languages/ di mtc-books e li pubblica il workflow «Pacchetti lingua».
// Si contatta GitHub solo quando l'utente chiede l'elenco o scarica una lingua (vedi la pagina Privacy del manuale).
import { importLanguagePack } from './settings'
import type { PackResult } from '@mtc/shared'

/** Indirizzo della cartella pubblicata; deve coincidere con la CSP del desktop (desktop/src/main/csp.ts) */
export const LANGUAGES_BASE_URL = 'https://raw.githubusercontent.com/maxqua72/mtc-books-releases/main/languages/'

export interface RemoteLanguage {
  code: string
  name: string       // nella lingua stessa («Deutsch»)
  version: number
  missing: number    // testi non tradotti (restano in inglese)
}

const CODE = /^[a-z]{2,3}(-[A-Z]{2})?$/
const MAX_INDEX_BYTES = 200_000
const MAX_PACK_BYTES = 2_000_000

/** Testo della risposta, con un tetto alla dimensione: il file arriva da fuori */
async function fetchText(url: string, maxBytes: number): Promise<string> {
  const res = await fetch(url, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = await res.text()
  if (text.length > maxBytes) throw new Error('too-big')
  return text
}

/** Elenco delle lingue disponibili. Voci malformate scartate; lancia se il catalogo non si raggiunge */
export async function fetchLanguageIndex(): Promise<RemoteLanguage[]> {
  const data = JSON.parse(await fetchText(`${LANGUAGES_BASE_URL}index.json`, MAX_INDEX_BYTES)) as { languages?: unknown }
  const list = Array.isArray(data?.languages) ? data.languages : []
  return list.flatMap((l: Record<string, unknown>): RemoteLanguage[] => {
    if (typeof l?.code !== 'string' || !CODE.test(l.code) || l.code === 'it' || l.code === 'en') return []
    if (typeof l.name !== 'string' || !l.name.trim() || l.name.length > 60) return []
    const version = Number.isInteger(l.version) ? (l.version as number) : 1
    const missing = Number.isInteger(l.missing) ? (l.missing as number) : 0
    return [{ code: l.code, name: l.name.trim(), version, missing }]
  })
}

/** Scarica e installa un pacchetto (stessa validazione di un file importato a mano) */
export async function downloadLanguagePack(code: string): Promise<PackResult> {
  const refused: PackResult = { catalog: null, errors: ['bad-code'], missing: 0 }
  if (!CODE.test(code)) return refused
  const text = await fetchText(`${LANGUAGES_BASE_URL}${code}.json`, MAX_PACK_BYTES)
  // Il file deve essere proprio la lingua chiesta: si controlla prima di installarlo
  try {
    if ((JSON.parse(text) as { meta?: { code?: unknown } })?.meta?.code !== code) return refused
  } catch {
    return { catalog: null, errors: ['not-json'], missing: 0 }
  }
  return importLanguagePack(text)
}
