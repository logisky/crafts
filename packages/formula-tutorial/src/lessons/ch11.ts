// Chapter 11 — lookups, deeper: two keys, the latest of something, a range
// that moves, choosing between scenarios, and partial matches.

import {fill} from '../a1'
import type {Chapter, Expect, I18n} from '../types'
import {
    DATE_FMT,
    ORDERS,
    PRODUCTS,
    STAFF,
    T,
    headerRow,
    orderAmount,
    serial,
} from './data'
import {orderTable} from './ch5'
import {productTable} from './ch8'

const NAME = {'zh-CN': '姓名', en: 'Name'}
const MONTH = {'zh-CN': '月份', en: 'Month'}

const MORNING = {'zh-CN': '早班', en: 'Morning'}
const EVENING = {'zh-CN': '晚班', en: 'Evening'}
/**
 * Who worked which shift, per person and month. Chosen so every question
 * below asks about a month whose shift differs from that person's January:
 * a lookup on the name alone must give a wrong answer.
 */
const SHIFTS = [
    [MORNING, MORNING, EVENING],
    [EVENING, MORNING, MORNING],
    [MORNING, EVENING, EVENING],
    [EVENING, EVENING, MORNING],
]
/** Four people over three months, one row each. */
const ROSTER = STAFF.slice(0, 4).flatMap((s, p) =>
    [1, 2, 3].map((m) => ({name: s.name, month: m, shift: SHIFTS[p][m - 1]}))
)
const ROSTER_LAST = ROSTER.length + 1
/** Person and month of each shift asked about. */
const ASK: [number, number][] = [
    [0, 3],
    [2, 2],
    [3, 1],
    [1, 3],
]
const shiftOf = (p: number, m: number) =>
    ROSTER.find((r) => r.name === STAFF[p].name && r.month === m)!.shift

const LAST = ORDERS.length + 1
const TODAY = serial(2026, 4, 1)
const LATEST_FOR = [0, 6, 3, 7]
const latest = (p: number) =>
    Math.max(...ORDERS.filter((o) => o.product === p).map((o) => o.date))

const amounts = ORDERS.map(orderAmount)
const LAST_N = 5
const lastN = amounts.slice(-LAST_N)

const SCENARIOS: [I18n, number][] = [
    [{'zh-CN': '保守', en: 'Conservative'}, 0.02],
    [{'zh-CN': '基准', en: 'Base'}, 0.05],
    [{'zh-CN': '乐观', en: 'Optimistic'}, 0.09],
]
const CHOSEN = 1
const THIS_YEAR = 120000

const KEYWORDS: [I18n, number][] = [
    [{'zh-CN': '抹茶', en: 'matcha'}, 3],
    [{'zh-CN': '蛋糕', en: 'cake'}, 7],
    [{'zh-CN': '卡布', en: 'cappu'}, 2],
]

export const ch11: Chapter = {
    id: 'ch11',
    title: {'zh-CN': '进阶查找', en: 'Lookups, deeper'},
    lessons: [
        {
            id: 'two-key-lookup',
            title: {'zh-CN': '两个条件定位一行', en: 'Two keys, one row'},
            body: {
                'zh-CN':
                    '排班表里每个人每个月一行。只按姓名找，会停在这个人的第一行。(A2:A13=F2)*(B2:B13=G2) 逐行算出「两个都对上」的 1 或 0，MATCH(1, 它, 0) 就找到了那一行。查出 H2:H5 的班次。',
                en: "The roster has one row per person per month. Looking up by name alone stops at that person's first row. (A2:A13=F2)*(B2:B13=G2) gives 1 where both match and 0 elsewhere, so MATCH(1, that, 0) finds the row. Look up the shifts in H2:H5.",
            },
            setup: [
                ...headerRow(1, [NAME, MONTH, {'zh-CN': '班次', en: 'Shift'}]),
                ...ROSTER.flatMap((r, i) => [
                    {cell: `A${i + 2}`, value: r.name},
                    {cell: `B${i + 2}`, value: r.month},
                    {cell: `C${i + 2}`, value: r.shift},
                ]),
                {cell: 'F1', value: NAME, header: true},
                {cell: 'G1', value: MONTH, header: true},
                {
                    cell: 'H1',
                    value: {'zh-CN': '班次', en: 'Shift'},
                    header: true,
                },
                ...ASK.flatMap(([p, m], i) => [
                    {cell: `F${i + 2}`, value: STAFF[p].name},
                    {cell: `G${i + 2}`, value: m},
                ]),
            ],
            colWidths: {A: 12, F: 12},
            targets: [
                {
                    cells: 'H2:H5',
                    label: {'zh-CN': '班次', en: 'Shift'},
                    expect: ASK.map(([p, m]): Expect => ({
                        text: shiftOf(p, m),
                    })),
                    uses: ['INDEX', 'MATCH'],
                    traps: [
                        {
                            value: ASK.map(([p]): Expect => ({
                                text: shiftOf(p, 1),
                            })),
                            say: {
                                'zh-CN':
                                    '只按姓名找，停在了这个人 1 月的那一行。把月份也作为条件乘进去。',
                                en: "Matching on the name alone stops at the person's January row. Multiply in the month as a second condition.",
                            },
                            via: fill(
                                'H2:H5',
                                (r) =>
                                    `=INDEX($C$2:$C$${ROSTER_LAST},MATCH(F${r},$A$2:$A$${ROSTER_LAST},0))`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '另一种做法：加一个辅助列 =A2&"|"&B2，再按 F2&"|"&G2 去 MATCH。两种都行。',
                        en: 'Another way: a helper column =A2&"|"&B2, then MATCH on F2&"|"&G2. Either works.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=INDEX($C$2:$C$${ROSTER_LAST},MATCH(1,($A$2:$A$${ROSTER_LAST}=F2)*($B$2:$B$${ROSTER_LAST}=G2),0))`,
                        en: `=INDEX($C$2:$C$${ROSTER_LAST},MATCH(1,($A$2:$A$${ROSTER_LAST}=F2)*($B$2:$B$${ROSTER_LAST}=G2),0))`,
                    },
                },
            ],
            solution: fill(
                'H2:H5',
                (r) =>
                    `=INDEX($C$2:$C$${ROSTER_LAST},MATCH(1,($A$2:$A$${ROSTER_LAST}=F${r})*($B$2:$B$${ROSTER_LAST}=G${r}),0))`
            ),
            recap: {
                'zh-CN':
                    '条件相乘 = 「并且」。MATCH(1, …) 找的是第一行全部条件都成立的地方。',
                en: 'Multiplying conditions means "and". MATCH(1, …) finds the first row where all of them hold.',
            },
        },
        {
            id: 'latest-date',
            title: {'zh-CN': '最近一次', en: 'The most recent'},
            body: {
                'zh-CN':
                    '每个商品最近一次是哪天卖出的？日期是数字，最近的就是最大的：MAXIFS(日期列, 商品列, 商品)。再用 L1 的「今天」减去它，算出隔了几天。',
                en: 'When did each product last sell? Dates are numbers, so the latest is the largest: MAXIFS(date column, item column, item). Then subtract it from "today" in L1 to see how many days ago that was.',
            },
            setup: [
                ...orderTable(),
                {cell: 'H1', value: T.item, header: true},
                {
                    cell: 'I1',
                    value: {'zh-CN': '最近一次', en: 'Last sold'},
                    header: true,
                },
                {
                    cell: 'J1',
                    value: {'zh-CN': '隔了几天', en: 'Days ago'},
                    header: true,
                },
                ...LATEST_FOR.flatMap((p, i) => [
                    {cell: `H${i + 2}`, value: PRODUCTS[p].name},
                    {cell: `I${i + 2}`, numFmt: DATE_FMT},
                ]),
                {
                    cell: 'K1',
                    value: {'zh-CN': '今天', en: 'Today'},
                    header: true,
                },
                {cell: 'L1', value: TODAY, numFmt: DATE_FMT},
            ],
            colWidths: {A: 13, C: 13, H: 13, I: 13, L: 13},
            targets: [
                {
                    cells: 'I2:I5',
                    label: {'zh-CN': '最近一次', en: 'Last sold'},
                    expect: LATEST_FOR.map((p) => ({number: latest(p)})),
                    uses: ['MAXIFS'],
                    traps: [
                        {
                            value: {
                                number: Math.max(...ORDERS.map((o) => o.date)),
                            },
                            say: {
                                'zh-CN':
                                    '这是全部订单里最新的一天。按商品筛选要用 MAXIFS。',
                                en: 'That is the latest order of all. To pick out one product, use MAXIFS.',
                            },
                            via: fill('I2:I5', () => `=MAX($A$2:$A$${LAST})`),
                        },
                    ],
                },
                {
                    cells: 'J2:J5',
                    label: {'zh-CN': '隔了几天', en: 'Days ago'},
                    expect: LATEST_FOR.map((p) => ({
                        number: TODAY - latest(p),
                    })),
                    formula: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '「最早一次」就换成 MINIFS。',
                        en: 'For the first time it sold, use MINIFS instead.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=MAXIFS($A$2:$A$${LAST},$C$2:$C$${LAST},H2)、=$L$1-I2`,
                        en: `=MAXIFS($A$2:$A$${LAST},$C$2:$C$${LAST},H2), =$L$1-I2`,
                    },
                },
            ],
            solution: {
                ...fill(
                    'I2:I5',
                    (r) => `=MAXIFS($A$2:$A$${LAST},$C$2:$C$${LAST},H${r})`
                ),
                ...fill('J2:J5', (r) => `=$L$1-I${r}`),
            },
            recap: {
                'zh-CN':
                    '「最近一次」「第一次」都不用查找，用 MAXIFS / MINIFS 就够了。',
                en: '"Most recent" and "first" need no lookup at all: MAXIFS and MINIFS do it.',
            },
        },
        {
            id: 'offset-last-n',
            title: {'zh-CN': '最近 N 单', en: 'The last N orders'},
            body: {
                'zh-CN':
                    'OFFSET(起点, 下移几行, 右移几列, 高, 宽) 现场算出一块区域。区域随数据变化：最近 N 单就是从 B1 往下移「单数 − N + 1」行、高 N 行。E1 是 N，算出最近 N 单的合计（E2）和平均（E3）。改 E1 试试。',
                en: 'OFFSET(start, rows down, columns right, height, width) builds a range on the fly, so it can follow the data: the last N orders sit (count − N + 1) rows below B1, N rows tall. E1 holds N; work out the total (E2) and average (E3) of the last N orders. Then try changing E1.',
            },
            setup: [
                ...headerRow(1, [{'zh-CN': '日期', en: 'Date'}, T.amount]),
                ...ORDERS.flatMap((o, i) => [
                    {cell: `A${i + 2}`, value: o.date, numFmt: DATE_FMT},
                    {cell: `B${i + 2}`, value: amounts[i]},
                ]),
                {
                    cell: 'D1',
                    value: {'zh-CN': '最近几单', en: 'Last N'},
                    header: true,
                },
                {cell: 'E1', value: LAST_N},
                {cell: 'D2', value: {'zh-CN': '合计', en: 'Total'}},
                {cell: 'D3', value: {'zh-CN': '平均', en: 'Average'}},
            ],
            colWidths: {A: 13, D: 11},
            targets: [
                {
                    cells: 'E2',
                    label: {'zh-CN': '最近 N 单合计', en: 'Total of last N'},
                    expect: {number: lastN.reduce((a, b) => a + b, 0)},
                    uses: ['OFFSET'],
                    traps: [
                        {
                            value: {
                                number: amounts
                                    .slice(-LAST_N - 1, -1)
                                    .reduce((a, b) => a + b, 0),
                            },
                            say: {
                                'zh-CN':
                                    '差了一行：从 B1 往下移「单数 − N」行，落在倒数第 N+1 单上。要再加 1。',
                                en: 'Off by one: moving (count − N) rows from B1 lands on the last N+1th order. Add 1.',
                            },
                            via: {
                                E2: `=SUM(OFFSET(B1,COUNT(B2:B${LAST})-E1,0,E1,1))`,
                            },
                        },
                    ],
                },
                {
                    cells: 'E3',
                    label: {'zh-CN': '最近 N 单平均', en: 'Average of last N'},
                    expect: {number: lastN.reduce((a, b) => a + b, 0) / LAST_N},
                    uses: ['OFFSET'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '先单独算下移几行：=COUNT(B2:B21)-E1+1，看看是不是落在倒数第 5 单。',
                        en: 'Work out the offset on its own first: =COUNT(B2:B21)-E1+1, and check it lands on the 5th from last.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=SUM(OFFSET(B1,COUNT(B2:B${LAST})-E1+1,0,E1,1))`,
                        en: `=SUM(OFFSET(B1,COUNT(B2:B${LAST})-E1+1,0,E1,1))`,
                    },
                },
            ],
            solution: {
                E2: `=SUM(OFFSET(B1,COUNT(B2:B${LAST})-E1+1,0,E1,1))`,
                E3: `=AVERAGE(OFFSET(B1,COUNT(B2:B${LAST})-E1+1,0,E1,1))`,
            },
            recap: {
                'zh-CN':
                    'OFFSET 让区域本身变成可以计算的东西；新订单加在下面，结果自动跟上。',
                en: 'OFFSET makes the range itself something you compute; add orders at the bottom and the result keeps up.',
            },
        },
        {
            id: 'choose-scenario',
            title: {'zh-CN': '切换情景', en: 'Switching scenarios'},
            body: {
                'zh-CN':
                    'CHOOSE(第几个, 选项1, 选项2, …) 按序号挑一个。E1 写着选中的情景名，用 MATCH 把名字变成序号，再交给 CHOOSE 选出增长率（E2），然后算出明年的销售额预测（E4）。',
                en: "CHOOSE(which, option1, option2, …) picks by number. E1 names the chosen scenario: MATCH turns the name into a number, CHOOSE picks its growth rate (E2), and from that work out next year's forecast (E4).",
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '情景', en: 'Scenario'},
                    {'zh-CN': '增长率', en: 'Growth'},
                ]),
                ...SCENARIOS.flatMap(([name, g], i) => [
                    {cell: `A${i + 2}`, value: name},
                    {cell: `B${i + 2}`, value: g, numFmt: '0%'},
                ]),
                {
                    cell: 'D1',
                    value: {'zh-CN': '选中的情景', en: 'Chosen'},
                    header: true,
                },
                {cell: 'E1', value: SCENARIOS[CHOSEN][0]},
                {cell: 'D2', value: {'zh-CN': '增长率', en: 'Growth'}},
                {cell: 'E2', numFmt: '0%'},
                {cell: 'D3', value: {'zh-CN': '今年销售额', en: 'This year'}},
                {cell: 'E3', value: THIS_YEAR},
                {cell: 'D4', value: {'zh-CN': '明年预测', en: 'Next year'}},
            ],
            colWidths: {A: 13, D: 13, E: 13},
            targets: [
                {
                    cells: 'E2',
                    label: {'zh-CN': '增长率', en: 'Growth'},
                    expect: {number: SCENARIOS[CHOSEN][1]},
                    uses: ['CHOOSE', 'MATCH'],
                },
                {
                    cells: 'E4',
                    label: {'zh-CN': '明年预测', en: 'Next year'},
                    expect: {number: THIS_YEAR * (1 + SCENARIOS[CHOSEN][1])},
                    formula: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            'MATCH(E1,A2:A4,0) 得到 1、2 或 3。选项可以是格子，也可以是公式。',
                        en: 'MATCH(E1,A2:A4,0) gives 1, 2 or 3. The options can be cells, or formulas.',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=CHOOSE(MATCH(E1,A2:A4,0),B2,B3,B4)、=E3*(1+E2)',
                        en: '=CHOOSE(MATCH(E1,A2:A4,0),B2,B3,B4), =E3*(1+E2)',
                    },
                },
            ],
            solution: {
                E2: '=CHOOSE(MATCH(E1,A2:A4,0),B2,B3,B4)',
                E4: '=E3*(1+E2)',
            },
            recap: {
                'zh-CN':
                    '把「用哪套假设」做成一个格子，整张表就能一键切换情景。',
                en: 'Make "which assumptions" a single cell and the whole sheet switches scenario in one edit.',
            },
        },
        {
            id: 'partial-match',
            title: {'zh-CN': '只记得名字的一部分', en: 'Part of a name'},
            body: {
                'zh-CN':
                    'MATCH 的查找值可以带通配符：\"*\"&G2&\"*\" 表示「名字里含有 G2」。按关键词查出单价，填满 H2:H4。',
                en: 'MATCH accepts wildcards: "*"&G2&"*" means "a name containing G2". Look up the price by keyword and fill H2:H4.',
            },
            setup: [
                ...productTable(),
                {
                    cell: 'G1',
                    value: {'zh-CN': '关键词', en: 'Keyword'},
                    header: true,
                },
                {cell: 'H1', value: T.price, header: true},
                ...KEYWORDS.map(([k], i) => ({cell: `G${i + 2}`, value: k})),
            ],
            colWidths: {B: 13},
            targets: [
                {
                    cells: 'H2:H4',
                    label: T.price,
                    expect: KEYWORDS.map(([, p]) => ({
                        number: PRODUCTS[p].price,
                    })),
                    uses: ['INDEX', 'MATCH'],
                    traps: [
                        {
                            value: {error: '#N/A'},
                            say: {
                                'zh-CN':
                                    '没有哪个名字正好等于关键词。前后加上 * 才是「包含」。',
                                en: 'No name equals the keyword exactly. Put * on both sides for "contains".',
                            },
                            via: fill(
                                'H2:H4',
                                (r) =>
                                    `=INDEX($D$2:$D$9,MATCH(G${r},$B$2:$B$9,0))`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '通配符只在 MATCH 第三个参数是 0 时才起作用，大小写不区分。',
                        en: "Wildcards only work when MATCH's third argument is 0, and case is ignored.",
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=INDEX($D$2:$D$9,MATCH("*"&G2&"*",$B$2:$B$9,0))',
                        en: '=INDEX($D$2:$D$9,MATCH("*"&G2&"*",$B$2:$B$9,0))',
                    },
                },
            ],
            solution: fill(
                'H2:H4',
                (r) => `=INDEX($D$2:$D$9,MATCH("*"&G${r}&"*",$B$2:$B$9,0))`
            ),
            recap: {
                'zh-CN': '关键词查找会返回第一个匹配的；关键词要足够独特。',
                en: 'A keyword lookup returns the first match, so make keywords specific enough.',
            },
        },
    ],
}
