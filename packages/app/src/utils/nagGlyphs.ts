// Disegni dei simboli di annotazione, per codice NAG: copia della raccolta MindTheCheck (mtc-symbols), la stessa di
// Openings Repertoire. Tratto unico in un riquadro alto 16, nel colore del testo: uguali in editor, legenda e PDF su
// ogni computer, senza dipendere dai font. «!», «?» e simili non ci sono: restano testo.
export interface NagGlyph { width: number; d: string }

export const NAG_GLYPHS: Record<number, NagGlyph> = {
  18: { width: 22, d: 'M1.5 8h8M5.5 4v8M13 8h7.5' },
  16: { width: 16, d: 'M8 1.5v8M4 5.5h8M4 13.5h8' },
  14: { width: 16, d: 'M8 1v6.5M4.75 4.25h6.5M3.5 10.75h9M3.5 14.25h9' },
  10: { width: 16, d: 'M3 5.75h10M3 10.25h10' },
  13: { width: 16, d: 'M8 8C6.4 5.6 5.3 4.8 4 4.8a3.2 3.2 0 0 0 0 6.4c1.3 0 2.4-.8 4-3.2s2.7-3.2 4-3.2a3.2 3.2 0 0 1 0 6.4c-1.3 0-2.4-.8-4-3.2z' },
  15: { width: 16, d: 'M3.5 1.75h9M3.5 5.25h9M8 8.5V15M4.75 11.75h6.5' },
  17: { width: 16, d: 'M4 2.5h8M8 6.5v8M4 10.5h8' },
  19: { width: 22, d: 'M1.5 8H9M12.5 8h8M16.5 4v8' },
  7: { width: 16, d: 'M3 3h10v10H3z' },
  22: { width: 16, d: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0zM8.6 8a.6.6 0 1 1-1.2 0 .6.6 0 0 1 1.2 0z' },
  32: { width: 19, d: 'M5 14V2.5M2 5.5l3-3 3 3M14 14V2.5M11 5.5l3-3 3 3' },
  36: { width: 16, d: 'M8 14V2.5M4 6.5l4-4 4 4' },
  40: { width: 16, d: 'M2 8h12M10 4l4 4-4 4' },
  132: { width: 16, d: 'M14 5H2.5M5.25 2.25 2.5 5l2.75 2.75M2 11h11.5M10.75 8.25 13.5 11l-2.75 2.75' },
  44: { width: 16, d: 'M2.5 2h11M2.5 5.5h11M8 11.5C6.4 9.2 5.3 8.5 4.2 8.5a3 3 0 0 0 0 6c1.1 0 2.2-.7 3.8-3s2.7-3 3.8-3a3 3 0 0 1 0 6c-1.1 0-2.2-.7-3.8-3z' },
  26: { width: 16, d: 'M13.5 8a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z' },
  239: { width: 16, d: 'M4 6h8M4 10h8M5.5 3 1.5 8l4 5M10.5 3l4 5-4 5' },
  240: { width: 16, d: 'M2.5 10.5 8.5 4.5M5.5 13.5l6-6M6 2.5h7.5V10' },
  241: { width: 16, d: 'M2.5 2.5h11v11h-11zM8 2.5v11M2.5 8h11' },
  242: { width: 16, d: 'M3.5 2.5 7.5 8l-4 5.5M8.5 2.5l4 5.5-4 5.5' },
  243: { width: 16, d: 'M12.5 2.5 8.5 8l4 5.5M7.5 2.5l-4 5.5 4 5.5' },
  246: { width: 16, d: 'M1.5 6H10v8.5H1.5zM6 6V1.5h8.5V10H10' },
  146: { width: 16, d: 'M4 13.5v-11l8 11v-11' },
  140: { width: 16, d: 'M8 2.5 14 13.5H2z' },
  141: { width: 16, d: 'M8 13.5 2 2.5h12z' },
}

/**
 * Attributi dell'<svg> di un simbolo. Stanno tutti sull'elemento e non in un foglio di stile, perché lo stesso HTML
 * va nell'editor, nella legenda e nel PDF. `label` è il significato, per i lettori di schermo.
 */
export const nagGlyphAttrs = (glyph: NagGlyph, label: string): Record<string, string> => ({
  viewBox: `0 0 ${glyph.width} 16`,
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '1.7',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  role: 'img',
  'aria-label': label,
  style: `display: inline-block; width: ${glyph.width / 16}em; height: 1em; vertical-align: -0.12em;`,
})
