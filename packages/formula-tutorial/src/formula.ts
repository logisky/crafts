// Which functions a formula calls, read from its text.
//
// The engine hands back `CellInfo.formula` re-rendered from the AST, without
// the leading `=`. A function call is a name followed by `(`; the only places
// such a pattern can appear without being a call are string literals and
// quoted sheet names, so those are blanked out first. A defined name is never
// followed by `(`, so it is not mistaken for a function.

const CALL = /([A-Za-z_][A-Za-z0-9_.]*)\s*\(/g

/** Blank out `"…"` (with `""` escapes) and `'…'` (with `''` escapes). */
function stripQuoted(formula: string): string {
    let out = ''
    let quote: '"' | "'" | null = null
    for (let i = 0; i < formula.length; i++) {
        const ch = formula[i]
        if (quote) {
            if (ch === quote) {
                if (formula[i + 1] === quote) i++
                else quote = null
            }
            out += ' '
        } else if (ch === '"' || ch === "'") {
            quote = ch
            out += ' '
        } else {
            out += ch
        }
    }
    return out
}

/** Upper-case names of every function the formula calls, nested ones too. */
export function functionsUsed(formula: string): Set<string> {
    const out = new Set<string>()
    const text = stripQuoted(formula)
    for (const m of text.matchAll(CALL)) {
        let name = m[1].toUpperCase()
        // Newer functions are stored with a prefix in files (_xlfn.IFS).
        name = name.replace(/^_XLFN\./, '').replace(/^_XLWS\./, '')
        out.add(name)
    }
    return out
}
