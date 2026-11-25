// Chapter 5 — counting and summing what meets a condition.

import {fill} from '../a1'
import type {Chapter, I18n, SetupCell} from '../types'
import {
    CATEGORIES,
    DATE_FMT,
    ORDERS,
    PRODUCTS,
    PRODUCT_CATEGORY,
    SOLD,
    T,
    fromSerial,
    headerRow,
    orderAmount,
    rows,
} from './data'

const N = ORDERS.length // 20
const LAST = N + 1 // 21
const CAT = {'zh-CN': '品类', en: 'Category'}
const catOf = (i: number) => PRODUCT_CATEGORY[ORDERS[i].product]
const amounts = ORDERS.map(orderAmount)
const monthOf = (i: number) => fromSerial(ORDERS[i].date)[1]

/** Date / Month / Item / Category / Qty / Amount in A1:F21. */
export function orderTable(): SetupCell[] {
    return [
        ...headerRow(1, [
            {'zh-CN': '日期', en: 'Date'},
            {'zh-CN': '月份', en: 'Month'},
            T.item,
            CAT,
            T.qty,
            T.amount,
        ]),
        ...rows(
            2,
            ORDERS.map((o, i) => [
                o.date,
                monthOf(i),
                PRODUCTS[o.product].name,
                CATEGORIES[catOf(i)],
                o.qty,
                orderAmount(o),
            ])
        ),
        ...ORDERS.map((_, i) => ({cell: `A${i + 2}`, numFmt: DATE_FMT})),
    ]
}

/**
 * The order categories are listed down column H. Tea comes first so that a
 * COUNTIF range that slides down a row drops an order (the first, a coffee)
 * that the next label counts: forgetting the $ must change a result.
 */
const LABELS = [1, 0, 2, 3]

/** The categories as row labels in H2:H5, under a header in H1. */
function categoryLabels(headers: I18n[]): SetupCell[] {
    return [
        ...headers.map((value, i) => ({
            cell: `${String.fromCharCode(72 + i)}1`,
            value,
            header: true,
        })),
        ...LABELS.map((c, i) => ({cell: `H${i + 2}`, value: CATEGORIES[c]})),
    ]
}

const WIDTHS = {A: 13, C: 13, H: 10}
const count = (pred: (i: number) => boolean, from = 0) =>
    ORDERS.map((_, i) => i).filter((i) => i >= from && pred(i)).length
const sumWhere = (pred: (i: number) => boolean) =>
    ORDERS.reduce((s, o, i) => (pred(i) ? s + orderAmount(o) : s), 0)

const LOCK_RANGE = {
    'zh-CN': '往下填充后，区域也跟着往下移了。把区域锁住，比如 $D$2:$D$21。',
    en: 'Filling down moved the range down too. Pin it, as in $D$2:$D$21.',
}

const THRESHOLD = 100
const LATTE = {'zh-CN': '拿铁', en: 'latte'}
/** Latte and matcha latte: the names that end in "latte". */
const isLatte = (i: number) => [1, 3].includes(ORDERS[i].product)

export const ch5: Chapter = {
    id: 'ch5',
    title: {'zh-CN': '条件统计', en: 'Counting by condition'},
    lessons: [
        {
            id: 'countif',
            title: {'zh-CN': '每个品类几单', en: 'Orders per category'},
            body: {
                'zh-CN':
                    'COUNTIF(区域, 条件) 数区域里有几个格子满足条件。条件可以直接引用一个格子：数品类列里等于 H2 的有几个。填满 I2:I5。',
                en: 'COUNTIF(range, criterion) counts the cells in a range that meet a criterion, and the criterion can simply be a cell: count how many in the Category column equal H2. Fill I2:I5.',
            },
            setup: [
                ...orderTable(),
                ...categoryLabels([CAT, {'zh-CN': '单数', en: 'Orders'}]),
            ],
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'I2:I5',
                    label: {'zh-CN': '单数', en: 'Orders'},
                    expect: LABELS.map((c) => ({
                        number: count((i) => catOf(i) === c),
                    })),
                    uses: ['COUNTIF'],
                    traps: [
                        {
                            value: LABELS.map((c, row) => ({
                                number: count((i) => catOf(i) === c, row),
                            })),
                            say: LOCK_RANGE,
                            via: fill(
                                'I2:I5',
                                (r) => `=COUNTIF(D${r}:D${r + N - 1},H${r})`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '区域每一行都一样，要锁住；条件 H2 要跟着行走，不锁。',
                        en: 'The range is the same for every row, so pin it; the criterion H2 should move with the row, so leave it.',
                    },
                    keys: ['cycleRef'],
                },
                {
                    text: {
                        'zh-CN': '=COUNTIF($D$2:$D$21,H2)，再向下填充。',
                        en: '=COUNTIF($D$2:$D$21,H2), then fill down.',
                    },
                },
            ],
            solution: fill('I2:I5', (r) => `=COUNTIF($D$2:$D$${LAST},H${r})`),
            recap: {
                'zh-CN': '条件引用格子，换一个品类名，结果就跟着变。',
                en: 'With the criterion in a cell, change the category name and the count follows.',
            },
        },
        {
            id: 'sumif',
            title: {'zh-CN': '每个品类的销售额', en: 'Sales per category'},
            body: {
                'zh-CN':
                    'SUMIF(条件区域, 条件, 求和区域)：只加满足条件的那些行。AVERAGEIF 同理，求平均。算出每个品类的销售额（I 列）和平均每单（J 列）。',
                en: "SUMIF(criteria range, criterion, sum range) adds up only the rows that meet the criterion; AVERAGEIF averages them the same way. Work out each category's sales (column I) and average order (column J).",
            },
            setup: [
                ...orderTable(),
                ...categoryLabels([
                    CAT,
                    {'zh-CN': '销售额', en: 'Sales'},
                    {'zh-CN': '平均每单', en: 'Avg order'},
                ]),
            ],
            colWidths: {...WIDTHS, J: 10},
            targets: [
                {
                    cells: 'I2:I5',
                    label: {'zh-CN': '销售额', en: 'Sales'},
                    expect: LABELS.map((c) => ({
                        number: sumWhere((i) => catOf(i) === c),
                    })),
                    uses: ['SUMIF'],
                    traps: [
                        {
                            value: {number: 0},
                            say: {
                                'zh-CN':
                                    '少了第三个参数：不写求和区域，SUMIF 就去加条件那一列，而那一列是文字。',
                                en: 'The third argument is missing: without a sum range SUMIF adds the criteria column, which is text.',
                            },
                            via: fill(
                                'I2:I5',
                                (r) => `=SUMIF($D$2:$D$${LAST},H${r})`
                            ),
                        },
                    ],
                },
                {
                    cells: 'J2:J5',
                    label: {'zh-CN': '平均每单', en: 'Avg order'},
                    expect: LABELS.map((c) => ({
                        number:
                            sumWhere((i) => catOf(i) === c) /
                            count((i) => catOf(i) === c),
                    })),
                    uses: ['AVERAGEIF'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '三个参数：在哪找（品类列）、找什么（H2）、加哪列（金额列）。',
                        en: 'Three arguments: where to look (Category), what to look for (H2), what to add (Amount).',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=SUMIF($D$2:$D$21,H2,$F$2:$F$21)、=AVERAGEIF($D$2:$D$21,H2,$F$2:$F$21)',
                        en: '=SUMIF($D$2:$D$21,H2,$F$2:$F$21), =AVERAGEIF($D$2:$D$21,H2,$F$2:$F$21)',
                    },
                },
            ],
            solution: {
                ...fill(
                    'I2:I5',
                    (r) => `=SUMIF($D$2:$D$${LAST},H${r},$F$2:$F$${LAST})`
                ),
                ...fill(
                    'J2:J5',
                    (r) => `=AVERAGEIF($D$2:$D$${LAST},H${r},$F$2:$F$${LAST})`
                ),
            },
            recap: {
                'zh-CN': 'SUMIF 是「先筛选，再求和」一步做完。',
                en: 'SUMIF is "filter, then sum" in one step.',
            },
        },
        {
            id: 'sumifs-2d',
            title: {'zh-CN': '品类 × 月份', en: 'Category × month'},
            body: {
                'zh-CN':
                    'SUMIFS(求和区域, 条件区域1, 条件1, 条件区域2, 条件2, …) 可以同时满足多个条件。做一张二维表：行是品类（H 列），列是月份（第 1 行），交叉处是销售额。用一个公式填满 I2:K5。',
                en: 'SUMIFS(sum range, range1, criterion1, range2, criterion2, …) applies several criteria at once. Build a two-way table: categories down column H, months across row 1, sales where they cross. Fill I2:K5 with one formula.',
            },
            setup: [
                ...orderTable(),
                {cell: 'H1', value: CAT, header: true},
                ...[1, 2, 3].map((m, i) => ({
                    cell: `${String.fromCharCode(73 + i)}1`,
                    value: m,
                    header: true,
                })),
                ...LABELS.map((c, i) => ({
                    cell: `H${i + 2}`,
                    value: CATEGORIES[c],
                })),
            ],
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'I2:K5',
                    label: {'zh-CN': '月度销售额', en: 'Monthly sales'},
                    expect: LABELS.flatMap((c) =>
                        [1, 2, 3].map((m) => ({
                            number: sumWhere(
                                (i) => catOf(i) === c && monthOf(i) === m
                            ),
                        }))
                    ),
                    uses: ['SUMIFS'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '品类条件来自 H 列：往右复制时列不能动，写 $H2；月份条件来自第 1 行：往下复制时行不能动，写 I$1。',
                        en: 'The category comes from column H, which must not move when copied right: $H2. The month comes from row 1, which must not move when copied down: I$1.',
                    },
                    keys: ['cycleRef'],
                },
                {
                    text: {
                        'zh-CN':
                            '=SUMIFS($F$2:$F$21,$D$2:$D$21,$H2,$B$2:$B$21,I$1)，选中 I2:K5 一次填满。',
                        en: '=SUMIFS($F$2:$F$21,$D$2:$D$21,$H2,$B$2:$B$21,I$1), entered into all of I2:K5 at once.',
                    },
                    keys: ['fillSelection'],
                },
            ],
            solution: fill(
                'I2:K5',
                (r, c) =>
                    `=SUMIFS($F$2:$F$${LAST},$D$2:$D$${LAST},$H${r},$B$2:$B$${LAST},${c}$1)`
            ),
            recap: {
                'zh-CN': '混合引用 + SUMIFS，一个公式就是一张透视表。',
                en: 'Mixed references plus SUMIFS: one formula makes a whole pivot table.',
            },
        },
        {
            id: 'maxifs',
            title: {
                'zh-CN': '各品类最大一单',
                en: 'Largest order per category',
            },
            body: {
                'zh-CN':
                    'MAXIFS(取最大的区域, 条件区域, 条件) 在满足条件的行里取最大值（MINIFS 取最小）。找出每个品类金额最大的一单。',
                en: "MAXIFS(max range, criteria range, criterion) takes the largest value among the rows that qualify (MINIFS the smallest). Find each category's largest order.",
            },
            setup: [
                ...orderTable(),
                ...categoryLabels([CAT, {'zh-CN': '最大一单', en: 'Largest'}]),
            ],
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'I2:I5',
                    label: {'zh-CN': '最大一单', en: 'Largest'},
                    expect: LABELS.map((c) => ({
                        number: Math.max(
                            ...amounts.filter((_, i) => catOf(i) === c)
                        ),
                    })),
                    uses: ['MAXIFS'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '注意参数顺序：和 SUMIFS 一样，要取值的区域在最前面。',
                        en: 'Mind the order: as in SUMIFS, the range to take the value from comes first.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=MAXIFS($F$2:$F$21,$D$2:$D$21,H2)',
                        en: '=MAXIFS($F$2:$F$21,$D$2:$D$21,H2)',
                    },
                },
            ],
            solution: fill(
                'I2:I5',
                (r) => `=MAXIFS($F$2:$F$${LAST},$D$2:$D$${LAST},H${r})`
            ),
        },
        {
            id: 'criteria-in-cells',
            title: {'zh-CN': '条件写在格子里', en: 'Criteria from cells'},
            body: {
                'zh-CN':
                    '条件可以拼出来：">="&I1 把格子里的数接在比较符后面。* 代表任意几个字：\"*\"&I4 就是「以 I4 结尾」。数出金额不低于门槛的单数（I2），和名字以 I4 结尾的单数（I5）。',
                en: 'Criteria can be built: ">="&I1 joins the number in a cell onto the comparison. * stands for any characters, so "*"&I4 means "ends with I4". Count the orders at or above the threshold (I2) and the orders whose item ends in I4 (I5).',
            },
            setup: [
                ...orderTable(),
                {
                    cell: 'H1',
                    value: {'zh-CN': '门槛', en: 'Threshold'},
                    header: true,
                },
                {cell: 'I1', value: THRESHOLD},
                {cell: 'H2', value: {'zh-CN': '不低于门槛', en: 'At or above'}},
                {
                    cell: 'H4',
                    value: {'zh-CN': '名字结尾', en: 'Name ends in'},
                    header: true,
                },
                {cell: 'I4', value: LATTE},
                {cell: 'H5', value: {'zh-CN': '这类的单数', en: 'Such orders'}},
            ],
            colWidths: {...WIDTHS, H: 13},
            targets: [
                {
                    cells: 'I2',
                    label: {'zh-CN': '不低于门槛', en: 'At or above'},
                    expect: {
                        number: amounts.filter((a) => a >= THRESHOLD).length,
                    },
                    uses: ['COUNTIF'],
                    traps: [
                        {
                            value: {number: 0},
                            say: {
                                'zh-CN':
                                    '引号里的 I1 只是两个字母。把比较符和格子拼起来：">="&I1。',
                                en: 'Inside quotes, I1 is just two letters. Join the comparison and the cell: ">="&I1.',
                            },
                            via: {I2: `=COUNTIF(F2:F${LAST},">=I1")`},
                        },
                    ],
                },
                {
                    cells: 'I5',
                    label: {'zh-CN': '这类的单数', en: 'Such orders'},
                    expect: {number: count(isLatte)},
                    uses: ['COUNTIF'],
                    traps: [
                        {
                            value: {
                                number: count((i) => ORDERS[i].product === 1),
                            },
                            say: {
                                'zh-CN':
                                    '只数到了名字正好是它的。前面加 * 才能匹配「以它结尾」的所有名字。',
                                en: 'That counts only the exact name. Put * in front to match every name ending in it.',
                            },
                            via: {I5: `=COUNTIF(C2:C${LAST},I4)`},
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '& 把两段文字接成一段：">="&I1 就是 ">=100"。',
                        en: '& joins two pieces of text: ">="&I1 becomes ">=100".',
                    },
                },
                {
                    text: {
                        'zh-CN': `=COUNTIF(F2:F${LAST},">="&I1)、=COUNTIF(C2:C${LAST},"*"&I4)`,
                        en: `=COUNTIF(F2:F${LAST},">="&I1), =COUNTIF(C2:C${LAST},"*"&I4)`,
                    },
                },
            ],
            solution: {
                I2: `=COUNTIF(F2:F${LAST},">="&I1)`,
                I5: `=COUNTIF(C2:C${LAST},"*"&I4)`,
            },
            recap: {
                'zh-CN': '把门槛放进格子，改一个数，所有统计都跟着变。',
                en: 'With the threshold in a cell, change one number and every count follows.',
            },
        },
        {
            id: 'sumproduct',
            title: {'zh-CN': '加权平均', en: 'Weighted average'},
            body: {
                'zh-CN':
                    '今天每杯平均卖多少钱？不能直接平均单价——卖得多的商品应该占更大的分量。SUMPRODUCT(区域1, 区域2) 把两列逐行相乘再相加，正好是总销售额。',
                en: 'What did a cup sell for on average today? Averaging the prices is wrong: products that sold more should weigh more. SUMPRODUCT(range1, range2) multiplies two columns row by row and adds the results, which is exactly total sales.',
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.price,
                    {'zh-CN': '今日销量', en: 'Sold today'},
                ]),
                ...rows(
                    2,
                    PRODUCTS.map((p, i) => [p.name, p.price, SOLD[i]])
                ),
                {
                    cell: 'E2',
                    value: {'zh-CN': '每杯均价', en: 'Per cup'},
                    header: true,
                },
            ],
            colWidths: {A: 13, C: 11, E: 10},
            targets: [
                {
                    cells: 'F2',
                    label: {'zh-CN': '每杯均价', en: 'Per cup'},
                    expect: {
                        number:
                            PRODUCTS.reduce(
                                (s, p, i) => s + p.price * SOLD[i],
                                0
                            ) / SOLD.reduce((a, b) => a + b, 0),
                    },
                    uses: ['SUMPRODUCT'],
                    traps: [
                        {
                            value: {
                                number:
                                    PRODUCTS.reduce((s, p) => s + p.price, 0) /
                                    PRODUCTS.length,
                            },
                            say: {
                                'zh-CN':
                                    '这是单价的简单平均：卖 4 份的蛋糕和卖 20 杯的拿铁算得一样重了。',
                                en: 'That is a plain average of the prices: 4 cheesecakes count as much as 20 lattes.',
                            },
                            via: {F2: '=AVERAGE(B2:B9)'},
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '总销售额 ÷ 总杯数。',
                        en: 'Total sales ÷ total cups.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=SUMPRODUCT(B2:B9,C2:C9)/SUM(C2:C9)',
                        en: '=SUMPRODUCT(B2:B9,C2:C9)/SUM(C2:C9)',
                    },
                },
            ],
            solution: {F2: '=SUMPRODUCT(B2:B9,C2:C9)/SUM(C2:C9)'},
            recap: {
                'zh-CN': 'SUMPRODUCT 省掉了一整列「单价 × 数量」的辅助列。',
                en: 'SUMPRODUCT saves you a whole helper column of price × quantity.',
            },
        },
    ],
}
