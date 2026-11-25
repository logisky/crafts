// Chapter 8 — looking things up in a table.

import {fill} from '../a1'
import type {Chapter, Expect, I18n, SetupCell} from '../types'
import {
    CATEGORIES,
    PRODUCTS,
    PRODUCT_CATEGORY,
    STAFF,
    T,
    headerRow,
    rows,
} from './data'

const ID = {'zh-CN': '编号', en: 'ID'}
const CAT = {'zh-CN': '品类', en: 'Category'}

/** ID / Item / Category / Price in A1:D9. */
export function productTable(): SetupCell[] {
    return [
        ...headerRow(1, [ID, T.item, CAT, T.price]),
        ...rows(
            2,
            PRODUCTS.map((p, i) => [
                p.id,
                p.name,
                CATEGORIES[PRODUCT_CATEGORY[i]],
                p.price,
            ])
        ),
    ]
}

const priceOf = (id: string) => PRODUCTS.find((p) => p.id === id)?.price

/** The first one is not on the menu. */
const LOOKUPS = ['P99', 'P03', 'P07', 'P01', 'P05']
const NONE: Expect = {text: ['无', 'None', '没有', 'N/A']}

const TIERS: [number, number][] = [
    [0, 0.01],
    [5000, 0.02],
    [10000, 0.03],
    [20000, 0.05],
]
const rateFor = (sales: number) =>
    TIERS.filter(([from]) => sales >= from).pop()![1]

/** Items whose ID we look up by name (lesson 8.3). */
const BY_NAME = [4, 1, 7, 2]

const SIZES: I18n[] = [
    {'zh-CN': '中杯', en: 'Tall'},
    {'zh-CN': '大杯', en: 'Grande'},
    {'zh-CN': '超大杯', en: 'Venti'},
]
const SIZE_EXTRA = [0, 4, 7]
const DRINKS = [0, 1, 2, 3, 4]
/** Drink and size index of each price asked for. */
const ASK: [number, number][] = [
    [1, 2],
    [0, 0],
    [4, 1],
]

export const ch8: Chapter = {
    id: 'ch8',
    title: {'zh-CN': '查找', en: 'Lookups'},
    lessons: [
        {
            id: 'vlookup',
            title: {'zh-CN': '按编号查单价', en: 'Price by ID'},
            body: {
                'zh-CN':
                    'VLOOKUP(找什么, 表, 第几列, FALSE) 在表的第一列找到它，返回同一行第几列的值；FALSE 表示必须完全相同。查不到时返回 #N/A，IFNA(公式, 替代值) 可以把它换掉。在 G 列查出单价，查不到的写「无」。',
                en: 'VLOOKUP(what, table, column, FALSE) finds a value in the table\'s first column and returns the given column from that row; FALSE means it must match exactly. When nothing matches it returns #N/A, which IFNA(formula, instead) can replace. Look up the prices in column G, writing "None" where there is no such item.',
            },
            setup: [
                ...productTable(),
                {cell: 'F1', value: ID, header: true},
                {cell: 'G1', value: T.price, header: true},
                ...LOOKUPS.map((id, i) => ({cell: `F${i + 2}`, value: id})),
            ],
            colWidths: {B: 13},
            targets: [
                {
                    cells: 'G2:G6',
                    label: T.price,
                    expect: LOOKUPS.map((id): Expect => {
                        const p = priceOf(id)
                        return p === undefined ? NONE : {number: p}
                    }),
                    uses: ['VLOOKUP', 'IFNA'],
                    traps: [
                        {
                            value: {error: '#N/A'},
                            say: {
                                'zh-CN':
                                    'P99 不在表里，VLOOKUP 返回 #N/A。用 IFNA 把它换成「无」。',
                                en: 'P99 is not in the table, so VLOOKUP returns #N/A. Use IFNA to show "None" instead.',
                            },
                            via: fill(
                                'G2:G6',
                                (r) => `=VLOOKUP(F${r},$A$2:$D$9,4,FALSE)`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '表是 $A$2:$D$9（锁住），单价在第 4 列。',
                        en: 'The table is $A$2:$D$9 (pinned), and the price is its 4th column.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=IFNA(VLOOKUP(F2,$A$2:$D$9,4,FALSE),"无")',
                        en: '=IFNA(VLOOKUP(F2,$A$2:$D$9,4,FALSE),"None")',
                    },
                },
            ],
            solution: fill(
                'G2:G6',
                (r) => `=IFNA(VLOOKUP(F${r},$A$2:$D$9,4,FALSE),"无")`
            ),
            recap: {
                'zh-CN':
                    '精确查找记得写 FALSE，否则它会悄悄给你一个「差不多」的结果。',
                en: 'Remember FALSE for an exact lookup, or it may quietly hand you a "close enough" result.',
            },
        },
        {
            id: 'tiered-lookup',
            title: {'zh-CN': '阶梯提成', en: 'Commission tiers'},
            body: {
                'zh-CN':
                    '提成按阶梯算：销售额达到 E 列的门槛，就用对应的比例。VLOOKUP 的第四个参数写 TRUE（近似匹配）时，会找「不超过它的最大门槛」——门槛要从小到大排。算出 C 列的提成比例。',
                en: "Commission is tiered: reach a threshold in column E and its rate applies. With TRUE as VLOOKUP's fourth argument (approximate match) it finds the largest threshold not above the value, so the thresholds must run smallest first. Work out the rates in column C.",
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '姓名', en: 'Name'},
                    {'zh-CN': '销售额', en: 'Sales'},
                    {'zh-CN': '提成比例', en: 'Rate'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.sales])
                ),
                ...STAFF.map((_, i) => ({cell: `C${i + 2}`, numFmt: '0%'})),
                {
                    cell: 'E1',
                    value: {'zh-CN': '门槛', en: 'From'},
                    header: true,
                },
                {
                    cell: 'F1',
                    value: {'zh-CN': '比例', en: 'Rate'},
                    header: true,
                },
                ...TIERS.flatMap(([from, rate], i) => [
                    {cell: `E${i + 2}`, value: from},
                    {cell: `F${i + 2}`, value: rate, numFmt: '0%'},
                ]),
            ],
            colWidths: {A: 12},
            targets: [
                {
                    cells: `C2:C${STAFF.length + 1}`,
                    label: {'zh-CN': '提成比例', en: 'Rate'},
                    expect: STAFF.map((s) => ({number: rateFor(s.sales)})),
                    uses: ['VLOOKUP'],
                    traps: [
                        {
                            value: {error: '#N/A'},
                            say: {
                                'zh-CN':
                                    '精确匹配找不到 12800 这样的数。阶梯查找要用近似匹配：第四个参数写 TRUE 或者不写。',
                                en: 'An exact match never finds a value like 12800. A tiered lookup needs the approximate match: TRUE, or leave the fourth argument out.',
                            },
                            via: fill(
                                `C2:C${STAFF.length + 1}`,
                                (r) => `=VLOOKUP(B${r},$E$2:$F$5,2,FALSE)`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '表是 $E$2:$F$5，比例在第 2 列。',
                        en: 'The table is $E$2:$F$5, with the rate in its 2nd column.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=VLOOKUP(B2,$E$2:$F$5,2,TRUE)',
                        en: '=VLOOKUP(B2,$E$2:$F$5,2,TRUE)',
                    },
                },
            ],
            solution: fill(
                `C2:C${STAFF.length + 1}`,
                (r) => `=VLOOKUP(B${r},$E$2:$F$5,2,TRUE)`
            ),
            recap: {
                'zh-CN': '近似匹配是为阶梯和区间准备的，比一串 IF 好维护得多。',
                en: 'Approximate match is made for tiers and bands, and is far easier to keep up than a chain of IFs.',
            },
        },
        {
            id: 'index-match',
            title: {'zh-CN': '往左查', en: 'Looking left'},
            body: {
                'zh-CN':
                    '按名字查编号，可编号在名字的左边，VLOOKUP 只能往右查。MATCH(找什么, 一列, 0) 返回它在第几行；INDEX(一列, 第几行) 取出那一行的值。两个合起来，往哪个方向都能查。',
                en: 'Look up IDs by name, but the ID sits left of the name and VLOOKUP only looks right. MATCH(what, column, 0) returns which row it is in; INDEX(column, row) takes the value at that row. Together they look in any direction.',
            },
            setup: [
                ...productTable(),
                {cell: 'F1', value: T.item, header: true},
                {cell: 'G1', value: ID, header: true},
                ...BY_NAME.map((p, i) => ({
                    cell: `F${i + 2}`,
                    value: PRODUCTS[p].name,
                })),
            ],
            colWidths: {B: 13, F: 13},
            targets: [
                {
                    cells: 'G2:G5',
                    label: ID,
                    expect: BY_NAME.map((p) => ({text: PRODUCTS[p].id})),
                    uses: ['INDEX', 'MATCH'],
                    avoids: ['VLOOKUP'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '先单独写 MATCH(F2,$B$2:$B$9,0) 看看得到几，再把它放进 INDEX。',
                        en: 'Write MATCH(F2,$B$2:$B$9,0) on its own first to see the number, then put it inside INDEX.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=INDEX($A$2:$A$9,MATCH(F2,$B$2:$B$9,0))',
                        en: '=INDEX($A$2:$A$9,MATCH(F2,$B$2:$B$9,0))',
                    },
                },
            ],
            solution: fill(
                'G2:G5',
                (r) => `=INDEX($A$2:$A$9,MATCH(F${r},$B$2:$B$9,0))`
            ),
            recap: {
                'zh-CN': 'MATCH 负责「在哪」，INDEX 负责「取什么」。',
                en: 'MATCH says where; INDEX says what to take.',
            },
        },
        {
            id: 'two-way-lookup',
            title: {'zh-CN': '二维查找', en: 'Two-way lookup'},
            body: {
                'zh-CN':
                    '价目表：行是饮品，列是杯型。INDEX(表, 第几行, 第几列) 可以同时给行和列，各用一个 MATCH 找出来。查出 C10:C12 的价格。',
                en: 'A price grid: drinks down the side, sizes across the top. INDEX(table, row, column) takes both a row and a column; find each with its own MATCH. Look up the prices in C10:C12.',
            },
            setup: [
                ...SIZES.map((value, i) => ({
                    cell: `${String.fromCharCode(66 + i)}1`,
                    value,
                    header: true,
                })),
                ...DRINKS.flatMap((d, r) => [
                    {cell: `A${r + 2}`, value: PRODUCTS[d].name, header: true},
                    ...SIZE_EXTRA.map((extra, c) => ({
                        cell: `${String.fromCharCode(66 + c)}${r + 2}`,
                        value: PRODUCTS[d].price + extra,
                    })),
                ]),
                ...headerRow(9, [
                    {'zh-CN': '饮品', en: 'Drink'},
                    {'zh-CN': '杯型', en: 'Size'},
                    T.price,
                ]),
                ...ASK.flatMap(([d, s], i) => [
                    {cell: `A${i + 10}`, value: PRODUCTS[DRINKS[d]].name},
                    {cell: `B${i + 10}`, value: SIZES[s]},
                ]),
            ],
            colWidths: {A: 13},
            targets: [
                {
                    cells: 'C10:C12',
                    label: T.price,
                    expect: ASK.map(([d, s]) => ({
                        number: PRODUCTS[DRINKS[d]].price + SIZE_EXTRA[s],
                    })),
                    uses: ['INDEX', 'MATCH'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '行号：MATCH(A10,$A$2:$A$6,0)；列号：MATCH(B10,$B$1:$D$1,0)。',
                        en: 'The row: MATCH(A10,$A$2:$A$6,0); the column: MATCH(B10,$B$1:$D$1,0).',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=INDEX($B$2:$D$6,MATCH(A10,$A$2:$A$6,0),MATCH(B10,$B$1:$D$1,0))',
                        en: '=INDEX($B$2:$D$6,MATCH(A10,$A$2:$A$6,0),MATCH(B10,$B$1:$D$1,0))',
                    },
                },
            ],
            solution: fill(
                'C10:C12',
                (r) =>
                    `=INDEX($B$2:$D$6,MATCH(A${r},$A$2:$A$6,0),MATCH(B${r},$B$1:$D$1,0))`
            ),
            recap: {
                'zh-CN': '两个 MATCH 定位，一个 INDEX 取值：再大的表也一样。',
                en: 'Two MATCHes to locate, one INDEX to fetch, however big the table.',
            },
        },
    ],
}
