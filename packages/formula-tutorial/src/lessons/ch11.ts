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
            ask: {
                'zh-CN':
                    '每个人每个月上的班都不一样，左边 A–C 列是排班表。右边 F 列是姓名、G 列是月份，帮我在 H 列填上这个人那个月上的是什么班。',
                en: "Everyone's shift changes month to month; columns A–C are the roster. On the right, column F has a name and column G a month: fill in column H with the shift that person worked that month.",
            },
            point: {
                'zh-CN': `要找的那一行得同时满足两个条件：姓名对上，月份也对上。分三步：
1. \`($A$2:$A$${ROSTER_LAST}=F2)\` 把每一行的姓名和 F2 比一遍，得到一串 TRUE / FALSE。月份也一样：\`($B$2:$B$${ROSTER_LAST}=G2)\`。
2. 把这两串相乘。TRUE×TRUE 得 1，其余都得 0，所以 1 所在的就是姓名和月份都对上的那一行。
3. \`MATCH(1, 相乘的结果, 0)\` 找出这个 1 在第几行，再用 \`INDEX($C$2:$C$${ROSTER_LAST}, 行号)\` 取出班次。`,
                en: `The row you want has to match two things at once: the name and the month. Three steps:
1. \`($A$2:$A$${ROSTER_LAST}=F2)\` compares every row's name with F2, giving a list of TRUE / FALSE. Same for the month: \`($B$2:$B$${ROSTER_LAST}=G2)\`.
2. Multiply the two lists. TRUE×TRUE is 1 and everything else is 0, so the 1 marks the row where both name and month match.
3. \`MATCH(1, the product, 0)\` finds which row that 1 is in; \`INDEX($C$2:$C$${ROSTER_LAST}, that row)\` returns its shift.`,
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
            ask: {
                'zh-CN':
                    '有几样东西我感觉好久没人买了。帮我查出它们最后一次卖出是哪天，填在 I 列，再在 J 列算出离今天（L1）隔了几天，好决定要不要下架。',
                en: "A few items feel like nobody's bought them in ages. Find the last day each one sold, in column I, and in column J how many days ago that was from today (L1), so I can decide whether to drop them.",
            },
            point: {
                'zh-CN':
                    '日期就是数字，最近的一天就是最大的那个，不用查找：`MAXIFS(日期列, 条件列, 条件)`。只用 `MAX` 得到的是全部订单里最新的一天。「第一次」就换成 `MINIFS`；两个日期相减就是相隔的天数。',
                en: 'Dates are numbers, so the most recent is the largest; no lookup needed: `MAXIFS(date_range, criteria_range, criteria)`. Plain `MAX` gives the latest order of all. For the first time, use `MINIFS`; subtracting two dates gives the days between.',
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
            ask: {
                'zh-CN':
                    '我想看看最近几单的情况：几单由 E1 决定，帮我在 E2 算合计、E3 算平均。新订单会一直往下加，E1 我也会改，结果得自己跟上。',
                en: "I want to keep an eye on the most recent orders: E1 says how many. Put their total in E2 and their average in E3. New orders keep landing at the bottom and I'll change E1, so the results need to keep up on their own.",
            },
            point: {
                'zh-CN':
                    '`OFFSET(起点, 下移行数, 右移列数, 高, 宽)` 现场算出一块区域，可以直接交给 `SUM`、`AVERAGE`。从表头往下移「数据行数 − N + 1」行、高 N 行，就是最后 N 行；少了那个 +1 会差一行。拿不准时先把下移的行数单独算出来看看。',
                en: "`OFFSET(start, rows, cols, height, width)` builds a range on the fly that you can pass to `SUM` or `AVERAGE`. From the header, move down (row count − N + 1) rows, N rows tall, to get the last N rows; forget the +1 and you're off by one. If unsure, work out the row offset on its own first.",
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
            ask: {
                'zh-CN':
                    '做明年预算，我准备了三种增长假设。E1 写的是这次用哪一种，帮我在 E2 取出它的增长率，再在 E4 算出明年的销售额。以后我只改 E1，整张表就该跟着换。',
                en: "For next year's budget I've drawn up three growth assumptions. E1 says which one we're using: put its growth rate in E2 and next year's sales in E4. From then on I only want to change E1 and have the sheet follow.",
            },
            point: {
                'zh-CN':
                    '`CHOOSE(序号, 选项1, 选项2, …)` 按序号挑一个，选项可以是格子也可以是公式。名字变序号用 `MATCH(名字, 名字列, 0)`，得到 1、2 或 3。把「用哪套假设」做成一个格子，换情景只要改一处。',
                en: '`CHOOSE(index, option1, option2, …)` picks by number; options can be cells or formulas. Turn a name into that number with `MATCH(name, names, 0)`, which gives 1, 2 or 3. Making "which assumptions" a single cell means switching scenario is one edit.',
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
            ask: {
                'zh-CN':
                    '客人点单常常只说半个名字，「抹茶那个」「来块蛋糕」。G 列是我记下的关键词，帮我在 H 列查出对应商品的单价。',
                en: 'Customers often order by half a name: "the matcha one", "a slice of cake". Column G has the keywords I jotted down; look up each one\'s price in column H.',
            },
            point: {
                'zh-CN':
                    '精确匹配时查找值可以带通配符：`"*"&关键词&"*"` 表示「名字里含有这个词」，`*` 代表任意几个字。只在 `MATCH` 第三个参数是 0 时有效，不分大小写；直接拿关键词去找会得到 `#N/A`。',
                en: 'With exact matching, the lookup value can carry wildcards: `"*"&keyword&"*"` means "a name containing the keyword", where `*` stands for any characters. It works only when `MATCH`\'s third argument is 0, and ignores case; the bare keyword gives `#N/A`.',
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
