import {describe, expect, it} from 'vitest'
import type {Value} from 'logisheets-web'
import {judgeLesson} from '../src/check'
import {targetLine} from '../src/i18n'
import {findLesson} from '../src/lessons'
import {answerLines, cellLayouts} from '../src/view'

const num = (value: number): Value => ({type: 'number', value})

describe('a quiet target', () => {
    const lesson = findLesson('find-constant')!

    it('tints nothing and names no cell until it is solved', () => {
        // D6 still holds the stale constant.
        const status = judgeLesson(lesson, ({row}) =>
            row === 5
                ? {value: num(100), formula: ''}
                : {value: num(1), formula: 'B2*C2'}
        )
        expect(cellLayouts(lesson, status, 1, 'en')).toEqual([])
        const line = targetLine(lesson.targets[0], status.targets[0], 'en')
        expect(line.detail).not.toMatch(/D\d/)
    })
})

describe('a plain target', () => {
    const lesson = findLesson('enter-values')!

    it('tints each cell by its own verdict, with the reason as tooltip', () => {
        const status = judgeLesson(lesson, ({row}) =>
            row === 1
                ? {value: num(12), formula: ''}
                : row === 2
                  ? {value: num(21), formula: ''}
                  : {value: 'empty', formula: ''}
        )
        const l = cellLayouts(lesson, status, 1, 'en')
        expect(l.map((c) => c.background)).toEqual([
            '#dcfce7',
            '#fee2e2',
            '#fef3c7',
        ])
        expect(l[1].tooltip).toBe('Not the right result yet.')
        expect(targetLine(lesson.targets[0], status.targets[0], 'en')).toEqual({
            summary: '1 not right',
            detail: 'C3: Not the right result yet.',
        })
    })
})

describe('answerLines', () => {
    it('shows one formula and the range it fills', () => {
        expect(answerLines(findLesson('abs-tax')!, 'en')).toEqual([
            {cell: 'C4', formula: '=B4*(1+$B$1)', fill: 'fill to C4:C11'},
        ])
    })

    it('lists separate cells one by one', () => {
        expect(
            answerLines(findLesson('average-max-min')!, 'zh-CN').map(
                (a) => a.cell
            )
        ).toEqual(['H2', 'H3', 'H4'])
    })
})

describe('answerLines for a bug hunt', () => {
    it('lists a fix to a laid-out cell after the targets', () => {
        const lines = answerLines(findLesson('find-bugs')!, 'en')
        expect(lines.map((l) => l.cell)).toEqual([
            'D5',
            'D8',
            'E7',
            'H2',
            'C10',
        ])
    })
})
