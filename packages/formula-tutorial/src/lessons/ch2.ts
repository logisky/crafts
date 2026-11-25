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
            body: {
                'zh-CN':
                    '函数是起好名字的公式：SUM(区域) 把一片格子加起来。区域写成「左上:右下」，比如 D2:D11。在 H2 算出今天的总销售额。',
                en: "A function is a formula with a name. SUM(range) adds up a block of cells, and a range is written top-left:bottom-right, like D2:D11. In H2, work out today's total sales.",
            },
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            '选中 H2 按下面的键，会自动猜一个求和区域——看看它猜得对不对。这里数据不在旁边，多半要自己改。',
                        en: 'Select H2 and press this to have a range guessed for you; check the guess. The data is not next to H2, so you will probably fix it by hand.',
                    },
                    keys: ['autoSum'],
                },
                {
                    text: {
                        'zh-CN':
                            '输入 =SUM( 之后，用鼠标拖选 D2:D11，再补上 )。',
                        en: 'Type =SUM( and drag over D2:D11 with the mouse, then close the ).',
                    },
                },
                {text: {'zh-CN': `=SUM(D2:D${LAST})`, en: `=SUM(D2:D${LAST})`}},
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
            body: {
                'zh-CN':
                    'SUM 的几个兄弟：AVERAGE 求平均，MAX 取最大，MIN 取最小，用法一模一样。算出 H2:H4。',
                en: 'SUM has siblings that work the same way: AVERAGE, MAX and MIN. Fill in H2:H4.',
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
            hints: [
                {
                    text: {
                        'zh-CN': '三个公式只差函数名，区域都是 D2:D11。',
                        en: 'The three formulas differ only in the function name; the range is D2:D11 each time.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=AVERAGE(D2:D${LAST})、=MAX(D2:D${LAST})、=MIN(D2:D${LAST})`,
                        en: `=AVERAGE(D2:D${LAST}), =MAX(D2:D${LAST}), =MIN(D2:D${LAST})`,
                    },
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
            body: {
                'zh-CN':
                    'COUNT 数有几个数字，COUNTA 数有几个非空的格子（文字也算）。数一数今天有几单，几单写了备注。',
                en: "COUNT counts the numbers in a range; COUNTA counts the cells that are not empty, text included. Count today's orders, and the orders that carry a note.",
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            '订单数数金额列（数字），备注数备注列（文字）。',
                        en: 'Count orders in the Amount column (numbers) and notes in the Note column (text).',
                    },
                },
                {
                    text: {
                        'zh-CN': `=COUNT(D2:D${LAST})、=COUNTA(E2:E${LAST})`,
                        en: `=COUNT(D2:D${LAST}), =COUNTA(E2:E${LAST})`,
                    },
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
            body: {
                'zh-CN':
                    '打折算出来的金额小数太多。ROUND(数, 位数) 四舍五入到指定位数；ROUNDUP 总是往上进。B 列保留两位小数，C 列向上取整到元。',
                en: 'The discounted amounts have too many decimals. ROUND(number, digits) rounds to that many decimals; ROUNDUP always rounds away from zero. Round column B to two decimals, and round column C up to whole units.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN': '写好第一行，再向下填充。',
                        en: 'Write the first row, then fill down.',
                    },
                    keys: ['fillDown'],
                },
                {
                    text: {
                        'zh-CN': '=ROUND(A2,2)、=ROUNDUP(A2,0)',
                        en: '=ROUND(A2,2), =ROUNDUP(A2,0)',
                    },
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
