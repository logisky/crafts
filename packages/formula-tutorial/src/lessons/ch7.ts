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
            ask: {
                'zh-CN':
                    'A2 那天新进了一批咖啡豆，保质期 30 天。帮我在 B2 算出 30 天后是哪天，再在 C2 算算这一天离元旦（E2）过去了多少天。',
                en: "A batch of coffee beans came in on the date in A2, and they keep for 30 days. In B2, work out the date 30 days later; in C2, how many days that delivery came after New Year's Day (E2).",
            },
            point: {
                'zh-CN':
                    '表格里的日期其实是「从 1900 年起的第几天」，只是显示成了日期，所以能直接加减：日期 + 数字 = 日期，日期 − 日期 = 相隔天数。把日期格子改成「常规」格式，就能看到背后的数字。下面的键能插入今天的日期。',
                en: "A date in a spreadsheet is really a count of days since 1900, shown as a date, so dates add and subtract: date + number = date, date − date = days between. Switch a date cell to the General format to see the number behind it. The key below inserts today's date.",
            },
            keys: ['insertDate'],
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
            solution: {B2: '=A2+30', C2: '=A2-E2'},
            recap: {
                'zh-CN': '日期 + 数字 = 日期，日期 − 日期 = 天数。',
                en: 'Date + number = date; date − date = days.',
            },
        },
        {
            id: 'month-start',
            title: {'zh-CN': '拆开再拼回去', en: 'Apart and back together'},
            ask: {
                'zh-CN':
                    '我想把订单按月归类，第一步是给每张订单标上它所在月份的第一天。帮我填在 B 列。',
                en: 'I want to group orders by month, and the first step is to label each order with the first day of its month. Fill that in column B.',
            },
            point: {
                'zh-CN':
                    '`YEAR`、`MONTH`、`DAY` 从日期里取出年、月、日；`DATE(年, 月, 日)` 再把它们拼回日期。拆开、改掉一部分、再拼回去，很多日期计算都是这个套路：这里年和月照抄，日换成 1。',
                en: '`YEAR`, `MONTH` and `DAY` take a date apart; `DATE(year, month, day)` puts one back together. Take apart, change one piece, put back: many date calculations go that way. Here, keep the year and month and make the day 1.',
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
            solution: fill('B2:B9', (r) => `=DATE(YEAR(A${r}),MONTH(A${r}),1)`),
            recap: {
                'zh-CN': '拆开、改一部分、再拼回去——很多日期计算都是这个套路。',
                en: 'Take apart, change one piece, put back together: many date calculations go that way.',
            },
        },
        {
            id: 'tenure',
            title: {'zh-CN': '工龄', en: 'Years of service'},
            ask: {
                'zh-CN':
                    '年底要按工龄发红包。B1 是今天的日期，帮我在 C 列算出每个人到今天满了几年。',
                en: "Year-end bonuses go by years of service. B1 holds today's date; in column C, work out how many full years each person has been with us as of today.",
            },
            point: {
                'zh-CN':
                    '`DATEDIF(开始, 结束, "Y")` 算两个日期之间满了几年，`"M"` 是满几个月，`"D"` 是天数。「今天」对每一行都一样，往下填充前要锁住它，否则引用会滑到空格子上，结束比开始还早，结果变成 `#NUM!`。',
                en: '`DATEDIF(start, end, "Y")` counts the whole years between two dates; `"M"` counts whole months and `"D"` days. "Today" is the same for every row, so pin it before filling down; otherwise the reference slides onto blank cells, the end comes before the start, and you get `#NUM!`.',
            },
            keys: ['cycleRef'],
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
            ask: {
                'zh-CN':
                    '这几份供货合同，A 列是开始日期，B 列是签了几个月。帮我在 C 列算出到期日，D 列是开始那个月的月底，E 列是从开始那天到月底还有几个工作日，我好排第一批送货。',
                en: 'For these supply contracts, column A is the start date and column B how many months each runs. In column C, work out the due date; in D, the last day of the starting month; and in E, how many workdays there are from the start to that month end, so I can plan the first deliveries.',
            },
            point: {
                'zh-CN':
                    '月份长短不一，别自己加 30 天。`EDATE(日期, 月数)` 是几个月后的同一天，遇到月底会自动对齐（1 月 31 日加 1 个月是 2 月 28 日）；`EOMONTH(日期, 0)` 是当月最后一天；`NETWORKDAYS(开始, 结束)` 数周一到周五的天数，两头都算。',
                en: "Months differ in length, so don't add 30 days. `EDATE(date, months)` is the same day some months later, snapping to month end (Jan 31 plus one month is Feb 28); `EOMONTH(date, 0)` is the last day of that month; `NETWORKDAYS(start, end)` counts Monday to Friday, both ends included.",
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
            ask: {
                'zh-CN':
                    '这张订单表没有「月份」那一列，但我还是想知道 1、2、3 月各卖了多少钱。H 列是每个月的 1 号，帮我把每月销售额填在 I 列。',
                en: "This order list has no month column, but I still want to know what we sold in January, February and March. Column H has the 1st of each month; put each month's sales in column I.",
            },
            point: {
                'zh-CN':
                    '一个月就是「不早于当月 1 日，并且早于下月 1 日」，在 `SUMIFS` 里对日期列写两个条件：`">="&月初` 和 `"<"&EDATE(月初, 1)`。只写下限的话，后面几个月也会被加进来。',
                en: 'A month is "on or after the 1st, and before next month\'s 1st": give `SUMIFS` two conditions on the date column, `">="&first` and `"<"&EDATE(first, 1)`. With only the lower bound, the later months get added in too.',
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
