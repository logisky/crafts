// The panel's own words, and how a verdict is put into them. Lesson text
// lives with the lessons; this is the chrome around it.

import {cellName} from './a1'
import type {Reason, TargetStatus} from './check'
import type {Locale, Target} from './types'

export const STRINGS = {
    'zh-CN': {
        title: '公式学堂',
        subtitle: '一课一个小任务，在真实的表格里学会公式',
        contents: '课程目录',
        chapter: '第 {n} 章',
        tasks: '任务',
        hint: '提示',
        hintMore: '再给一个提示',
        hintsUsed: '提示 {k}/{n}',
        showAnswer: '显示答案',
        answer: '答案',
        answerFill: '填充到 {range}',
        answerNote: '答案只显示，不会替你填。照着敲一遍，记得更牢。',
        reset: '重置本课',
        next: '下一课 →',
        passed: '本课完成！',
        courseDone: '全部课程完成！',
        cellsWrong: '{n} 格不对',
        cellsDone: '{ok}/{n}',
        needFormula: '这里要写公式，以 = 开头。',
        needFn: '这一课要用 {fn}。',
        avoidFn: '这一课先不用 {fn}。',
        wrong: '结果还不对。',
        pending: '待填',
        or: '或',
        initFailed: '初始化失败：',
        notReady: '表格还没准备好，请稍候。',
    },
    en: {
        title: 'Formula Academy',
        subtitle: 'One small task at a time, on a real sheet',
        contents: 'Contents',
        chapter: 'Chapter {n}',
        tasks: 'Tasks',
        hint: 'Hint',
        hintMore: 'Another hint',
        hintsUsed: 'Hints {k}/{n}',
        showAnswer: 'Show answer',
        answer: 'Answer',
        answerFill: 'fill to {range}',
        answerNote:
            'The answer is shown, not filled in. Typing it yourself makes it stick.',
        reset: 'Restart lesson',
        next: 'Next lesson →',
        passed: 'Lesson complete!',
        courseDone: 'Course complete!',
        cellsWrong: '{n} not right',
        cellsDone: '{ok}/{n}',
        needFormula: 'This needs a formula, starting with =.',
        needFn: 'This lesson wants {fn}.',
        avoidFn: 'Try it without {fn} this time.',
        wrong: 'Not the right result yet.',
        pending: 'To do',
        or: 'or',
        initFailed: 'Could not start: ',
        notReady: 'The sheet is not ready yet; one moment.',
    },
} satisfies Record<Locale, Record<string, string>>

export type StringKey = keyof (typeof STRINGS)['en']

/** Nearest language we speak, for whatever the host reports. */
export function pickLocale(tag: string | undefined): Locale {
    if (!tag) return 'zh-CN'
    if (tag === 'en' || tag === 'zh-CN') return tag
    const base = tag.replace('_', '-').split('-')[0].toLowerCase()
    return base === 'en' ? 'en' : 'zh-CN'
}

export function t(
    locale: Locale,
    key: StringKey,
    vars: Record<string, string | number> = {}
): string {
    return STRINGS[locale][key].replace(/\{(\w+)\}/g, (_, k) =>
        String(vars[k] ?? `{${k}}`)
    )
}

export function reasonText(reason: Reason, locale: Locale): string {
    switch (reason.kind) {
        case 'needFormula':
            return t(locale, 'needFormula')
        case 'needFn':
            return t(locale, 'needFn', {fn: reason.fn})
        case 'avoidFn':
            return t(locale, 'avoidFn', {fn: reason.fn})
        case 'trap':
            return reason.say[locale]
        case 'wrong':
            return t(locale, 'wrong')
    }
}

/** One task-list row: the summary after the label, and what went wrong. */
export function targetLine(
    target: Target,
    status: TargetStatus,
    locale: Locale
): {summary: string; detail?: string} {
    const n = status.cells.length
    if (status.state === 'ok') return {summary: n > 1 ? `${n}/${n}` : ''}
    if (status.state === 'pending')
        return {
            summary:
                n > 1 && status.ok > 0
                    ? t(locale, 'cellsDone', {ok: status.ok, n})
                    : t(locale, 'pending'),
        }
    const why = status.firstBad
        ? reasonText(status.firstBad.reason, locale)
        : ''
    if (n === 1) return {summary: '', detail: why}
    const summary = t(locale, 'cellsWrong', {n: status.bad})
    if (target.quiet || !status.firstBad) return {summary, detail: why}
    return {summary, detail: `${cellName(status.firstBad.at)}: ${why}`}
}
