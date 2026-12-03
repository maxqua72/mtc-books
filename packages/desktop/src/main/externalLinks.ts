// Apertura dei link esterni nel browser del sistema, solo per i protocolli sicuri
import { shell } from 'electron'

const SAFE_EXTERNAL = new Set(['http:', 'https:', 'mailto:', 'tel:'])

/** Apre un link nel programma del sistema solo se è http, https, mailto o tel */
export const openExternalSafe = (url: string) => {
    try {
        if (SAFE_EXTERNAL.has(new URL(url).protocol)) void shell.openExternal(url)
    } catch { /* URL non valido: ignorata */ }
}
