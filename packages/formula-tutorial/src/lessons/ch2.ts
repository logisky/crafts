// Chapter 2 — summing up: the first functions.

import {fill} from '../a1'
import type {Chapter, I18n, SetupCell} from '../types'
import {PRODUCTS, T, headerRow, rows} from './data'

interface Order {
    product: number
    qty: number
    note?: I18n
}

const TO_GO = {'zh-CN': '外带', en: 'To go'}

const ORDERS: readonly Order[] = [
    {product: 0, qty: 3, note: TO_GO},
    {product: 1, qty: 2},
    {product: 3, qty: 1},
    {product: 5, qty: 4, note: {'zh-CN': '少冰', en: 'Less ice'}},
    {product: 2, qty: 2},
    {product: 7, qty: 1},
    {product: 4, qty: 3, note: {'zh-CN': '会员', en: 'Member'}},
    {product: 1, qty: 5},
    {product: 6, qty: 2},
    {product: 0, qty: 6, note: TO_GO},
]

const amount = (o: Order) => PRODUCTS[o.product].price * o.qty
const AMOUNTS = ORDERS.map(amount)
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const LAST = ORDERS.length + 1 // last data row

/**
 * Order / Item / Qty / Amount / Note in A1:E11, then the questions as labels
 * in G with their answers to fill in H.
 */
function orderSheet(questions: I18n[]): SetupCell[] {
    return [
        ...headerRow(1, [
            {'zh-CN': '订单', en: 'Order'},
            T.item,
            T.qty,
            T.amount,
            {'zh-CN': '备注', en: 'Note'},
        ]),
        ...rows(
            2,
            ORDERS.map((o, i) => [
                `#${101 + i}`,
                PRODUCTS[o.product].name,
                o.qty,
                amount(o),
                o.note,
            ])
        ),
        ...questions.map((value, i) => ({cell: `G${i + 2}`, value})),
    ]
}

const WIDTHS = {B: 14, G: 18}

/** Discounted amounts with more decimals than money has (lesson 2.4). */
const RAW = [47.256, 12.341, 88.719, 5.004, 63.5]

export const ch2: Chapter = {
    id: 'ch2',
    title: {'zh-CN': '汇总', en: 'Summing up'},
    lessons: [
        {
            id: 'sum',
            title: {'zh-CN': '总销售额', en: 'Total sales'},
            ask: {
                'zh-CN':
                    '今天一共走了十单。帮我在 H2 算出今天的总销售额，晚上关店我要拿它跟收银机对账。',
                en: "We had ten orders today. Work out today's total sales in H2; I'll check it against the till when we close tonight.",
            },
            point: {
                'zh-CN':
                    '函数是起好名字的公式。`SUM(区域)` 把一片格子加起来，区域写成「左上:右下」，如 `A1:A20`。输入 `SUM(` 后用鼠标拖选区域最稳；下面的键会自动猜一个区域，但数据离得远时多半猜不准，记得看一眼首尾行。',
                en: "A function is a formula with a name. `SUM(range)` adds up a block of cells, and a range is written top-left:bottom-right, like `A1:A20`. After typing `SUM(`, drag over the range with the mouse. This key guesses a range for you, but when the data isn't next to the cell the guess is usually off, so check the first and last rows.",
            },
            keys: ['autoSum'],
            setup: orderSheet([{'zh-CN': '总销售额', en: 'Total sales'}]),
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'H2',
                    label: {'zh-CN': '总销售额', en: 'Total sales'},
                    expect: {number: sum(AMOUNTS)},
                    uses: ['SUM'],
                    traps: [
                        {
                            value: {number: sum(AMOUNTS.slice(0, -1))},
                            say: {
                                'zh-CN': '区域少了最后一行。',
                                en: 'The range is missing the last row.',
                            },
                            via: {H2: `=SUM(D2:D${LAST - 1})`},
                        },
                    ],
                },
            ],
            solution: {H2: `=SUM(D2:D${LAST})`},
            recap: {
                'zh-CN': 'SUM 加一片区域，比 =D2+D3+… 短，也不会漏。',
                en: 'SUM over a range is shorter than =D2+D3+… and never skips one.',
            },
        },
        {
            id: 'average-max-min',
            title: {
                'zh-CN': '平均、最高、最低',
                en: 'Average, highest, lowest',
            },
            ask: {
                'zh-CN':
                    '我想知道今天平均一单多少钱，最大的一单和最小的一单各是多少，填在 H2 到 H4。下周订货要参考。',
                en: "I'd like to know what an order averaged today, and how big the largest and smallest orders were, in H2 to H4. I'll use them to plan next week's stock.",
            },
            point: {
                'zh-CN':
                    'SUM 有一族兄弟，用法一模一样，只换函数名：`AVERAGE(区域)` 求平均，`MAX(区域)` 取最大，`MIN(区域)` 取最小。',
                en: "SUM has a family that's called exactly the same way, with only the name changed: `AVERAGE(range)` for the mean, `MAX(range)` for the largest, `MIN(range)` for the smallest.",
            },
            setup: orderSheet([
                {'zh-CN': '平均每单', en: 'Average order'},
                {'zh-CN': '最大一单', en: 'Largest order'},
                {'zh-CN': '最小一单', en: 'Smallest order'},
            ]),
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'H2',
                    label: {'zh-CN': '平均每单', en: 'Average order'},
                    expect: {number: sum(AMOUNTS) / AMOUNTS.length},
                    uses: ['AVERAGE'],
                },
                {
                    cells: 'H3',
                    label: {'zh-CN': '最大一单', en: 'Largest order'},
                    expect: {number: Math.max(...AMOUNTS)},
                    uses: ['MAX'],
                },
                {
                    cells: 'H4',
                    label: {'zh-CN': '最小一单', en: 'Smallest order'},
                    expect: {number: Math.min(...AMOUNTS)},
                    uses: ['MIN'],
                },
            ],
            solution: {
                H2: `=AVERAGE(D2:D${LAST})`,
                H3: `=MAX(D2:D${LAST})`,
                H4: `=MIN(D2:D${LAST})`,
            },
            recap: {
                'zh-CN': '学会一个函数的用法，就学会了一族。',
                en: 'Learn how one function is called and you know the whole family.',
            },
        },
        {
            id: 'count',
            title: {'zh-CN': '数一数', en: 'Counting'},
            ask: {
                'zh-CN':
                    '帮我数数今天一共几单，放 H2；再数数有几单写了备注，放 H3。备注多了，说明吧台得多留个心。',
                en: 'Count how many orders we had today, in H2, and how many came with a note, in H3. Lots of notes means the bar needs to pay closer attention.',
            },
            point: {
                'zh-CN':
                    '`COUNT(区域)` 只数数字，`COUNTA(区域)` 数所有非空的格子，文字也算。备注是文字，用 COUNT 去数只会得到 0。',
                en: "`COUNT(range)` counts only numbers; `COUNTA(range)` counts every cell that isn't empty, text included. Notes are text, so COUNT on them gives 0.",
            },
            setup: orderSheet([
                {'zh-CN': '订单数', en: 'Orders'},
                {'zh-CN': '有备注的', en: 'With a note'},
            ]),
            colWidths: WIDTHS,
            targets: [
                {
                    cells: 'H2',
                    label: {'zh-CN': '订单数', en: 'Orders'},
                    expect: {number: ORDERS.length},
                    uses: ['COUNT'],
                },
                {
                    cells: 'H3',
                    label: {'zh-CN': '有备注的', en: 'With a note'},
                    expect: {number: ORDERS.filter((o) => o.note).length},
                    uses: ['COUNTA'],
                    traps: [
                        {
                            value: {number: 0},
                            say: {
                                'zh-CN':
                                    'COUNT 只数数字。备注是文字，要用 COUNTA。',
                                en: 'COUNT only counts numbers. The notes are text, so use COUNTA.',
                            },
                            via: {H3: `=COUNT(E2:E${LAST})`},
                        },
                    ],
                },
            ],
            solution: {
                H2: `=COUNT(D2:D${LAST})`,
                H3: `=COUNTA(E2:E${LAST})`,
            },
            recap: {
                'zh-CN': '数字用 COUNT，什么都算用 COUNTA。',
                en: 'COUNT for numbers, COUNTA for anything.',
            },
        },
        {
            id: 'round',
            title: {'zh-CN': '保留小数', en: 'Rounding'},
            ask: {
                'zh-CN':
                    '打完折的金额小数一长串，没法收钱。帮我在 B 列保留两位小数；C 列向上取整到元，零头不抹，宁可多收一块。',
                en: "The discounted amounts trail on with decimals; we can't charge that. In column B keep two decimals, and in column C round up to whole units: we never round a price down.",
            },
            point: {
                'zh-CN':
                    '`ROUND(数, 位数)` 四舍五入到指定位数，2 是两位小数，0 是整数。`ROUNDUP(数, 位数)` 不管尾数多小都往上进，所以 47.256 用 ROUND 取整是 47，用 ROUNDUP 是 48。',
                en: '`ROUND(number, digits)` rounds to that many decimals: 2 for two, 0 for a whole number. `ROUNDUP(number, digits)` goes up however small the remainder, so 47.256 rounds to 47 but rounds up to 48.',
            },
            keys: ['fillDown'],
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '折后金额', en: 'Discounted'},
                    {'zh-CN': '两位小数', en: '2 decimals'},
                    {'zh-CN': '向上取整', en: 'Rounded up'},
                ]),
                ...rows(
                    2,
                    RAW.map((x) => [x])
                ),
            ],
            colWidths: {A: 12, B: 12, C: 12},
            targets: [
                {
                    cells: 'B2:B6',
                    label: {'zh-CN': '两位小数', en: '2 decimals'},
                    expect: RAW.map((x) => ({
                        number: Math.round(x * 100) / 100,
                    })),
                    uses: ['ROUND'],
                    traps: [
                        {
                            value: RAW.map((x) => ({number: Math.round(x)})),
                            say: {
                                'zh-CN':
                                    '第二个参数是保留几位小数：2 就是两位，0 是整数。',
                                en: 'The second argument is how many decimals to keep: 2 for two, 0 for none.',
                            },
                            via: fill('B2:B6', (r) => `=ROUND(A${r},0)`),
                        },
                    ],
                },
                {
                    cells: 'C2:C6',
                    label: {'zh-CN': '向上取整', en: 'Rounded up'},
                    expect: RAW.map((x) => ({number: Math.ceil(x)})),
                    uses: ['ROUNDUP'],
                    traps: [
                        {
                            value: RAW.map((x) => ({number: Math.round(x)})),
                            say: {
                                'zh-CN':
                                    'ROUND 是四舍五入，47.256 会变成 47。要一律往上进，用 ROUNDUP。',
                                en: 'ROUND rounds to nearest, so 47.256 becomes 47. To always round up, use ROUNDUP.',
                            },
                            via: fill('C2:C6', (r) => `=ROUND(A${r},0)`),
                        },
                    ],
                },
            ],
            solution: {
                ...fill('B2:B6', (r) => `=ROUND(A${r},2)`),
                ...fill('C2:C6', (r) => `=ROUNDUP(A${r},0)`),
            },
            recap: {
                'zh-CN':
                    '格式里的「小数位数」只改显示；ROUND 改的是值本身，后面再算也用的是它。',
                en: 'A number format only changes what is shown; ROUND changes the value itself, and later formulas use that.',
            },
        },
    ],
}
