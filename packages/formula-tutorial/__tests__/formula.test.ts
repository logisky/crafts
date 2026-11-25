import {describe, expect, it} from 'vitest'
import {functionsUsed} from '../src/formula'

const fns = (f: string) => [...functionsUsed(f)].sort()

describe('functionsUsed', () => {
    it('finds a plain call, upper-cased', () => {
        expect(fns('sum(D2:D11)')).toEqual(['SUM'])
    })

    it('finds nested calls', () => {
        expect(fns('IFERROR(VLOOKUP(A2,F:G,2,FALSE),"none")')).toEqual([
            'IFERROR',
            'VLOOKUP',
        ])
    })

    it('ignores parentheses inside strings, with "" escapes', () => {
        expect(fns('COUNTIF(A:A,"SUM(x)")&"say ""MAX(1)"""')).toEqual([
            'COUNTIF',
        ])
    })

    it('ignores a quoted sheet name that looks like a call', () => {
        expect(fns("'MAX(1)'!A1+ROUND(B2,2)")).toEqual(['ROUND'])
    })

    it('does not take references or names for calls', () => {
        expect(fns('A1*$B$1+TaxRate')).toEqual([])
    })

    it('tells ROUND from ROUNDUP', () => {
        expect(fns('ROUNDUP(A2,0)')).toEqual(['ROUNDUP'])
    })

    it('drops the _xlfn. prefix of newer functions', () => {
        expect(fns('_xlfn.IFS(A1>1,"a",TRUE,"b")')).toEqual(['IFS'])
    })

    it('reads dotted names whole', () => {
        expect(fns('STDEV.S(A1:A9)')).toEqual(['STDEV.S'])
    })
})
