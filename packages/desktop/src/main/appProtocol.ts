// Protocollo app://mtc: serve la build dell'app e del manuale con la Content Security Policy
import { app, net, protocol } from 'electron'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { cspFor } from './csp.js'

export const APP_SCHEME = 'app'
export const APP_ORIGIN = 'app://mtc'


/** Cartella della build dell'app: nella cartella resources da installata, in packages/app/dist in sviluppo */
export const rendererDir = (): string =>
  app.isPackaged ? path.join(process.resourcesPath, 'renderer') : path.resolve(__dirname, '../../app/dist')

/** Serve i file della build da app://mtc, solo dentro la cartella della build, con la CSP giusta per ogni percorso */
export function handleAppProtocol() {
  const root = rendererDir()
  protocol.handle(APP_SCHEME, async (request) => {
    let rel = decodeURIComponent(new URL(request.url).pathname)
    if (rel === '/' || rel === '') rel = '/index.html'
    const file = path.resolve(root, '.' + rel)
    if (path.relative(root, file).startsWith('..')) return new Response('Forbidden', { status: 403 })
    try {
      const res = await net.fetch(pathToFileURL(file).toString())
      const headers = new Headers(res.headers)
      // Sul server di sviluppo (http) la CSP è quella di Vite: qui vale solo per l'app servita da app://
      headers.set('Content-Security-Policy', cspFor(rel))
      return new Response(res.body, { status: res.status, headers })
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}