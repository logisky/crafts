// A1 addresses ↔ 0-based coordinates. Lessons are written in A1 because that
// is what the learner reads on the sheet; the engine wants row/col.

export interface Coord {
    row: number
    col: number
}

export interface Rect {
    startRow: number
    startCol: number
    endRow: number
    endCol: number
}

/** 'A' → 0, 'Z' → 25, 'AA' → 26. */
export function colIndex(letters: string): number {
    let n = 0
    for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64)
    return n - 1
}

/** 0 → 'A', 26 → 'AA'. */
export function colLetter(col: number): string {
    let s = ''
    for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
        s = String.fromCharCode(65 + ((n - 1) % 26)) + s
    return s
}

export function parseCell(a1: string): Coord {
    const m = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(a1.trim())
    if (!m) throw new Error(`not a cell address: ${a1}`)
    return {row: Number(m[2]) - 1, col: colIndex(m[1])}
}

export function cellName(c: Coord): string {
    return `${colLetter(c.col)}${c.row + 1}`
}

/** 'E2' or 'E2:E11' → the rectangle, corners in either order. */
export function parseRange(a1: string): Rect {
    const [a, b = a] = a1.split(':')
    const p = parseCell(a)
    const q = parseCell(b)
    return {
        startRow: Math.min(p.row, q.row),
        startCol: Math.min(p.col, q.col),
        endRow: Math.max(p.row, q.row),
        endCol: Math.max(p.col, q.col),
    }
}

/** Every cell of a range, row-major — the order per-cell lists use. */
export function cellsOf(a1: string): Coord[] {
    const r = parseRange(a1)
    const out: Coord[] = []
    for (let row = r.startRow; row <= r.endRow; row++)
        for (let col = r.startCol; col <= r.endCol; col++) out.push({row, col})
    return out
}

/**
 * Build a cell map over a range: `fill('C2:C9', (r) => `=A${r}*B${r}`)`.
 * `r` is the 1-based row and `c` the column letter, as a formula spells them.
 */
export function fill(
    range: string,
    f: (r: number, c: string) => string
): Record<string, string> {
    const out: Record<string, string> = {}
    for (const p of cellsOf(range))
        out[cellName(p)] = f(p.row + 1, colLetter(p.col))
    return out
}
