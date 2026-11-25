// Chapter 10 — counting and summing, deeper: several conditions at once,
// running totals, ranks within a group, conditions SUMIFS cannot express,
// and statistics that an outlier cannot drag around.

import {fill} from '../a1'
import type {Chapter, Expect, I18n} from '../types'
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
    serial,
} from './data'
import {orderTable} from './ch5'

const N = ORDERS.length // 20
const LAST = N + 1
const amounts = ORDERS.map(orderAmount)
const catOf = (i: number) => PRODUCT_CATEGORY[ORDERS[i].product]
const monthOf = (i: number) => fromSerial(ORDERS[i].date)[1]
const idx = ORDERS.map((_, i) => i)
const WIDTHS = {A: 13, C: 13, H: 22}

// Lesson 10.1's parameters, in L1:L4.
const P_CAT = 0 // coffee
const P_MONTH = 2
const P_FROM = serial(2026, 2, 5)
const P_TO = serial(2026, 3, 10) // an order falls on this very day

const RUN = ORDERS.slice(0, 10)
const runAmounts = RUN.map(orderAmount)

/** Lesson 10.4: what each product was planned to sell, against SOLD. */
const PLAN = [10, 22, 8, 7, 12, 9, 10, 5]

/** Lesson 10.5: cups sold per day; day 10 was a street fair. */
const CUPS = [
    118, 124, 131, 109, 127, 122, 135, 119, 126, 412, 128, 121, 117, 130, 125,
]

function quartile(xs: number[], q: number): number {
    const s = [...xs].sort((a, b) => a - b)
    const pos = (s.length - 1) * (q / 4)
    const lo = Math.floor(pos)
    return s[lo] + (pos - lo) * ((s[lo + 1] ?? s[lo]) - s[lo])
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
const stdev = (xs: number[]) => {
    const m = mean(xs)
    return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1))
}

const MONTH_NAMES: I18n[] = [
    {'zh-CN': '1月', en: 'Jan'},
    {'zh-CN': '2月', en: 'Feb'},
    {'zh-CN': '3月', en: 'Mar'},
]
/** Lesson 10.6: sales per category (rows) and month (columns). */
const GRID = CATEGORIES.map((_, c) =>
    [1, 2, 3].map((m) =>
        idx
            .filter((i) => catOf(i) === c && monthOf(i) === m)
            .reduce((s, i) => s + amounts[i], 0)
    )
)

export const ch10: Chapter = {
    id: 'ch10',
    title: {'zh-CN': '进阶统计', en: 'Counting and summing, deeper'},
    lessons: [
        {
            id: 'countifs-multi',
            title: {
                'zh-CN': '多个条件一起数',
                en: 'Several conditions at once',
            },
            body: {
                'zh-CN':
                    'COUNTIFS(区域1, 条件1, 区域2, 条件2, …) 要求所有条件同时成立。条件放在 L 列的格子里：「不等于」写 "<>"&L1，日期区间用 ">="&L3 和 "<="&L4 两个条件夹住。算出 I2:I4。',
                en: 'COUNTIFS(range1, criterion1, range2, criterion2, …) needs every condition to hold. The parameters live in column L: "not equal" is "<>"&L1, and a date window is two conditions, ">="&L3 and "<="&L4. Fill I2:I4.',
            },
            setup: [
                ...orderTable(),
                {
                    cell: 'H2',
                    value: {
                        'zh-CN': 'L1 品类、L2 月的单数',
                        en: 'Category L1 in month L2',
                    },
                },
                {
                    cell: 'H3',
                    value: {
                        'zh-CN': '不是 L1 品类、数量 ≥ 3',
                        en: 'Not L1, qty ≥ 3',
                    },
                },
                {
                    cell: 'H4',
                    value: {
                        'zh-CN': 'L3 到 L4（含两头）',
                        en: 'L3 to L4, both included',
                    },
                },
                {
                    cell: 'K1',
                    value: {'zh-CN': '品类', en: 'Category'},
                    header: true,
                },
                {cell: 'L1', value: CATEGORIES[P_CAT]},
                {
                    cell: 'K2',
                    value: {'zh-CN': '月份', en: 'Month'},
                    header: true,
                },
                {cell: 'L2', value: P_MONTH},
                {cell: 'K3', value: {'zh-CN': '从', en: 'From'}, header: true},
                {cell: 'L3', value: P_FROM, numFmt: DATE_FMT},
                {cell: 'K4', value: {'zh-CN': '到', en: 'To'}, header: true},
                {cell: 'L4', value: P_TO, numFmt: DATE_FMT},
            ],
            colWidths: {...WIDTHS, L: 12},
            targets: [
                {
                    cells: 'I2',
                    label: {'zh-CN': '品类 + 月份', en: 'Category + month'},
                    expect: {
                        number: idx.filter(
                            (i) => catOf(i) === P_CAT && monthOf(i) === P_MONTH
                        ).length,
                    },
                    uses: ['COUNTIFS'],
                },
                {
                    cells: 'I3',
                    label: {
                        'zh-CN': '排除一个品类',
                        en: 'Excluding a category',
                    },
                    expect: {
                        number: idx.filter(
                            (i) => catOf(i) !== P_CAT && ORDERS[i].qty >= 3
                        ).length,
                    },
                    uses: ['COUNTIFS'],
                    traps: [
                        {
                            value: {
                                number: idx.filter((i) => ORDERS[i].qty >= 3)
                                    .length,
                            },
                            say: {
                                'zh-CN':
                                    '"<>L1" 是在排除两个字母 L1，什么都没排除掉。写成 "<>"&L1。',
                                en: '"<>L1" excludes the two letters L1, which excludes nothing. Write "<>"&L1.',
                            },
                            via: {
                                I3: `=COUNTIFS(D2:D${LAST},"<>L1",E2:E${LAST},">=3")`,
                            },
                        },
                    ],
                },
                {
                    cells: 'I4',
                    label: {'zh-CN': '日期区间', en: 'Date window'},
                    expect: {
                        number: idx.filter(
                            (i) =>
                                ORDERS[i].date >= P_FROM &&
                                ORDERS[i].date <= P_TO
                        ).length,
                    },
                    uses: ['COUNTIFS'],
                    traps: [
                        {
                            value: {
                                number: idx.filter(
                                    (i) =>
                                        ORDERS[i].date >= P_FROM &&
                                        ORDERS[i].date < P_TO
                                ).length,
                            },
                            say: {
                                'zh-CN':
                                    '少了 L4 当天的那一单：「含两头」要用 "<="&L4。',
                                en: 'The order on L4 itself is missing: "both included" needs "<="&L4.',
                            },
                            via: {
                                I4: `=COUNTIFS(A2:A${LAST},">="&L3,A2:A${LAST},"<"&L4)`,
                            },
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '每一对「区域, 条件」都是一个条件，想加几对加几对。',
                        en: 'Each "range, criterion" pair is one condition; add as many pairs as you need.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=COUNTIFS(D2:D${LAST},L1,B2:B${LAST},L2)、=COUNTIFS(D2:D${LAST},"<>"&L1,E2:E${LAST},">=3")、=COUNTIFS(A2:A${LAST},">="&L3,A2:A${LAST},"<="&L4)`,
                        en: `=COUNTIFS(D2:D${LAST},L1,B2:B${LAST},L2), =COUNTIFS(D2:D${LAST},"<>"&L1,E2:E${LAST},">=3"), =COUNTIFS(A2:A${LAST},">="&L3,A2:A${LAST},"<="&L4)`,
                    },
                },
            ],
            solution: {
                I2: `=COUNTIFS(D2:D${LAST},L1,B2:B${LAST},L2)`,
                I3: `=COUNTIFS(D2:D${LAST},"<>"&L1,E2:E${LAST},">=3")`,
                I4: `=COUNTIFS(A2:A${LAST},">="&L3,A2:A${LAST},"<="&L4)`,
            },
            recap: {
                'zh-CN': '条件都放在格子里，改参数就能回答下一个问题。',
                en: 'With every condition in a cell, changing a parameter answers the next question.',
            },
        },
        {
            id: 'running-total',
            title: {'zh-CN': '累计到今天', en: 'Running total'},
            body: {
                'zh-CN':
                    '累计销售额是「从第一单加到这一单」。区域的起点固定、终点跟着行走：SUM($B$2:B2) 往下填充，就变成 SUM($B$2:B3)、SUM($B$2:B4)……填满 C2:C11。',
                en: 'A running total adds everything from the first order to this one. The start of the range stays put and the end moves: SUM($B$2:B2), filled down, becomes SUM($B$2:B3), SUM($B$2:B4)… Fill C2:C11.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '日期', en: 'Date'},
                    T.amount,
                    {'zh-CN': '累计', en: 'Running total'},
                ]),
                ...RUN.flatMap((o, i) => [
                    {cell: `A${i + 2}`, value: o.date, numFmt: DATE_FMT},
                    {cell: `B${i + 2}`, value: orderAmount(o)},
                ]),
            ],
            colWidths: {A: 13, C: 13},
            targets: [
                {
                    cells: 'C2:C11',
                    label: {'zh-CN': '累计', en: 'Running total'},
                    expect: runAmounts.map((_, i) => ({
                        number: runAmounts
                            .slice(0, i + 1)
                            .reduce((a, b) => a + b, 0),
                    })),
                    uses: ['SUM'],
                    traps: [
                        {
                            value: runAmounts.map((a) => ({number: a})),
                            say: {
                                'zh-CN':
                                    '起点也跟着往下走了，每行只加了自己。把起点锁住：$B$2:B2。',
                                en: 'The start moved down too, so each row adds only itself. Pin the start: $B$2:B2.',
                            },
                            via: fill('C2:C11', (r) => `=SUM(B${r}:B${r})`),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '冒号前面那一半加 $，后面那一半不加。',
                        en: 'Put the $ on the half before the colon, not the half after it.',
                    },
                    keys: ['cycleRef'],
                },
                {text: {'zh-CN': '=SUM($B$2:B2)', en: '=SUM($B$2:B2)'}},
            ],
            solution: fill('C2:C11', (r) => `=SUM($B$2:B${r})`),
            recap: {
                'zh-CN': '「一端锁住、一端放开」的区域会随着填充越拉越长。',
                en: 'A range with one end pinned and one end free grows as you fill.',
            },
        },
        {
            id: 'rank-in-group',
            title: {'zh-CN': '组内排名', en: 'Rank within a group'},
            body: {
                'zh-CN':
                    '每一单在自己品类里排第几？RANK 只会在全体里排。换个想法：名次 = 同品类里比我大的单数 + 1。用 COUNTIFS 数出来，填满 G2:G21。',
                en: 'Where does each order rank within its own category? RANK only ranks against everyone. Think of it another way: rank = orders in the same category bigger than this one, plus 1. Count them with COUNTIFS and fill G2:G21.',
            },
            setup: [
                ...orderTable(),
                {
                    cell: 'G1',
                    value: {'zh-CN': '品类内名次', en: 'Rank in category'},
                    header: true,
                },
            ],
            colWidths: {A: 13, C: 13, G: 15},
            targets: [
                {
                    cells: `G2:G${LAST}`,
                    label: {'zh-CN': '品类内名次', en: 'Rank in category'},
                    expect: idx.map((i) => ({
                        number:
                            1 +
                            idx.filter(
                                (j) =>
                                    catOf(j) === catOf(i) &&
                                    amounts[j] > amounts[i]
                            ).length,
                    })),
                    uses: ['COUNTIFS'],
                    traps: [
                        {
                            value: idx.map((i) => ({
                                number:
                                    1 +
                                    idx.filter((j) => amounts[j] > amounts[i])
                                        .length,
                            })),
                            say: {
                                'zh-CN':
                                    '这是全体排名。组内排名只数同一品类里比它大的。',
                                en: 'That is the overall rank. Within a group, count only the bigger orders in the same category.',
                            },
                            via: fill(
                                `G2:G${LAST}`,
                                (r) => `=RANK(F${r},$F$2:$F$${LAST})`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '两个条件：品类等于 D2，金额大于 F2（写成 ">"&F2）。最后别忘了 +1。',
                        en: 'Two conditions: category equals D2, amount greater than F2 (written ">"&F2). Then add 1.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=COUNTIFS($D$2:$D$${LAST},D2,$F$2:$F$${LAST},">"&F2)+1`,
                        en: `=COUNTIFS($D$2:$D$${LAST},D2,$F$2:$F$${LAST},">"&F2)+1`,
                    },
                },
            ],
            solution: fill(
                `G2:G${LAST}`,
                (r) =>
                    `=COUNTIFS($D$2:$D$${LAST},D${r},$F$2:$F$${LAST},">"&F${r})+1`
            ),
            recap: {
                'zh-CN':
                    '排名就是计数：比我大的有几个。想清楚这一点，任何分组排名都能做。',
                en: 'A rank is a count of who beats you. Once you see that, any grouped rank is within reach.',
            },
        },
        {
            id: 'sumproduct-conditions',
            title: {'zh-CN': '同一行两列比较', en: 'Comparing two columns'},
            body: {
                'zh-CN':
                    'SUMIFS 的条件只能和一个固定值比，比不了「这一行的实际 > 这一行的计划」。SUMPRODUCT 可以：(D2:D9>C2:C9) 逐行得到真/假，乘上去就只留下成立的行。算出超额完成的商品带来的销售额（G2），和没完成计划的商品数（G3）。',
                en: 'SUMIFS compares against a fixed value; it cannot ask "is this row\'s actual above this row\'s plan?". SUMPRODUCT can: (D2:D9>C2:C9) gives true or false per row, and multiplying by it keeps only the rows where it holds. Work out the sales from products that beat their plan (G2), and how many fell short (G3).',
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.price,
                    {'zh-CN': '计划', en: 'Plan'},
                    {'zh-CN': '实际', en: 'Actual'},
                ]),
                ...rows(
                    2,
                    PRODUCTS.map((p, i) => [p.name, p.price, PLAN[i], SOLD[i]])
                ),
                {
                    cell: 'F2',
                    value: {
                        'zh-CN': '超额商品的销售额',
                        en: 'Sales, beat plan',
                    },
                },
                {
                    cell: 'F3',
                    value: {'zh-CN': '没完成的商品数', en: 'Products short'},
                },
            ],
            colWidths: {A: 13, F: 18},
            targets: [
                {
                    cells: 'G2',
                    label: {
                        'zh-CN': '超额商品的销售额',
                        en: 'Sales, beat plan',
                    },
                    expect: {
                        number: PRODUCTS.reduce(
                            (s, p, i) =>
                                SOLD[i] > PLAN[i] ? s + p.price * SOLD[i] : s,
                            0
                        ),
                    },
                    uses: ['SUMPRODUCT'],
                    traps: [
                        {
                            value: {
                                number: PRODUCTS.reduce(
                                    (s, p, i) => s + p.price * SOLD[i],
                                    0
                                ),
                            },
                            say: {
                                'zh-CN':
                                    '这是全部商品的销售额：还要乘上条件 (D2:D9>C2:C9)。',
                                en: "That is everyone's sales: multiply by the condition (D2:D9>C2:C9) as well.",
                            },
                            via: {G2: '=SUMPRODUCT(B2:B9,D2:D9)'},
                        },
                    ],
                },
                {
                    cells: 'G3',
                    label: {'zh-CN': '没完成的商品数', en: 'Products short'},
                    expect: {number: PLAN.filter((p, i) => SOLD[i] < p).length},
                    uses: ['SUMPRODUCT'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '真/假参与乘法时就是 1/0。只数个数时，用 -- 把它变成数字：SUMPRODUCT(--(D2:D9<C2:C9))。',
                        en: 'In a multiplication, true and false act as 1 and 0. To just count, turn them into numbers with --: SUMPRODUCT(--(D2:D9<C2:C9)).',
                    },
                },
                {
                    text: {
                        'zh-CN': '=SUMPRODUCT((D2:D9>C2:C9)*B2:B9*D2:D9)',
                        en: '=SUMPRODUCT((D2:D9>C2:C9)*B2:B9*D2:D9)',
                    },
                },
            ],
            solution: {
                G2: '=SUMPRODUCT((D2:D9>C2:C9)*B2:B9*D2:D9)',
                G3: '=SUMPRODUCT(--(D2:D9<C2:C9))',
            },
            recap: {
                'zh-CN':
                    '条件 × 数值：SUMPRODUCT 能做所有 *IFS 做不了的条件汇总。',
                en: 'Condition × values: SUMPRODUCT handles the conditional totals the *IFS functions cannot.',
            },
        },
        {
            id: 'robust-stats',
            title: {'zh-CN': '别被极端值骗了', en: 'Outliers'},
            body: {
                'zh-CN':
                    '第 10 天有集市，卖了 412 杯，把平均数拉高了。MEDIAN 取中间那个数，不受极端值影响；QUARTILE(数据, 3) − QUARTILE(数据, 1) 是中间一半数据的跨度（四分位距）；STDEV 衡量波动。算出 E2:E4。',
                en: 'Day 10 had a street fair and sold 412 cups, which drags the average up. MEDIAN takes the middle value and ignores extremes; QUARTILE(data, 3) − QUARTILE(data, 1) is the spread of the middle half (the interquartile range); STDEV measures variation. Fill E2:E4.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '天', en: 'Day'},
                    {'zh-CN': '杯数', en: 'Cups'},
                ]),
                ...rows(
                    2,
                    CUPS.map((c, i) => [i + 1, c])
                ),
                {cell: 'D2', value: {'zh-CN': '中位数', en: 'Median'}},
                {cell: 'D3', value: {'zh-CN': '四分位距', en: 'IQR'}},
                {cell: 'D4', value: {'zh-CN': '标准差', en: 'Std dev'}},
            ],
            colWidths: {D: 11},
            targets: [
                {
                    cells: 'E2',
                    label: {'zh-CN': '中位数', en: 'Median'},
                    expect: {number: quartile(CUPS, 2)},
                    uses: ['MEDIAN'],
                    traps: [
                        {
                            value: {number: mean(CUPS)},
                            say: {
                                'zh-CN':
                                    '这是平均数，被集市那天拉高了。中位数用 MEDIAN。',
                                en: 'That is the mean, pulled up by the fair. The median is MEDIAN.',
                            },
                            via: {E2: '=AVERAGE(B2:B16)'},
                        },
                    ],
                },
                {
                    cells: 'E3',
                    label: {'zh-CN': '四分位距', en: 'IQR'},
                    expect: {number: quartile(CUPS, 3) - quartile(CUPS, 1)},
                    uses: ['QUARTILE'],
                },
                {
                    cells: 'E4',
                    label: {'zh-CN': '标准差', en: 'Std dev'},
                    expect: {number: stdev(CUPS)},
                    uses: ['STDEV'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '数据都是 B2:B16。四分位距是两个 QUARTILE 相减。',
                        en: 'The data is B2:B16 throughout. The IQR is one QUARTILE minus another.',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=MEDIAN(B2:B16)、=QUARTILE(B2:B16,3)-QUARTILE(B2:B16,1)、=STDEV(B2:B16)',
                        en: '=MEDIAN(B2:B16), =QUARTILE(B2:B16,3)-QUARTILE(B2:B16,1), =STDEV(B2:B16)',
                    },
                },
            ],
            solution: {
                E2: '=MEDIAN(B2:B16)',
                E3: '=QUARTILE(B2:B16,3)-QUARTILE(B2:B16,1)',
                E4: '=STDEV(B2:B16)',
            },
            recap: {
                'zh-CN':
                    '有极端值时，看中位数和四分位距；平均数和标准差都会被它带偏。',
                en: 'With outliers about, trust the median and IQR; the mean and standard deviation both get dragged.',
            },
        },
        {
            id: 'best-month',
            title: {'zh-CN': '最旺的月份', en: 'The best month'},
            body: {
                'zh-CN':
                    '每个品类哪个月卖得最好？先用 MAX 找出这一行的最大值，再用 MATCH 找它在第几列，最后用 INDEX 从表头取出月份名。在 E 列写出来。',
                en: "Which month sold best for each category? MAX finds the row's largest value, MATCH finds which column it is in, and INDEX takes that month's name from the header. Write it in column E.",
            },
            setup: [
                {
                    cell: 'A1',
                    value: {'zh-CN': '品类', en: 'Category'},
                    header: true,
                },
                ...MONTH_NAMES.map((value, i) => ({
                    cell: `${String.fromCharCode(66 + i)}1`,
                    value,
                    header: true,
                })),
                {
                    cell: 'E1',
                    value: {'zh-CN': '最旺', en: 'Best'},
                    header: true,
                },
                ...CATEGORIES.flatMap((name, c) => [
                    {cell: `A${c + 2}`, value: name},
                    ...GRID[c].map((v, m) => ({
                        cell: `${String.fromCharCode(66 + m)}${c + 2}`,
                        value: v,
                    })),
                ]),
            ],
            colWidths: {A: 11},
            targets: [
                {
                    cells: 'E2:E5',
                    label: {'zh-CN': '最旺的月份', en: 'Best month'},
                    expect: GRID.map((r): Expect => ({
                        text: MONTH_NAMES[r.indexOf(Math.max(...r))],
                    })),
                    uses: ['INDEX', 'MATCH', 'MAX'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '从里往外写：MAX(B2:D2) → MATCH(那个最大值, B2:D2, 0) → INDEX($B$1:$D$1, 那个位置)。',
                        en: 'Build it inside out: MAX(B2:D2) → MATCH(that max, B2:D2, 0) → INDEX($B$1:$D$1, that position).',
                    },
                },
                {
                    text: {
                        'zh-CN': '=INDEX($B$1:$D$1,MATCH(MAX(B2:D2),B2:D2,0))',
                        en: '=INDEX($B$1:$D$1,MATCH(MAX(B2:D2),B2:D2,0))',
                    },
                },
            ],
            solution: fill(
                'E2:E5',
                (r) => `=INDEX($B$1:$D$1,MATCH(MAX(B${r}:D${r}),B${r}:D${r},0))`
            ),
            recap: {
                'zh-CN':
                    '「最大的那个是谁」= INDEX + MATCH + MAX，这个组合会反复用到。',
                en: '"Who has the largest?" is INDEX + MATCH + MAX, a combination you will use again and again.',
            },
        },
    ],
}
