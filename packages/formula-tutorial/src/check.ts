// Judging a lesson. Pure: it takes what the cells hold and returns a verdict,
// so the same code runs in the panel and in the self-tests.
//
// Order, per cell (design/formula-tutorial.md §4.2):
//   empty                         → pending (no complaint yet)
//   formula required, none given  → bad: needFormula
//   value matches:
//     a required function missing → bad: needFn
//     a forbidden function used   → bad: avoidFn
//     otherwise                   → ok
//   value wrong:
//     matches a known mistake     → bad: that trap's diagnosis
//     a function rule broken      → bad: needFn / avoidFn
//     otherwise                   → bad: wrong
// A trap comes before the function rules because it says more: COUNT over a
// text column is better told "COUNT only counts numbers" than "use COUNTA".
// The expected value is never revealed here; that is what "Show answer" is for.

import type {Value} from 'logisheets-web'
import {cellsOf, type Coord} from './a1'
import {functionsUsed} from './formula'
import type {Expect, I18n, Lesson, Target} from './types'

/** The two things the checker reads from a cell. */
export interface CellContent {
    value: Value
    /** Without the leading `=`; '' when the cell holds no formula. */
    formula: string
}

export type Reason =
    | {kind: 'needFormula'}
    | {kind: 'needFn'; fn: string}
    | {kind: 'avoidFn'; fn: string}
    | {kind: 'trap'; say: I18n}
    | {kind: 'wrong'}

export type CellVerdict =
    {state: 'pending'} | {state: 'ok'} | {state: 'bad'; reason: Reason}

export interface CellResult {
    at: Coord
    verdict: CellVerdict
}

export interface TargetStatus {
    state: 'pending' | 'ok' | 'bad'
    cells: CellResult[]
    ok: number
    bad: number
    pending: number
    /**
     * The wrong cell the task list explains: the first one, row-major, that
     * matches a known mistake, else the first wrong one. A trap names what
     * went wrong; another cell of the same mistake may only miss a function
     * because its value happened to come out right.
     */
    firstBad?: {at: Coord; reason: Reason}
}

export interface LessonStatus {
    passed: boolean
    targets: TargetStatus[]
}

/** The i-th entry of a one-or-per-cell list. */
export function nth<T>(v: T | T[], i: number): T {
    return Array.isArray(v) ? v[i] : v
}

function textVariants(t: string | I18n | string[]): string[] {
    if (typeof t === 'string') return [t]
    if (Array.isArray(t)) return t
    return [t.en, t['zh-CN']]
}

export function matches(value: Value, expect: Expect): boolean {
    if (value === 'empty') return false
    if ('number' in expect) {
        if (value.type !== 'number') return false
        const tol = expect.tolerance ?? 1e-9
        const diff = Math.abs(value.value - expect.number)
        return diff <= tol * Math.max(1, Math.abs(expect.number))
    }
    if ('text' in expect) {
        if (value.type !== 'str') return false
        const got = value.value.trim()
        return textVariants(expect.text).some((t) =>
            expect.caseSensitive
                ? got === t
                : got.toLowerCase() === t.toLowerCase()
        )
    }
    if ('bool' in expect)
        return value.type === 'bool' && value.value === expect.bool
    return value.type === 'error' && value.value === expect.error
}

export function judgeCell(
    content: CellContent,
    target: Target,
    index: number
): CellVerdict {
    const {value, formula} = content
    if (value === 'empty' && formula === '') return {state: 'pending'}
    if (target.formula && formula === '')
        return {state: 'bad', reason: {kind: 'needFormula'}}
    const fnRule = functionRule(formula, target)
    if (matches(value, nth(target.expect, index)))
        return fnRule ? {state: 'bad', reason: fnRule} : {state: 'ok'}
    for (const trap of target.traps ?? [])
        if (matches(value, nth(trap.value, index)))
            return {state: 'bad', reason: {kind: 'trap', say: trap.say}}
    return {state: 'bad', reason: fnRule ?? {kind: 'wrong'}}
}

/** The first `uses` / `avoids` rule the formula breaks, if any. */
function functionRule(formula: string, target: Target): Reason | undefined {
    const used = functionsUsed(formula)
    for (const fn of target.uses ?? [])
        if (!used.has(fn)) return {kind: 'needFn', fn}
    for (const fn of target.avoids ?? [])
        if (used.has(fn)) return {kind: 'avoidFn', fn}
    return undefined
}

/**
 * Judge one target. `read` gives the content of a cell; the caller decides
 * where that comes from (a `getCells` result in the panel, the engine
 * directly in the tests).
 */
export function judgeTarget(
    target: Target,
    read: (at: Coord) => CellContent
): TargetStatus {
    const cells = cellsOf(target.cells).map((at, i) => ({
        at,
        verdict: judgeCell(read(at), target, i),
    }))
    const count = (s: CellVerdict['state']) =>
        cells.filter((c) => c.verdict.state === s).length
    const ok = count('ok')
    const bad = count('bad')
    const pending = count('pending')
    const first =
        cells.find(
            (c) => c.verdict.state === 'bad' && c.verdict.reason.kind === 'trap'
        ) ?? cells.find((c) => c.verdict.state === 'bad')
    return {
        state: bad > 0 ? 'bad' : pending > 0 ? 'pending' : 'ok',
        cells,
        ok,
        bad,
        pending,
        firstBad:
            first && first.verdict.state === 'bad'
                ? {at: first.at, reason: first.verdict.reason}
                : undefined,
    }
}

export function judgeLesson(
    lesson: Lesson,
    read: (at: Coord) => CellContent
): LessonStatus {
    const targets = lesson.targets.map((t) => judgeTarget(t, read))
    return {passed: targets.every((t) => t.state === 'ok'), targets}
}
