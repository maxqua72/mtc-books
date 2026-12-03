import { app } from 'electron'
import path from 'node:path'

/** Font e pdfjs copiati da scripts/copy-assets.mjs: in sviluppo in packages/desktop/resources, installata nella cartella resources */
export const assetsDir = () => (app.isPackaged ? process.resourcesPath : path.resolve(__dirname, '../resources'))
/** Cartella dei font del libro */
export const fontsDir = () => path.join(assetsDir(), 'fonts')
/** Cartella di pdf.js, usato per leggere il PDF della prima passata */
export const pdfjsDir = () => path.join(assetsDir(), 'pdfjs')