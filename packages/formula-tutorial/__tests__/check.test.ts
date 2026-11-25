import {describe, expect, it} from 'vitest'
import type {Value} from 'logisheets-web'
import {judgeCell, judgeTarget, matches} from '../src/check'
import type {Target} from '../src/types'

const num = (value: number): Value => ({type: 'number', value})
const str = (value: string): Value => ({type: 'str', value})
const say = {en: 'trap', 'zh-CN': '陷阱'}

describe('matches', () => {
    it('compares numbers with a relative tolerance', () => {
        expect(matches(num(0.1 + 0.2), {number: 0.3})).toBe(true)
        expect(matches(num(121.501), {number: 121.5})).toBe(false)
        expect(matches(num(121.5), {number: 121.5, tolerance: 1e-3})).toBe(true)
    })

    it('takes either language and ignores case and spaces', () => {
        const total = {text: {en: 'Total', 'zh-CN': '合计'}}
        expect(matches(str(' total '), total)).toBe(true)
        expect(matches(str('合计'), total)).toBe(true)
        expect(matches(str('Sum'), total)).toBe(false)
    })

    it('never matches an empty cell or the wrong type', () => {
        expect(matches('empty', {number: 0})).toBe(false)
        expect(matches(str('5'), {number: 5})).toBe(false)
        expect(
            matches({type: 'error', value: '#DIV/0!'}, {error: '#DIV/0!'})
        ).toBe(true)
    })
})

describe('judgeCell', () => {
    const t: Target = {
        cells: 'H3',
        label: say,
        expect: {number: 4},
        uses: ['COUNTA'],
        traps: [{value: {number: 0}, say, via: {}}],
    }

    it('leaves an empty cell pending', () => {
        expect(judgeCell({value: 'empty', formula: ''}, t, 0)).toEqual({
            state: 'pending',
        })
    })

    it('passes the right value from the right function', () => {
        expect(
            judgeCell({value: num(4), formula: 'COUNTA(E2:E11)'}, t, 0).state
        ).toBe('ok')
    })

    it('fails the right value typed in as a constant', () => {
        expect(judgeCell({value: num(4), formula: ''}, t, 0)).toEqual({
            state: 'bad',
            reason: {kind: 'needFn', fn: 'COUNTA'},
        })
    })

    it('names the trap before the missing function', () => {
        expect(
            judgeCell({value: num(0), formula: 'COUNT(E2:E11)'}, t, 0)
        ).toEqual({state: 'bad', reason: {kind: 'trap', say}})
    })

    it('falls back to the function rule, then to wrong', () => {
        expect(
            judgeCell({value: num(3), formula: 'COUNT(E2:E10)'}, t, 0)
        ).toEqual({state: 'bad', reason: {kind: 'needFn', fn: 'COUNTA'}})
        expect(
            judgeCell({value: num(3), formula: 'COUNTA(E2:E10)'}, t, 0)
        ).toEqual({state: 'bad', reason: {kind: 'wrong'}})
    })

    it('rejects a forbidden function even with the right value', () => {
        const avoid: Target = {...t, uses: [], avoids: ['VLOOKUP']}
        expect(
            judgeCell({value: num(4), formula: 'VLOOKUP(1,A:B,2)'}, avoid, 0)
        ).toEqual({state: 'bad', reason: {kind: 'avoidFn', fn: 'VLOOKUP'}})
    })

    it('demands a formula when asked', () => {
        const f: Target = {
            cells: 'D2',
            label: say,
            expect: {number: 216},
            formula: true,
        }
        expect(judgeCell({value: num(216), formula: ''}, f, 0)).toEqual({
            state: 'bad',
            reason: {kind: 'needFormula'},
        })
        expect(judgeCell({value: num(216), formula: 'B2*C2'}, f, 0).state).toBe(
            'ok'
        )
    })
})

describe('judgeTarget', () => {
    const t: Target = {
        cells: 'D2:D4',
        label: say,
        expect: [{number: 1}, {number: 2}, {number: 3}],
    }

    it('is pending while unfinished and nothing is wrong', () => {
        const s = judgeTarget(t, ({row}) =>
            row === 1
                ? {value: num(1), formula: ''}
                : {value: 'empty', formula: ''}
        )
        expect(s).toMatchObject({state: 'pending', ok: 1, pending: 2, bad: 0})
    })

    it('reports the first wrong cell, row-major', () => {
        const s = judgeTarget(t, ({row}) => ({
            value: num(row === 1 ? 1 : 9),
            formula: '',
        }))
        expect(s.state).toBe('bad')
        expect(s.bad).toBe(2)
        expect(s.firstBad?.at).toEqual({row: 2, col: 3})
    })

    it('is ok when every cell is', () => {
        const s = judgeTarget(t, ({row}) => ({value: num(row), formula: ''}))
        expect(s.state).toBe('ok')
    })
})

describe('which wrong cell is explained', () => {
    it('prefers a cell matching a known mistake over an earlier one', () => {
        const t: Target = {
            cells: 'E2:E3',
            label: say,
            expect: [{number: 500}, {number: 0}],
            uses: ['AND'],
            traps: [{value: [{number: 500}, {number: 500}], say, via: {}}],
        }
        // Row 2 came out right by luck (OR instead of AND); row 3 shows it.
        const s = judgeTarget(t, () => ({
            value: num(500),
            formula: 'IF(OR(1,0),500,0)',
        }))
        expect(s.firstBad).toEqual({
            at: {row: 2, col: 4},
            reason: {kind: 'trap', say},
        })
    })
})
