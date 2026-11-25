// Chapter 7 — dates. A date is a number of days, formatted to look like a
// date; every lesson here leans on that.

import {fill} from '../a1'
import type {Chapter} from '../types'
import {
    DATE_FMT,
    ORDERS,
    PRODUCTS,
    STAFF,
    T,
    fromSerial,
    headerRow,
    orderAmount,
    rows,
    serial,
} from './data'

const NAME = {'zh-CN': '姓名', en: 'Name'}
const DATE = {'zh-CN': '日期', en: 'Date'}

/** Day of the month a date falls on, for EDATE's end-of-month clamp. */
const daysIn = (y: number, m: number) =>
    new Date(Date.UTC(y, m, 0)).getUTCDate()

function edate(start: number, months: number): number {
    const [y, m, d] = fromSerial(start)
    const total = y * 12 + (m - 1) + months
    const ny = Math.floor(total / 12)
    const nm = (total % 12) + 1
    return serial(ny, nm, Math.min(d, daysIn(ny, nm)))
}

function eomonth(start: number): number {
    const [y, m] = fromSerial(start)
    return serial(y, m, daysIn(y, m))
}

/** Monday–Friday days from a to b, both included. */
function networkdays(a: number, b: number): number {
    let n = 0
    for (let d = a; d <= b; d++) {
        const [y, m, day] = fromSerial(d)
        const dow = new Date(Date.UTC(y, m - 1, day)).getUTCDay() // 0 = Sunday
        if (dow >= 1 && dow <= 5) n++
    }
    return n
}

/** Whole years from a to b, as DATEDIF(a, b, "Y") counts them. */
function fullYears(a: number, b: number): number {
    const [ay, am, ad] = fromSerial(a)
    const [by, bm, bd] = fromSerial(b)
    let years = by - ay
    if (bm < am || (bm === am && bd < ad)) years--
    return years
}

const DAY = serial(2026, 3, 15)
const NEW_YEAR = serial(2026, 1, 1)
const TODAY = serial(2026, 6, 30)
const N = STAFF.length

const CONTRACTS: [number, number][] = [
    [serial(2026, 1, 31), 1],
    [serial(2026, 3, 16), 6],
    [serial(2026, 5, 4), 3],
    [serial(2026, 8, 31), 2],
]

const MONTHS = [1, 2, 3].map((m) => serial(2026, m, 1))
const LAST_ORDER = ORDERS.length + 1
const sumBetween = (from: number, to: number) =>
    ORDERS.reduce(
        (s, o) => (o.date >= from && o.date < to ? s + orderAmount(o) : s),
        0
    )

export const ch7: Chapter = {
    id: 'ch7',
    title: {'zh-CN': '日期', en: 'Dates'},
    lessons: [
        {
            id: 'dates-are-numbers',
            title: {'zh-CN': '日期就是数字', en: 'Dates are numbers'},
            body: {
                'zh-CN':
                    '表格里的日期其实是「从 1900 年起的第几天」，只是显示成了日期。所以日期可以直接加减：加 30 就是 30 天后，两个日期相减就是相隔几天。算出 B2 和 C2。',
                en: 'A date in a spreadsheet is really a count of days since 1900, displayed as a date. So dates add and subtract: plus 30 is thirty days later, and one date minus another is the days between them. Work out B2 and C2.',
            },
            setup: [
                ...headerRow(1, [
                    DATE,
                    {'zh-CN': '30 天后', en: '30 days later'},
                    {'zh-CN': '距元旦几天', en: 'Days since Jan 1'},
                ]),
                {cell: 'A2', value: DAY, numFmt: DATE_FMT},
                {cell: 'B2', numFmt: DATE_FMT},
                {
                    cell: 'E1',
                    value: {'zh-CN': '元旦', en: 'New Year'},
                    header: true,
                },
                {cell: 'E2', value: NEW_YEAR, numFmt: DATE_FMT},
            ],
            colWidths: {A: 13, B: 13, C: 15, E: 13},
            targets: [
                {
                    cells: 'B2',
                    label: {'zh-CN': '30 天后', en: '30 days later'},
                    expect: {number: DAY + 30},
                    formula: true,
                },
                {
                    cells: 'C2',
                    label: {'zh-CN': '距元旦几天', en: 'Days since Jan 1'},
                    expect: {number: DAY - NEW_YEAR},
                    formula: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '把 A2 的格式改成「常规」，就能看到它背后的数字。顺便：下面的键能插入今天的日期。',
                        en: "Switch A2 to the General format to see the number behind it. By the way, this key inserts today's date.",
                    },
                    keys: ['insertDate'],
                },
                {text: {'zh-CN': '=A2+30、=A2-E2', en: '=A2+30, =A2-E2'}},
            ],
            solution: {B2: '=A2+30', C2: '=A2-E2'},
            recap: {
                'zh-CN': '日期 + 数字 = 日期，日期 − 日期 = 天数。',
                en: 'Date + number = date; date − date = days.',
            },
        },
        {
            id: 'month-start',
            title: {'zh-CN': '拆开再拼回去', en: 'Apart and back together'},
            body: {
                'zh-CN':
                    'YEAR、MONTH、DAY 从日期里取出年、月、日；DATE(年, 月, 日) 再把它们拼成日期。在 B 列算出每个订单所在月份的第一天。',
                en: 'YEAR, MONTH and DAY take a date apart; DATE(year, month, day) puts one together. In column B, work out the first day of the month each order falls in.',
            },
            setup: [
                ...headerRow(1, [
                    DATE,
                    {'zh-CN': '当月第一天', en: 'First of month'},
                ]),
                ...ORDERS.slice(0, 8).flatMap((o, i) => [
                    {cell: `A${i + 2}`, value: o.date, numFmt: DATE_FMT},
                    {cell: `B${i + 2}`, numFmt: DATE_FMT},
                ]),
            ],
            colWidths: {A: 13, B: 13},
            targets: [
                {
                    cells: 'B2:B9',
                    label: {'zh-CN': '当月第一天', en: 'First of month'},
                    expect: ORDERS.slice(0, 8).map((o) => {
                        const [y, m] = fromSerial(o.date)
                        return {number: serial(y, m, 1)}
                    }),
                    uses: ['DATE', 'YEAR', 'MONTH'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '年和月照抄，日写 1。',
                        en: 'Keep the year and month; make the day 1.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=DATE(YEAR(A2),MONTH(A2),1)',
                        en: '=DATE(YEAR(A2),MONTH(A2),1)',
                    },
                },
            ],
            solution: fill('B2:B9', (r) => `=DATE(YEAR(A${r}),MONTH(A${r}),1)`),
            recap: {
                'zh-CN': '拆开、改一部分、再拼回去——很多日期计算都是这个套路。',
                en: 'Take apart, change one piece, put back together: many date calculations go that way.',
            },
        },
        {
            id: 'tenure',
            title: {'zh-CN': '工龄', en: 'Years of service'},
            body: {
                'zh-CN':
                    'DATEDIF(开始, 结束, "Y") 算两个日期之间满了几年（"M" 是月，"D" 是天）。B1 是固定的「今天」。算出每个人的工龄。',
                en: 'DATEDIF(start, end, "Y") counts the whole years between two dates ("M" months, "D" days). B1 holds a fixed "today". Work out everyone\'s years of service.',
            },
            setup: [
                {
                    cell: 'A1',
                    value: {'zh-CN': '今天', en: 'Today'},
                    header: true,
                },
                {cell: 'B1', value: TODAY, numFmt: DATE_FMT},
                {cell: 'A3', value: NAME, header: true},
                {
                    cell: 'B3',
                    value: {'zh-CN': '入职日期', en: 'Joined'},
                    header: true,
                },
                {
                    cell: 'C3',
                    value: {'zh-CN': '工龄', en: 'Years'},
                    header: true,
                },
                ...STAFF.flatMap((s, i) => [
                    {cell: `A${i + 4}`, value: s.name},
                    {cell: `B${i + 4}`, value: s.joined, numFmt: DATE_FMT},
                ]),
            ],
            colWidths: {A: 12, B: 13},
            targets: [
                {
                    cells: `C4:C${N + 3}`,
                    label: {'zh-CN': '工龄', en: 'Years'},
                    expect: STAFF.map((s) => ({
                        number: fullYears(s.joined, TODAY),
                    })),
                    uses: ['DATEDIF'],
                    traps: [
                        {
                            value: {error: '#NUM!'},
                            say: {
                                'zh-CN':
                                    '往下填充后「今天」的引用移到了空格子上，结束日期比开始还早。锁成 $B$1。',
                                en: 'Filling down moved the "today" reference onto blank cells, so the end comes before the start. Pin it as $B$1.',
                            },
                            via: fill(
                                `C4:C${N + 3}`,
                                (r) => `=DATEDIF(B${r},B${r - 3},"Y")`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '「今天」对每一行都一样，要锁住。',
                        en: '"Today" is the same for every row, so pin it.',
                    },
                    keys: ['cycleRef'],
                },
                {
                    text: {
                        'zh-CN': '=DATEDIF(B4,$B$1,"Y")',
                        en: '=DATEDIF(B4,$B$1,"Y")',
                    },
                },
            ],
            solution: fill(`C4:C${N + 3}`, (r) => `=DATEDIF(B${r},$B$1,"Y")`),
            recap: {
                'zh-CN':
                    '用 TODAY() 当「今天」，工龄会每天自己更新；这里用固定日期，是为了结果可以检查。',
                en: 'With TODAY() as "today" the years update themselves daily; a fixed date is used here so the result can be checked.',
            },
        },
        {
            id: 'due-dates',
            title: {'zh-CN': '到期日与工作日', en: 'Due dates and workdays'},
            body: {
                'zh-CN':
                    'EDATE(日期, 月数) 是几个月后的同一天（月底会自动对齐，1 月 31 日加 1 个月是 2 月 28 日）；EOMONTH(日期, 0) 是当月最后一天；NETWORKDAYS(开始, 结束) 数中间有几个工作日。填满 C、D、E 三列。',
                en: 'EDATE(date, months) is the same day some months later (it snaps to month end: Jan 31 plus one month is Feb 28). EOMONTH(date, 0) is the last day of that month. NETWORKDAYS(start, end) counts the weekdays between. Fill columns C, D and E.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '开始', en: 'Start'},
                    {'zh-CN': '月数', en: 'Months'},
                    {'zh-CN': '到期', en: 'Due'},
                    {'zh-CN': '当月月底', en: 'Month end'},
                    {'zh-CN': '到月底的工作日', en: 'Workdays left'},
                ]),
                ...CONTRACTS.flatMap(([start, months], i) => [
                    {cell: `A${i + 2}`, value: start, numFmt: DATE_FMT},
                    {cell: `B${i + 2}`, value: months},
                    {cell: `C${i + 2}`, numFmt: DATE_FMT},
                    {cell: `D${i + 2}`, numFmt: DATE_FMT},
                ]),
            ],
            colWidths: {A: 13, C: 13, D: 13, E: 15},
            targets: [
                {
                    cells: 'C2:C5',
                    label: {'zh-CN': '到期', en: 'Due'},
                    expect: CONTRACTS.map(([s, m]) => ({number: edate(s, m)})),
                    uses: ['EDATE'],
                },
                {
                    cells: 'D2:D5',
                    label: {'zh-CN': '当月月底', en: 'Month end'},
                    expect: CONTRACTS.map(([s]) => ({number: eomonth(s)})),
                    uses: ['EOMONTH'],
                },
                {
                    cells: 'E2:E5',
                    label: {'zh-CN': '到月底的工作日', en: 'Workdays left'},
                    expect: CONTRACTS.map(([s]) => ({
                        number: networkdays(s, eomonth(s)),
                    })),
                    uses: ['NETWORKDAYS'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '工作日从开始那天数到月底那天，两头都算。',
                        en: 'Count workdays from the start to the month end, both days included.',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=EDATE(A2,B2)、=EOMONTH(A2,0)、=NETWORKDAYS(A2,D2)',
                        en: '=EDATE(A2,B2), =EOMONTH(A2,0), =NETWORKDAYS(A2,D2)',
                    },
                },
            ],
            solution: {
                ...fill('C2:C5', (r) => `=EDATE(A${r},B${r})`),
                ...fill('D2:D5', (r) => `=EOMONTH(A${r},0)`),
                ...fill('E2:E5', (r) => `=NETWORKDAYS(A${r},D${r})`),
            },
            recap: {
                'zh-CN':
                    '月份长短不一，跨月的日期交给 EDATE 和 EOMONTH，别自己加 30。',
                en: 'Months differ in length: let EDATE and EOMONTH cross them rather than adding 30.',
            },
        },
        {
            id: 'sum-by-month',
            title: {'zh-CN': '按月汇总', en: 'Totals by month'},
            body: {
                'zh-CN':
                    '没有「月份」列，也能按月汇总：一个月就是「不早于当月 1 日，并且早于下月 1 日」。H 列是每月的第一天，在 I 列用 SUMIFS 加两个日期条件，算出每月销售额。',
                en: 'You can total by month without a month column: a month is "on or after the 1st, and before the next month\'s 1st". Column H holds each month\'s first day; in column I, use SUMIFS with those two date conditions to total each month.',
            },
            setup: [
                ...headerRow(1, [DATE, T.item, T.qty, T.amount]),
                ...ORDERS.flatMap((o, i) => [
                    {cell: `A${i + 2}`, value: o.date, numFmt: DATE_FMT},
                    {cell: `B${i + 2}`, value: PRODUCTS[o.product].name},
                    {cell: `C${i + 2}`, value: o.qty},
                    {cell: `D${i + 2}`, value: orderAmount(o)},
                ]),
                {
                    cell: 'H1',
                    value: {'zh-CN': '月份', en: 'Month'},
                    header: true,
                },
                {
                    cell: 'I1',
                    value: {'zh-CN': '销售额', en: 'Sales'},
                    header: true,
                },
                ...MONTHS.map((m, i) => ({
                    cell: `H${i + 2}`,
                    value: m,
                    numFmt: 'yyyy-mm',
                })),
            ],
            colWidths: {A: 13, B: 13},
            targets: [
                {
                    cells: 'I2:I4',
                    label: {'zh-CN': '销售额', en: 'Sales'},
                    expect: MONTHS.map((m) => ({
                        number: sumBetween(m, edate(m, 1)),
                    })),
                    uses: ['SUMIFS'],
                    traps: [
                        {
                            value: MONTHS.map((m) => ({
                                number: sumBetween(m, Infinity),
                            })),
                            say: {
                                'zh-CN':
                                    '只写了「不早于 1 日」，后面几个月也被加进来了。再加一个条件：早于下个月 1 日。',
                                en: 'With only "on or after the 1st", the later months are added in too. Add the other bound: before next month\'s 1st.',
                            },
                            via: fill(
                                'I2:I4',
                                (r) =>
                                    `=SUMIFS($D$2:$D$${LAST_ORDER},$A$2:$A$${LAST_ORDER},">="&H${r})`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '下个月 1 日就是 EDATE(H2,1)。',
                        en: "Next month's 1st is EDATE(H2,1).",
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=SUMIFS($D$2:$D$21,$A$2:$A$21,">="&H2,$A$2:$A$21,"<"&EDATE(H2,1))',
                        en: '=SUMIFS($D$2:$D$21,$A$2:$A$21,">="&H2,$A$2:$A$21,"<"&EDATE(H2,1))',
                    },
                },
            ],
            solution: fill(
                'I2:I4',
                (r) =>
                    `=SUMIFS($D$2:$D$${LAST_ORDER},$A$2:$A$${LAST_ORDER},">="&H${r},$A$2:$A$${LAST_ORDER},"<"&EDATE(H${r},1))`
            ),
            recap: {
                'zh-CN': '日期区间 = 两个条件：一个下限，一个上限。',
                en: 'A date range is two conditions: a lower bound and an upper bound.',
            },
        },
    ],
}
