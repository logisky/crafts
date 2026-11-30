// Chapter 3 — absolute references. Every lesson here is laid out so that a
// missing `$` copies the reference onto a blank, a header or the wrong line,
// and so gives a wrong value the checker can name (design §5).

import {fill} from '../a1'
import type {Chapter, Expect} from '../types'
import {AMOUNTS, PRODUCTS, T, headerRow, rows} from './data'

const TAX = 0.06
const N = AMOUNTS.length // 8 products
const TOTAL = AMOUNTS.reduce((a, b) => a + b, 0)

/**
 * What `=B{r}*(1+B{r-3})` filled down from C4 gives: the tax-rate reference
 * slides from B1 onto the blank B2, then the header B3, then the amounts.
 */
const taxSlid: Expect[] = AMOUNTS.map((amount, i): Expect => {
    if (i === 0) return {number: amount * (1 + TAX)}
    if (i === 1) return {number: amount} // B2 is blank: × (1 + 0)
    if (i === 2) return {error: '#VALUE!'} // B3 is the header text
    return {number: amount * (1 + AMOUNTS[i - 3])}
})

const TIMES = 9

export const ch3: Chapter = {
    id: 'ch3',
    title: {'zh-CN': '绝对引用', en: 'Absolute references'},
    lessons: [
        {
            id: 'abs-tax',
            title: {'zh-CN': '同一个税率', en: 'One tax rate for all'},
            ask: {
                'zh-CN':
                    '税率写在 B1。帮我把每样东西的含税金额算在 C4 到 C11。哪天税率调了，我只改 B1 这一格，整列都该跟着变。',
                en: "The tax rate is in B1. Work out each item's amount with tax in C4 to C11. If the rate ever changes, I want to edit B1 alone and have the whole column follow.",
            },
            point: {
                'zh-CN':
                    '往下填充时，引用会跟着移动；在列标和行号前加 `$` 就把它锁住，比如 `$A$1` 复制到哪里都指向 A1。编辑公式时把光标放在引用上按下面第一个键，就会自动加上 `$`。',
                en: "Filling down moves every reference with it; a `$` before the column and the row pins it, so `$A$1` points at A1 wherever it's copied. While editing, put the cursor on a reference and press the first key below to add the `$` signs.",
            },
            keys: ['cycleRef', 'fillDown'],
            setup: [
                {
                    cell: 'A1',
                    value: {'zh-CN': '税率', en: 'Tax rate'},
                    header: true,
                },
                {cell: 'B1', value: TAX, numFmt: '0%'},
                {cell: 'A3', value: T.item, header: true},
                {cell: 'B3', value: T.amount, header: true},
                {
                    cell: 'C3',
                    value: {'zh-CN': '含税金额', en: 'With tax'},
                    header: true,
                },
                ...rows(
                    4,
                    PRODUCTS.map((p, i) => [p.name, AMOUNTS[i]])
                ),
            ],
            colWidths: {A: 14, C: 12},
            targets: [
                {
                    cells: `C4:C${3 + N}`,
                    label: {'zh-CN': '含税金额', en: 'With tax'},
                    expect: AMOUNTS.map((a) => ({number: a * (1 + TAX)})),
                    formula: true,
                    traps: [
                        {
                            value: taxSlid,
                            say: {
                                'zh-CN':
                                    '往下填充后，税率的引用也跟着往下移了。把它锁成 $B$1。',
                                en: 'Filling down moved the tax-rate reference too. Pin it as $B$1.',
                            },
                            via: fill(
                                `C4:C${3 + N}`,
                                (r) => `=B${r}*(1+B${r - 3})`
                            ),
                        },
                    ],
                },
            ],
            solution: fill(`C4:C${3 + N}`, (r) => `=B${r}*(1+$B$1)`),
            recap: {
                'zh-CN': '$ 锁住它后面的那一部分：$B$1 行列都不动。',
                en: 'A $ pins the part after it: $B$1 keeps both column and row.',
            },
        },
        {
            id: 'times-table',
            title: {'zh-CN': '九九乘法表', en: 'Times table'},
            ask: {
                'zh-CN':
                    '周末常有爸妈带小朋友来，我想打一张九九乘法表送给他们，B2 到 J10 每格是左边的数乘上面的数。整张表只用一个公式写出来。',
                en: "I'd like to print a times table for the kids who come in with their parents: each cell in B2 to J10 is the number on its left times the number above it. Build the whole table from a single formula.",
            },
            point: {
                'zh-CN':
                    '`$` 可以只锁一半：`$A1` 锁列不锁行，`A$1` 锁行不锁列，这叫混合引用。往右复制时该不动的是列，往下复制时该不动的是行。按第一个键可在四种写法间轮换；先选中整片区域再输入公式，用第二个键一次填满。',
                en: 'A `$` can pin just one half: `$A1` pins the column, `A$1` pins the row. These are mixed references. Copying right, the column must stay; copying down, the row must. The first key cycles through the four forms; select the whole block first, type the formula, and confirm with the second key to fill it at once.',
            },
            keys: ['cycleRef', 'fillSelection'],
            setup: [
                ...Array.from({length: TIMES}, (_, i) => ({
                    cell: `${String.fromCharCode(66 + i)}1`,
                    value: i + 1,
                    header: true,
                })),
                ...Array.from({length: TIMES}, (_, i) => ({
                    cell: `A${i + 2}`,
                    value: i + 1,
                    header: true,
                })),
            ],
            colWidths: Object.fromEntries(
                Array.from({length: TIMES + 1}, (_, i) => [
                    String.fromCharCode(65 + i),
                    5,
                ])
            ),
            targets: [
                {
                    cells: 'B2:J10',
                    label: {'zh-CN': '乘法表', en: 'Times table'},
                    expect: Array.from({length: TIMES * TIMES}, (_, k) => ({
                        number: (Math.floor(k / TIMES) + 1) * ((k % TIMES) + 1),
                    })),
                    formula: true,
                },
            ],
            solution: fill('B2:J10', (r, c) => `=$A${r}*${c}$1`),
            recap: {
                'zh-CN': '$ 加在哪一边，哪一边就不动。',
                en: 'Whichever side has the $ is the side that stays.',
            },
        },
        {
            id: 'share-of-total',
            title: {'zh-CN': '占合计的比例', en: 'Share of the total'},
            ask: {
                'zh-CN':
                    '合计在 B10。帮我算出每样东西占合计的多少，放在 C2 到 C9。我想看看钱主要是哪几样挣的。',
                en: "The total is in B10. Work out each item's share of it in C2 to C9. I want to see which items bring in most of the money.",
            },
            point: {
                'zh-CN':
                    '每一行都除以同一个格子，那个格子就要用 `$` 锁住；不锁的话，填充后分母会滑到下面的空格，变成 `#DIV/0!`。结果是小数，0.126 就是 12.6%，想显示成百分比就套百分比格式，检查只看值。',
                en: 'When every row divides by the same cell, pin that cell with `$`. Otherwise filling down slides the divisor onto the blanks below and you get `#DIV/0!`. The result is a fraction, 0.126 being 12.6%; apply the percent format to show it that way. Only the value is checked.',
            },
            keys: ['cycleRef', 'fillDown', 'percent'],
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.amount,
                    {'zh-CN': '占比', en: 'Share'},
                ]),
                ...rows(
                    2,
                    PRODUCTS.map((p, i) => [p.name, AMOUNTS[i]])
                ),
                {cell: `A${N + 2}`, value: T.total, header: true},
                {cell: `B${N + 2}`, value: `=SUM(B2:B${N + 1})`, header: true},
            ],
            colWidths: {A: 14},
            targets: [
                {
                    cells: `C2:C${N + 1}`,
                    label: {'zh-CN': '占比', en: 'Share'},
                    expect: AMOUNTS.map((a) => ({number: a / TOTAL})),
                    formula: true,
                    traps: [
                        {
                            value: {error: '#DIV/0!'},
                            say: {
                                'zh-CN':
                                    '往下填充后，合计的引用移到了下面的空格，除以 0 了。把它锁成 $B$10。',
                                en: 'Filling down moved the total reference onto the blank cells below, so it divides by zero. Pin it as $B$10.',
                            },
                            via: fill(
                                `C2:C${N + 1}`,
                                (r) => `=B${r}/B${r + N}`
                            ),
                        },
                    ],
                },
            ],
            solution: fill(`C2:C${N + 1}`, (r) => `=B${r}/$B$${N + 2}`),
            recap: {
                'zh-CN': '「每一行都除以同一个数」——听到这句话，就该想到 $。',
                en: '"Every row divides by the same number": whenever you hear that, think $.',
            },
        },
    ],
}
