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
            body: {
                'zh-CN':
                    'B1 是税率。在 C4 写公式算出含税金额，再填充到 C11。往下复制时，金额的引用应该跟着走，税率的引用不该动——在行号和列标前加 $，引用就固定住了。',
                en: 'B1 holds the tax rate. In C4, work out the amount with tax, then fill down to C11. When copied down, the amount reference should move but the tax-rate reference should not; a $ in front of the column and row pins a reference in place.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            '编辑公式时，把光标放在 B1 上按 F4，B1 会变成 $B$1。',
                        en: 'While editing the formula, put the cursor on B1 and press F4: B1 becomes $B$1.',
                    },
                    keys: ['cycleRef'],
                },
                {
                    text: {
                        'zh-CN': '=B4*(1+$B$1)，再向下填充。',
                        en: '=B4*(1+$B$1), then fill down.',
                    },
                    keys: ['fillDown'],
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
            body: {
                'zh-CN':
                    '用一个公式填满 B2:J10 的乘法表：每格是 A 列的数乘第 1 行的数。往右复制时只该锁住列，往下复制时只该锁住行——这就是混合引用，$A2 和 B$1。',
                en: 'Fill the times table in B2:J10 with one formula: each cell is the number in column A times the number in row 1. Copied right, only the column should stay; copied down, only the row. Those are mixed references: $A2 and B$1.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            'F4 可以连按：A2 → $A$2 → A$2 → $A2 → A2。停在你要的那一种。',
                        en: 'F4 cycles: A2 → $A$2 → A$2 → $A2 → A2. Stop at the one you need.',
                    },
                    keys: ['cycleRef'],
                },
                {
                    text: {
                        'zh-CN':
                            '先选中 B2:J10，输入公式，用下面的键确认，81 格一次填满。',
                        en: 'Select B2:J10 first, type the formula, and confirm with this to fill all 81 cells at once.',
                    },
                    keys: ['fillSelection'],
                },
                {text: {'zh-CN': '=$A2*B$1', en: '=$A2*B$1'}},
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
            body: {
                'zh-CN':
                    'B10 是合计。在 C 列算出每个商品的金额占合计的比例，C2 到 C9。分母每一行都是同一个格子。',
                en: "B10 holds the total. In column C, work out each item's share of it, C2 to C9. Every row divides by the same cell.",
            },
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
            hints: [
                {
                    text: {
                        'zh-CN': '=B2/$B$10，再向下填充。',
                        en: '=B2/$B$10, then fill down.',
                    },
                    keys: ['cycleRef', 'fillDown'],
                },
                {
                    text: {
                        'zh-CN':
                            '结果是小数，0.126 就是 12.6%。想显示成百分比，用百分比格式——检查只看值，格式随你。',
                        en: 'The result is a fraction: 0.126 is 12.6%. To show it as a percentage, apply the percent format; only the value is checked.',
                    },
                    keys: ['percent'],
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
