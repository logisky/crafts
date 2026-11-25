// What the sheet and the panel show for a verdict: cell tints, and the model
// answer as text. Pure, so index.html only wires it up.

import type {CellLayout} from 'logisheets-web'
import {cellName, cellsOf} from './a1'
import type {LessonStatus} from './check'
import {reasonText, t} from './i18n'
import {say} from './sheet'
import type {Lesson, Locale} from './types'

// Opaque pastels: the host multiplies a tint over the cell, so the text
// under it stays legible.
const TINT = {
    pending: '#fef3c7',
    ok: '#dcfce7',
    bad: '#fee2e2',
}

/**
 * A tint on every checked cell: to do, right or wrong, the reason in the
 * tooltip. A quiet target is tinted as one, so the sheet does not point at
 * the cell the learner is meant to find.
 */
export function cellLayouts(
    lesson: Lesson,
    status: LessonStatus,
    sheetIdx: number,
    locale: Locale
): CellLayout[] {
    const out: CellLayout[] = []
    lesson.targets.forEach((target, i) => {
        const ts = status.targets[i]
        for (const c of ts.cells) {
            const v = c.verdict
            let background = TINT[v.state]
            let tooltip: string | undefined =
                v.state === 'bad' ? reasonText(v.reason, locale) : undefined
            if (target.quiet) {
                if (ts.state !== 'ok') continue
                background = TINT.ok
                tooltip = undefined
            }
            out.push({
                sheetIdx,
                row: c.at.row,
                col: c.at.col,
                background,
                tooltip,
            })
        }
    })
    return out
}

export interface AnswerLine {
    cell: string
    formula: string
    /** "fill to C4:C11" when one formula serves the whole range. */
    fill?: string
}

/**
 * The model answer, one line per formula the learner would type: the
 * targets' cells first, then fixes to cells no target checks (a value the
 * lesson laid out wrong on purpose).
 */
export function answerLines(lesson: Lesson, locale: Locale): AnswerLine[] {
    const out: AnswerLine[] = []
    const checked = new Set<string>()
    for (const target of lesson.targets) {
        for (const p of cellsOf(target.cells)) checked.add(cellName(p))
        const cells = cellsOf(target.cells).map(cellName)
        const answered = cells.filter((c) => c in lesson.solution)
        if (answered.length === 0) continue
        if (answered.length === cells.length && cells.length > 1)
            out.push({
                cell: cells[0],
                formula: say(lesson.solution[cells[0]], locale),
                fill: t(locale, 'answerFill', {range: target.cells}),
            })
        else
            for (const c of answered)
                out.push({cell: c, formula: say(lesson.solution[c], locale)})
    }
    for (const [cell, formula] of Object.entries(lesson.solution))
        if (!checked.has(cell)) out.push({cell, formula: say(formula, locale)})
    return out
}
