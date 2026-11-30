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
            ask: {
                'zh-CN':
                    '这一季的 20 张订单都在左边。我想知道咖啡、茶饮、烘焙、甜点各卖了几单，好决定下季备货往哪边多放点。帮我把单数填在每个品类旁边。',
                en: "This quarter's 20 orders are on the left. I'd like to know how many orders each category got (coffee, tea, bakery, dessert) so I can decide where to put more stock next quarter. Put the count next to each category.",
            },
            point: {
                'zh-CN':
                    '`COUNTIF(区域, 条件)` 数区域里有几个格子满足条件，条件可以直接写成一个格子。写好一行再往下填充时，区域每行都一样，行号列号前都加 `$` 锁住；条件格子要跟着行走，不锁。',
                en: '`COUNTIF(range, criterion)` counts the cells in a range that meet the criterion, and the criterion can simply be a cell. When you fill one row down, the range is the same for every row, so pin it with `$` on both column and row; the criterion cell should move with the row, so leave it.',
            },
            keys: ['cycleRef'],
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
            solution: fill('I2:I5', (r) => `=COUNTIF($D$2:$D$${LAST},H${r})`),
            recap: {
                'zh-CN': '条件引用格子，换一个品类名，结果就跟着变。',
                en: 'With the criterion in a cell, change the category name and the count follows.',
            },
        },
        {
            id: 'sumif',
            title: {'zh-CN': '每个品类的销售额', en: 'Sales per category'},
            ask: {
                'zh-CN':
                    '光知道单数还不够，我还想看每个品类一共卖了多少钱，以及平均一单多少钱。销售额填 I 列，平均每单填 J 列。',
                en: "Order counts aren't enough: I also want each category's total sales, and what an order in it comes to on average. Sales in column I, average order in column J.",
            },
            point: {
                'zh-CN':
                    '`SUMIF(在哪找, 找什么, 加哪列)` 只把满足条件的行加起来；`AVERAGEIF` 参数一样，求的是平均。第三个参数别漏：不写的话，它会去加条件那一列，而那一列是文字。',
                en: "`SUMIF(where to look, what to look for, what to add)` adds only the rows that meet the criterion; `AVERAGEIF` takes the same arguments and averages them. Don't drop the third one: without it, the function adds the criteria column, which is text.",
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
            ask: {
                'zh-CN':
                    '我想看看每个品类在 1、2、3 月各卖了多少钱，做成一张表：品类往下排，月份往右排，交叉的格子就是那个品类那个月的销售额。',
                en: "I want to see what each category sold in January, February and March, as one table: categories down the side, months across the top, and each crossing cell holds that category's sales for that month.",
            },
            point: {
                'zh-CN':
                    '`SUMIFS(求和区域, 条件区域1, 条件1, 条件区域2, 条件2, …)` 同时满足几个条件才加。一个公式填满整张表靠混合引用：来自某一列的条件锁列（`$A1` 式），往右复制不动；来自某一行的条件锁行（`A$1` 式），往下复制不动。选中整块，输入公式后一次填满。',
                en: '`SUMIFS(sum range, range1, criterion1, range2, criterion2, …)` adds only rows that meet every criterion. One formula fills the whole table thanks to mixed references: a criterion that lives in a column pins the column (`$A1` style) so it stays put when copied right; one that lives in a row pins the row (`A$1` style) so it stays put when copied down. Select the whole block, type the formula, and fill it all at once.',
            },
            keys: ['cycleRef', 'fillSelection'],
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
            ask: {
                'zh-CN':
                    '每个品类里，金额最大的那一单是多少？我想看看各品类大单能做到什么程度。填在品类旁边。',
                en: 'In each category, how big was the largest single order? I want to see how large an order each category can bring in. Put it next to the category.',
            },
            point: {
                'zh-CN':
                    '`MAXIFS(取值区域, 条件区域, 条件)` 在满足条件的行里取最大值，`MINIFS` 取最小。注意参数顺序：和 `SUMIFS` 一样，要取值的区域放最前面，跟 `SUMIF` 正好相反。',
                en: '`MAXIFS(value range, criteria range, criterion)` takes the largest value among the rows that qualify; `MINIFS` takes the smallest. Mind the order: as in `SUMIFS`, the range to take values from comes first, the opposite of `SUMIF`.',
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
            solution: fill(
                'I2:I5',
                (r) => `=MAXIFS($F$2:$F$${LAST},$D$2:$D$${LAST},H${r})`
            ),
        },
        {
            id: 'criteria-in-cells',
            title: {'zh-CN': '条件写在格子里', en: 'Criteria from cells'},
            ask: {
                'zh-CN':
                    '两件事：一是金额不低于 I1 那个门槛的订单有几单，填 I2，门槛我以后可能会调；二是名字以「拿铁」结尾的订单有几单，拿铁和抹茶拿铁都算，填 I5。',
                en: 'Two things. First, how many orders are at or above the threshold in I1? Put that in I2; I may change the threshold later. Second, how many orders are for something whose name ends in "latte" (plain lattes and matcha lattes both count)? Put that in I5.',
            },
            point: {
                'zh-CN':
                    '条件可以用 `&` 拼出来：`">="&格子` 会变成 `">=100"`；直接写 `">=I1"` 不行，引号里的 I1 只是两个字母。`*` 代表任意几个字，`"*"&格子` 就是「以它结尾」，不加 `*` 只数到名字一模一样的。',
                en: 'A criterion can be built with `&`: `">="&cell` becomes `">=100"`. Writing `">=I1"` won\'t work: inside quotes, I1 is just two letters. `*` stands for any characters, so `"*"&cell` means "ends with it"; without the `*` only exact matches count.',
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
            ask: {
                'zh-CN':
                    '今天平均一杯卖了多少钱？我想拿它和上个月比一比。算在 F2。',
                en: 'What did we get per cup on average today? I want to compare it with last month. Put it in F2.',
            },
            point: {
                'zh-CN':
                    '直接平均单价是错的：卖 4 份的蛋糕和卖 20 杯的拿铁就算得一样重了。要用总销售额 ÷ 总杯数。`SUMPRODUCT(区域1, 区域2)` 把两列逐行相乘再相加，一步得出总销售额，不用多做一列「单价 × 数量」。',
                en: 'Averaging the prices is wrong: 4 cheesecakes would count as much as 20 lattes. You want total sales ÷ total cups. `SUMPRODUCT(range1, range2)` multiplies two columns row by row and adds the results, giving total sales in one step, with no helper column of price × quantity.',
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
            solution: {F2: '=SUMPRODUCT(B2:B9,C2:C9)/SUM(C2:C9)'},
            recap: {
                'zh-CN': 'SUMPRODUCT 省掉了一整列「单价 × 数量」的辅助列。',
                en: 'SUMPRODUCT saves you a whole helper column of price × quantity.',
            },
        },
    ],
}
