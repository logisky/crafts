// The tutorial sheet: finding it, rebuilding it for a lesson, and reading the
// cells a lesson checks.
//
// There is one tutorial sheet. Starting a lesson wipes it — every row and
// column the lessons can reach is deleted, taking values, styles and sizes
// with it — and lays the lesson out, all in one transaction that is NOT
// undoable: Ctrl+Z must take back the learner's own edits, never the lesson's
// layout.
//
// Wiped, not replaced: swapping in a new sheet at the same tab position while
// it is on screen leaves the grid drawing the old one's cells and column
// widths. Deleting lines is an ordinary edit the view follows.

import type {CellInfo, EditPayload, SheetInfo} from 'logisheets-web'
import {colIndex, parseCell, parseRange, type Coord} from './a1'
import type {CellContent} from './check'
import type {I18n, Lesson, Locale} from './types'

/** The subset of `window.workbook` this craft uses. */
export interface Workbook {
    getAllSheetInfo(): Promise<readonly SheetInfo[] | unknown>
    getCells(params: {
        sheetIdx: number
        startRow: number
        startCol: number
        endRow: number
        endCol: number
    }): Promise<readonly CellInfo[] | unknown>
    handleTransaction(params: {
        transaction: {
            payloads: readonly EditPayload[]
            undoable: boolean
            temp: boolean
        }
    }): Promise<unknown>
    getVersion?(): Promise<number | unknown>
}

/**
 * The sheet's name in each language. The tab follows the host's language,
 * and the name is also how the craft finds its sheet again — so every name
 * ever shipped stays here, and lookups match any of them.
 */
export const SHEET_NAMES: Readonly<Record<Locale, string>> = {
    'zh-CN': '公式学堂',
    en: 'Formula Academy',
}
const SHEET_ALIASES: readonly string[] = Object.values(SHEET_NAMES)

/**
 * How much of the sheet a wipe clears. Well past anything a lesson lays out
 * (the largest is 202 rows) and the scribbles a learner leaves around it.
 */
const WIPE_ROWS = 1000
const WIPE_COLS = 60

const HEADER_FILL = {red: 0xf1, green: 0xf3, blue: 0xf5}

function asSheets(v: unknown): SheetInfo[] {
    return Array.isArray(v) ? (v as SheetInfo[]) : []
}

export async function commit(
    wb: Workbook,
    payloads: readonly EditPayload[],
    undoable = false
): Promise<void> {
    if (payloads.length === 0) return
    const r = (await wb.handleTransaction({
        transaction: {payloads, undoable, temp: false},
    })) as {
        status?: {type?: string}
        errorMessage?: string
        msg?: string
    } | null
    // A rejected transaction resolves with an error status and an
    // `errorMessage` naming the payload (or with an ErrorMessage) rather
    // than throwing.
    if (!r || r.status?.type !== 'ok')
        throw new Error(r?.errorMessage ?? r?.msg ?? 'transaction rejected')
}

export async function findTutorialSheet(
    wb: Workbook
): Promise<{idx: number; name: string} | null> {
    const sheets = asSheets(await wb.getAllSheetInfo())
    const idx = sheets.findIndex((s) => SHEET_ALIASES.includes(s.name))
    return idx < 0 ? null : {idx, name: sheets[idx].name}
}

/** Rename the sheet into the current language. Best-effort: a cosmetic tab. */
export async function renameToLocale(
    wb: Workbook,
    locale: Locale
): Promise<void> {
    const found = await findTutorialSheet(wb)
    if (!found || found.name === SHEET_NAMES[locale]) return
    try {
        await commit(wb, [
            {
                type: 'sheetRename',
                value: {idx: found.idx, newName: SHEET_NAMES[locale]},
            },
        ])
    } catch {
        // The learner has a sheet of that name already: keep ours as it is.
    }
}

export function say(t: I18n | string, locale: Locale): string {
    return typeof t === 'string' ? t : t[locale]
}

/** The cell writes and styles that lay a lesson out on sheet `sheetIdx`. */
export function setupPayloads(
    lesson: Lesson,
    sheetIdx: number,
    locale: Locale
): EditPayload[] {
    const out: EditPayload[] = []
    for (const c of lesson.setup) {
        const {row, col} = parseCell(c.cell)
        if (c.value !== undefined) {
            const content =
                typeof c.value === 'number'
                    ? String(c.value)
                    : say(c.value, locale)
            out.push({
                type: 'cellInput',
                value: {sheetIdx, row, col, content},
            })
        }
        if (c.header)
            out.push({
                type: 'cellStyleUpdate',
                value: {
                    sheetIdx,
                    row,
                    col,
                    ty: {
                        setFontBold: true,
                        setPatternFill: {
                            patternType: 'solid',
                            fgColor: HEADER_FILL,
                        },
                    },
                },
            } as EditPayload)
        if (c.numFmt)
            out.push({
                type: 'cellStyleUpdate',
                value: {sheetIdx, row, col, ty: {setNumFmt: c.numFmt}},
            } as EditPayload)
    }
    for (const [letters, width] of Object.entries(lesson.colWidths ?? {}))
        out.push({
            type: 'setColWidth',
            value: {sheetIdx, col: colIndex(letters), width},
        })
    return out
}

/**
 * Lay `lesson` out on a clean tutorial sheet, creating it if there is none,
 * in one non-undoable transaction. Returns the sheet's index.
 */
export async function startLesson(
    wb: Workbook,
    lesson: Lesson,
    locale: Locale
): Promise<number> {
    const sheets = asSheets(await wb.getAllSheetInfo())
    const name = SHEET_NAMES[locale]
    const existing = sheets.findIndex((s) => SHEET_ALIASES.includes(s.name))
    const idx = existing < 0 ? sheets.length : existing
    // Another sheet may already hold this language's name (two tutorial
    // sheets, one per language); then the rebuilt tab keeps its old name.
    const taken = sheets.some((s, i) => i !== existing && s.name === name)
    const finalName = existing >= 0 && taken ? sheets[existing].name : name
    const payloads: EditPayload[] =
        existing < 0
            ? [{type: 'createSheet', value: {idx, newName: finalName}}]
            : [
                  {
                      type: 'deleteRows',
                      value: {sheetIdx: idx, start: 0, count: WIPE_ROWS},
                  },
                  {
                      type: 'deleteCols',
                      value: {sheetIdx: idx, start: 0, count: WIPE_COLS},
                  },
              ]
    if (existing >= 0 && sheets[existing].name !== finalName)
        payloads.push({type: 'sheetRename', value: {idx, newName: finalName}})
    payloads.push(...setupPayloads(lesson, idx, locale))
    await commit(wb, payloads)
    return idx
}

/**
 * Read every cell a lesson checks: one `getCells` per target rectangle.
 * Returns the reader the checker takes.
 */
export async function readTargets(
    wb: Workbook,
    sheetIdx: number,
    lesson: Lesson
): Promise<(at: Coord) => CellContent> {
    const seen = new Map<string, CellContent>()
    for (const t of lesson.targets) {
        const r = parseRange(t.cells)
        const res = await wb.getCells({sheetIdx, ...r})
        if (!Array.isArray(res)) continue
        const width = r.endCol - r.startCol + 1
        ;(res as CellInfo[]).forEach((info, i) => {
            const row = r.startRow + Math.floor(i / width)
            const col = r.startCol + (i % width)
            seen.set(`${row},${col}`, {
                value: info.value,
                formula: info.formula ?? '',
            })
        })
    }
    return (at) =>
        seen.get(`${at.row},${at.col}`) ?? {value: 'empty', formula: ''}
}
