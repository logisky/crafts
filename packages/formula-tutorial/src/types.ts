// The lesson model. A lesson is plain data: what to put on the sheet, which
// cells to check, and what to say. Everything the panel shows and everything
// the checker judges comes from here, so a lesson can be self-tested against
// the real engine without any UI (see __tests__/lessons.test.ts).

import type {ShortcutId} from './shortcuts'

/** Text in both languages the craft speaks. */
export interface I18n {
    en: string
    'zh-CN': string
}

export type Locale = keyof I18n

/** A value put on the sheet before the lesson starts. */
export interface SetupCell {
    /** A1 address, e.g. 'B3'. */
    cell: string
    /**
     * A number, a text, or a formula (a string starting with `=`). Text that
     * the learner reads is an {@link I18n}, written in the host's language.
     */
    value?: number | string | I18n
    /** Header style: bold on a light grey fill. */
    header?: boolean
    /** Number format, e.g. '0.00' or '0%'. */
    numFmt?: string
}

/** What a checked cell must hold. */
export type Expect =
    /** Relative tolerance, 1e-9 by default. */
    | {number: number; tolerance?: number}
    /**
     * Matches either language's text, or any of a list of spellings, ignoring
     * case and surrounding spaces unless asked not to.
     */
    | {text: string | I18n | string[]; caseSensitive?: boolean}
    | {bool: boolean}
    /** An error value such as '#DIV/0!'. */
    | {error: string}

/** A known wrong value and what it says about how the learner got it. */
export interface Trap {
    /** One for every cell of the target, or one per cell (row-major). */
    value: Expect | Expect[]
    say: I18n
    /**
     * Cell contents that reproduce this mistake. Only the self-test uses it:
     * writing them must make the target report this trap.
     */
    via: Record<string, string>
}

export interface Target {
    /** 'E2' or a rectangle 'E2:E11'. */
    cells: string
    /** What the cells are, as the task list names them. */
    label: I18n
    /** One for every cell, or one per cell (row-major). */
    expect: Expect | Expect[]
    /** The cell must hold a formula; a typed constant does not count. */
    formula?: boolean
    /** Functions the formula must call, all of them. Upper case. */
    uses?: string[]
    /** Functions the formula must not call. Upper case. */
    avoids?: string[]
    traps?: Trap[]
    /**
     * Don't point at the cells: the task list neither names nor locates them
     * and they are only tinted once solved. For a lesson whose job is FINDING
     * the cell.
     */
    quiet?: boolean
}

export interface Lesson {
    /** Progress is stored under this; never rename one that has shipped. */
    id: string
    title: I18n
    /**
     * Manager Lin, in her own voice: what happened in the shop, what she
     * needs worked out, and where it goes. The WHY and the WHAT, never the
     * how: no function names, no technique.
     */
    ask: I18n
    /**
     * The one thing this lesson teaches, shown up front and highlighted:
     * the idea plus its general form (`SUMIF(range, criteria, sum_range)`),
     * not this lesson's formula. Text in `backticks` is set as code.
     */
    point: I18n
    /** Shortcuts that go with the point, shown as key caps. Never checked. */
    keys?: ShortcutId[]
    setup: SetupCell[]
    /**
     * The cell selected when the lesson opens. Defaults to the first target;
     * set it when finding that cell is the exercise.
     */
    start?: string
    /** Column widths in Excel character units, by column letter. */
    colWidths?: Record<string, number>
    targets: Target[]
    /**
     * The model answer, cell by cell; an {@link I18n} when what to type
     * depends on the language the sheet was laid out in. The self-test writes it and expects
     * every target to pass; "Show answer" displays it, never fills it in.
     */
    solution: Record<string, string | I18n>
    /** One sentence shown once the lesson passes. */
    recap?: I18n
}

export interface Chapter {
    id: string
    title: I18n
    lessons: Lesson[]
}
