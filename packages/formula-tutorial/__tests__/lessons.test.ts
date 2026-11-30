// Every lesson, run against the real engine (design/formula-tutorial.md §9).
//
// Expected values are worked out by hand in the lesson files; this is what
// keeps them honest. For each lesson:
//   1. after setup, nothing the learner has to fill in is judged yet;
//   2. the model answer passes, in both languages;
//   3. each known mistake, reproduced, gets its own diagnosis;
//   4. the expected values typed in as constants do NOT pass wherever the
//      lesson asks for a formula or a function.

import {afterEach, describe, expect, it} from 'vitest'
import {handle} from 'logisheets/wasm/logisheets_wasm_server'
import type {EditPayload} from 'logisheets-web'
import {cellName, cellsOf, parseCell} from '../src/a1'
import {judgeLesson, judgeTarget, nth} from '../src/check'
import {CHAPTERS, LESSONS} from '../src/lessons'
import {
    commit,
    readTargets,
    say,
    startLesson,
    type Workbook,
} from '../src/sheet'
import type {Expect, I18n, Lesson, Locale, Target} from '../src/types'

// Every test opens its own book in the one wasm instance; without releasing
// them each test runs slower than the last, until vitest's worker RPC times
// out partway through the course.
const opened: number[] = []
afterEach(() => {
    for (const id of opened.splice(0)) handle('release', id)
})

function newBook(): Workbook {
    const id = handle('newWorkbook', null) as number
    opened.push(id)
    const call = (method: string, value?: unknown) =>
        Promise.resolve(
            handle(value === undefined ? method : {method, value}, id)
        )
    return {
        getAllSheetInfo: () => call('getAllSheetInfo'),
        getCells: (p) => call('getCells', p),
        handleTransaction: (p) => call('handleTransaction', p),
    }
}

async function write(
    wb: Workbook,
    sheetIdx: number,
    cells: Record<string, string | I18n>,
    locale: Locale = 'zh-CN'
): Promise<void> {
    const payloads: EditPayload[] = Object.entries(cells).map(
        ([a1, content]) => ({
            type: 'cellInput',
            value: {sheetIdx, ...parseCell(a1), content: say(content, locale)},
        })
    )
    await commit(wb, payloads, true)
}

async function start(lesson: Lesson, locale: Locale = 'zh-CN') {
    const wb = newBook()
    const idx = await startLesson(wb, lesson, locale)
    const judge = async () =>
        judgeLesson(lesson, await readTargets(wb, idx, lesson))
    return {wb, idx, judge}
}

/** Why a target is not ok, readably, for failure messages. */
function explain(
    lesson: Lesson,
    status: Awaited<ReturnType<typeof judgeLesson>>
) {
    return status.targets
        .map((t, i) =>
            t.state === 'ok'
                ? null
                : `${lesson.targets[i].cells}: ${t.state} ` +
                  JSON.stringify(
                      t.cells
                          .filter((c) => c.verdict.state !== 'ok')
                          .slice(0, 3)
                          .map((c) => [cellName(c.at), c.verdict])
                  )
        )
        .filter(Boolean)
        .join('\n')
}

/** An expected value as the learner would type it, or null if it can't be. */
function typed(e: Expect): string | null {
    if ('number' in e) return String(e.number)
    if ('text' in e)
        return typeof e.text === 'string'
            ? e.text
            : Array.isArray(e.text)
              ? e.text[0]
              : e.text['zh-CN']
    if ('bool' in e) return e.bool ? 'TRUE' : 'FALSE'
    return null
}

const strict = (t: Target) => !!t.formula || (t.uses ?? []).length > 0

describe('the course', () => {
    it('never reuses a lesson id', () => {
        const ids = LESSONS.map((l) => l.id)
        expect(new Set(ids).size).toBe(ids.length)
    })

    it('has every chapter non-empty', () => {
        for (const c of CHAPTERS) expect(c.lessons.length).toBeGreaterThan(0)
    })

    it('only answers cells a target checks or the setup laid out', () => {
        for (const l of LESSONS) {
            const known = new Set([
                ...l.targets.flatMap((t) => cellsOf(t.cells).map(cellName)),
                ...l.setup.map((c) => c.cell),
            ])
            for (const a1 of Object.keys(l.solution))
                expect(known, `${l.id} ${a1}`).toContain(a1)
        }
    })

    it('says what to do and what it teaches, in both languages', () => {
        for (const l of LESSONS)
            for (const loc of ['zh-CN', 'en'] as const) {
                expect(l.ask[loc].trim(), `${l.id} ask ${loc}`).not.toBe('')
                expect(l.point[loc].trim(), `${l.id} point ${loc}`).not.toBe('')
            }
    })

    // The key idea is always on screen; if it spelled out the formula, the
    // lesson would be copy-typing. The answer has its own button.
    it('never gives the answer away in the key idea', () => {
        for (const l of LESSONS)
            for (const answer of Object.values(l.solution))
                for (const loc of ['zh-CN', 'en'] as const) {
                    const formula = say(answer, loc)
                    if (!formula.startsWith('=')) continue
                    const bare = (s: string) => s.replace(/\s+/g, '')
                    expect(
                        bare(l.point[loc]),
                        `${l.id} point ${loc} shows ${formula}`
                    ).not.toContain(bare(formula.slice(1)))
                }
    })
})

describe.each(LESSONS.map((l) => [l.id, l] as const))('%s', (_id, lesson) => {
    it('starts with nothing judged that the learner has to fill', async () => {
        const setUp = new Set(lesson.setup.map((c) => c.cell))
        const {judge} = await start(lesson)
        const status = await judge()
        expect(status.passed).toBe(false)
        status.targets.forEach((t, i) => {
            const cells = cellsOf(lesson.targets[i].cells).map(cellName)
            if (!cells.some((c) => setUp.has(c)))
                expect(t.state, lesson.targets[i].cells).toBe('pending')
        })
    })

    it.each(['zh-CN', 'en'] as const)(
        'passes with the model answer (%s)',
        async (locale) => {
            const {wb, idx, judge} = await start(lesson, locale)
            await write(wb, idx, lesson.solution, locale)
            const status = await judge()
            expect(status.passed, explain(lesson, status)).toBe(true)
        }
    )

    const traps = lesson.targets.flatMap((t, ti) =>
        (t.traps ?? []).map(
            (trap, k) => [`${t.cells} #${k + 1}`, ti, trap] as const
        )
    )
    if (traps.length > 0)
        it.each(traps)('names the mistake %s', async (_name, ti, trap) => {
            const {wb, idx} = await start(lesson)
            await write(wb, idx, trap.via)
            const read = await readTargets(wb, idx, lesson)
            const status = judgeTarget(lesson.targets[ti], read)
            expect(status.firstBad?.reason).toEqual({
                kind: 'trap',
                say: trap.say,
            })
        })

    it('does not pass typed-in constants where a formula is asked for', async () => {
        const {wb, idx, judge} = await start(lesson)
        const constants: Record<string, string> = {}
        for (const t of lesson.targets)
            cellsOf(t.cells).forEach((at, i) => {
                const v = typed(nth(t.expect, i))
                if (v !== null) constants[cellName(at)] = v
            })
        await write(wb, idx, constants)
        const status = await judge()
        status.targets.forEach((t, i) => {
            const target = lesson.targets[i]
            if (strict(target)) expect(t.state, target.cells).toBe('bad')
            else expect(t.state, target.cells).toBe('ok')
        })
    })
})

describe('rebuilding the sheet', () => {
    it('reuses the tutorial sheet, renamed into the new language', async () => {
        const wb = newBook()
        const first = await startLesson(wb, LESSONS[0], 'zh-CN')
        expect(first).toBe(1) // after the workbook's own Sheet1
        const again = await startLesson(wb, LESSONS[1], 'en')
        expect(again).toBe(1)
        const names = ((await wb.getAllSheetInfo()) as {name: string}[]).map(
            (s) => s.name
        )
        expect(names).toEqual(['Sheet1', 'Formula Academy'])
    })

    it('leaves nothing of the previous lesson behind', async () => {
        const wb = newBook()
        const idx = await startLesson(wb, LESSONS[0], 'zh-CN')
        await write(wb, idx, {Z50: '123'})
        await startLesson(wb, LESSONS[0], 'zh-CN')
        const cells = (await wb.getCells({
            sheetIdx: idx,
            startRow: 49,
            startCol: 25,
            endRow: 49,
            endCol: 25,
        })) as {value: unknown}[]
        expect(cells[0].value).toBe('empty')
    })
})

describe('wiping the sheet', () => {
    it('takes styles with it, not only values', async () => {
        const wb = newBook()
        // 3.1 puts a bold header in A1; 0.1 puts one there too, then nothing
        // in A6, where 3.1 had an item name.
        const idx = await startLesson(wb, findLessonOrThrow('abs-tax'), 'en')
        await startLesson(wb, findLessonOrThrow('enter-values'), 'en')
        const [a6] = (await wb.getCells({
            sheetIdx: idx,
            startRow: 5,
            startCol: 0,
            endRow: 5,
            endCol: 0,
        })) as {value: unknown}[]
        expect(a6.value).toBe('empty')
        const [b1] = (await wb.getCells({
            sheetIdx: idx,
            startRow: 0,
            startCol: 1,
            endRow: 0,
            endCol: 1,
        })) as {style: {numFmt?: string; formatter?: string}}[]
        // B1 was the 6% tax rate; now it is the "Price" header, not a percent.
        expect(JSON.stringify(b1.style)).not.toContain('0%')
    })
})

function findLessonOrThrow(id: string) {
    const l = LESSONS.find((x) => x.id === id)
    if (!l) throw new Error(id)
    return l
}
