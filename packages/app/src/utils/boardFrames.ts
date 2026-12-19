// Bordi decorati della scacchiera grande, gli stessi di Openings Repertoire

export interface BoardFrame { ratio: number; image: string }
export type FrameId = 'inlay' | 'paper' | 'maple'

/**
 * Bordi decorati della scacchiera principale, disegnati da noi in SVG. Le case occupano un quadrato di
 * lato 400, il bordo ci gira attorno: `ratio` e' il suo spessore rispetto al lato delle case.
 */
const SIDE = 400

const svgUrl = (size: number, body: string) => 'url("data:image/svg+xml,' +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${body}</svg>`) + '")'

const square = (inset: number, size: number, attrs: string) =>
    `<rect x="${inset}" y="${inset}" width="${size - 2 * inset}" height="${size - 2 * inset}" ${attrs}/>`

/** Intreccio rosso con losanghe gialle su fondo scuro, tra due filetti chiari */
function inlay(): BoardFrame {
    const b = 12, count = 32, size = SIDE + 2 * b
    const step = (SIDE + b) / count, height = b - 4, slant = height * 0.62, band = step * 0.42, half = (step - band) * 0.4
    const n = (v: number) => Number(v.toFixed(2))
    let red = '', yellow = ''
    for (let i = 0; i < count; i++) {
        const x = b / 2 + i * step, cx = x + band + slant / 2 + (step - band) / 2
        red += `M${n(x)} ${b - 2}h${n(band)}l${n(slant)} ${-height}h${n(-band)}z`
        yellow += `M${n(cx - half)} ${b / 2}L${n(cx)} ${n(b / 2 - half)}L${n(cx + half)} ${b / 2}L${n(cx)} ${n(b / 2 + half)}z`
    }
    const sides = [0, 90, 180, 270].map(a => `<g transform="rotate(${a} ${size / 2} ${size / 2})"><g clip-path="url(#s)"><path fill="#b8402a" d="${red}"/><path fill="#f0b64a" d="${yellow}"/></g></g>`)
    const line = 'fill="none" stroke="#f2e2bd" stroke-width=".9"'
    return {
        ratio: b / SIDE,
        image: svgUrl(size, `<clipPath id="s"><path d="M0 0H${size}L${size - b} ${b}H${b}z"/></clipPath>` +
            square(0, size, 'fill="#2c2823"') + sides.join('') + square(1.2, size, line) + square(b - 1.2, size, line))
    }
}

/** Cornice sottile, come il diagramma di un libro */
function paper(): BoardFrame {
    const b = 9, size = SIDE + 2 * b
    return {
        ratio: b / SIDE,
        image: svgUrl(size, square(0, size, 'fill="#f3f1ed"') + square(0.5, size, 'fill="none" stroke="#8d8677"') +
            square(b - 0.8, size, 'fill="none" stroke="#5b554a" stroke-width="1.4"'))
    }
}

/** Fascia in acero con un filetto arancio */
function maple(): BoardFrame {
    const b = 11, size = SIDE + 2 * b
    return {
        ratio: b / SIDE,
        image: svgUrl(size, square(0.5, size, 'rx="6" fill="#ecdcc0" stroke="#b79f78"') +
            square(b - 0.9, size, 'fill="none" stroke="#c95d24" stroke-width="1.8"'))
    }
}

export const FRAMES: Record<FrameId, BoardFrame> = { inlay: inlay(), paper: paper(), maple: maple() }
