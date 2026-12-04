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

/**
 * Lesson 10.4: today's target per product, against SOLD. Croissants hit
 * theirs exactly (7), which neither beats the target nor falls short: it is
 * what tells `>` from `>=`, and `<` from `<=`.
 */
const PLAN = [10, 22, 8, 7, 12, 7, 10, 5]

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
            ask: {
                'zh-CN':
                    '我在 L 列放了几个参数：一个品类、一个月份、一段日期。帮我数三样，填在 I2:I4：这个品类在这个月有几单；不是这个品类、而且一次买了 3 件或以上的有几单；从开始日到结束日（两头都算）一共几单。以后我改改参数，就能问下一个问题。',
                en: "I've put some settings in column L: a category, a month and a date window. Count three things in I2:I4: orders in that category in that month; orders not in that category with a quantity of 3 or more; and orders from the start date to the end date, both days included. Then I can change a setting and ask the next question.",
            },
            point: {
                'zh-CN':
                    '`COUNTIFS(区域1, 条件1, 区域2, 条件2, …)` 要求所有条件同时成立，每一对「区域, 条件」就是一个条件。条件引用格子时要用 `&` 拼起来：「不等于」写 `"<>"&格子`（写成 `"<>格子"` 就成了排除这几个字母）；日期区间用 `">="&起点` 和 `"<="&终点` 两个条件夹住，用 `<` 会漏掉最后一天。',
                en: '`COUNTIFS(range1, criterion1, range2, criterion2, …)` needs every condition to hold; each "range, criterion" pair is one condition. To use a cell in a criterion, join it with `&`: "not equal" is `"<>"&cell` (`"<>cell"` would exclude those literal letters). A date window is two conditions, `">="&start` and `"<="&end`; `<` drops the last day.',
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
            ask: {
                'zh-CN':
                    '我想看看这个月的生意是怎么一单一单攒起来的。帮我在 C 列算累计销售额：每一行都是从第一单加到这一单的总数。',
                en: "I want to see how the month's takings build up, order by order. Work out the running total in column C: each row is everything from the first order up to that one.",
            },
            point: {
                'zh-CN':
                    '区域的起点锁住、终点放开：`SUM($X$2:X2)` 往下填充，会变成 `SUM($X$2:X3)`、`SUM($X$2:X4)`……越拉越长。冒号前面那一半加 `$`，后面那一半不加；两头都不锁，每行就只加了自己。',
                en: 'Pin the start of the range and leave the end free: `SUM($X$2:X2)` filled down becomes `SUM($X$2:X3)`, `SUM($X$2:X4)` and so on, growing as it goes. The `$` goes on the half before the colon, not after; leave both free and each row adds only itself.',
            },
            keys: ['cycleRef'],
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
            solution: fill('C2:C11', (r) => `=SUM($B$2:B${r})`),
            recap: {
                'zh-CN': '「一端锁住、一端放开」的区域会随着填充越拉越长。',
                en: 'A range with one end pinned and one end free grows as you fill.',
            },
        },
        {
            id: 'rank-in-group',
            title: {'zh-CN': '组内排名', en: 'Rank within a group'},
            ask: {
                'zh-CN':
                    '我想知道每一单在它自己的品类里排第几：一笔甜点大单，不该跟咖啡比。帮我把品类内名次填在 G 列。',
                en: "I want to know where each order ranks within its own category: a big dessert order shouldn't be measured against coffee. Fill in the rank within category in column G.",
            },
            point: {
                'zh-CN':
                    '`RANK` 只会在全体里排。换个想法：名次 = 同品类里比我大的单数 + 1。用 `COUNTIFS` 数两个条件：品类等于这一行的品类，金额 `">"&这一行的金额`，最后 `+1`。区域要锁住。',
                en: '`RANK` only ranks against everyone. Think of it another way: rank = orders in the same category bigger than this one, plus 1. Count them with `COUNTIFS` on two conditions, category equals this row\'s and amount `">"&this row\'s amount`, then `+1`. Pin the ranges.',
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
            ask: {
                'zh-CN':
                    '每样商品今天都有个销量目标。帮我算两个数：超过目标的那些商品一共卖了多少钱（G2），没达到目标的有几样（G3）。刚好达到的，两边都不算。我好决定明天重点推什么。',
                en: "Every item had a sales target today. Work out two figures: the sales from items that beat their target (G2), and how many items fell short (G3). One that hit its target exactly is neither. It'll help me decide what to push tomorrow.",
            },
            point: {
                'zh-CN':
                    '`SUMIFS` 只能拿一列和一个固定值比，比不了「这一行的实际 > 这一行的目标」。`SUMPRODUCT` 可以：`(实际>目标)` 逐行得到真/假，乘法里就是 1/0，乘上去只留下成立的行：`SUMPRODUCT((条件)*数值1*数值2)`。只数个数时，用 `--` 把真/假变成数字：`SUMPRODUCT(--(条件))`。',
                en: "`SUMIFS` compares a column with a fixed value; it can't ask \"is this row's actual above this row's target?\". `SUMPRODUCT` can: `(actual>target)` gives true or false per row, which act as 1 and 0 when multiplied, so `SUMPRODUCT((condition)*values1*values2)` keeps only the rows where it holds. To just count, turn them into numbers with `--`: `SUMPRODUCT(--(condition))`.",
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.price,
                    {'zh-CN': '目标', en: 'Target'},
                    {'zh-CN': '实际', en: 'Actual'},
                ]),
                ...rows(
                    2,
                    PRODUCTS.map((p, i) => [p.name, p.price, PLAN[i], SOLD[i]])
                ),
                {
                    cell: 'F2',
                    value: {
                        'zh-CN': '超过目标的销售额',
                        en: 'Sales, beat target',
                    },
                },
                {
                    cell: 'F3',
                    value: {
                        'zh-CN': '没达到目标的商品数',
                        en: 'Products short',
                    },
                },
            ],
            colWidths: {A: 13, F: 18},
            targets: [
                {
                    cells: 'G2',
                    label: {
                        'zh-CN': '超过目标的销售额',
                        en: 'Sales, beat target',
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
                        {
                            value: {number: 0},
                            say: {
                                'zh-CN':
                                    '得到 0：条件用逗号隔开、单独作为一个参数时，真/假不算数。用 * 把条件和数值乘在一起。',
                                en: "Zero: set apart by a comma as an argument of its own, a condition's true/false count for nothing. Multiply it into the values with *.",
                            },
                            via: {G2: '=SUMPRODUCT((D2:D9>C2:C9),B2:B9,D2:D9)'},
                        },
                        {
                            value: {
                                number: PRODUCTS.reduce(
                                    (s, p, i) =>
                                        SOLD[i] >= PLAN[i]
                                            ? s + p.price * SOLD[i]
                                            : s,
                                    0
                                ),
                            },
                            say: {
                                'zh-CN':
                                    '可颂刚好达到目标，不算超过：用 >，不是 >=。',
                                en: 'Croissants only hit their target, which is not beating it: use >, not >=.',
                            },
                            via: {
                                G2: '=SUMPRODUCT((D2:D9>=C2:C9)*B2:B9*D2:D9)',
                            },
                        },
                    ],
                },
                {
                    cells: 'G3',
                    label: {
                        'zh-CN': '没达到目标的商品数',
                        en: 'Products short',
                    },
                    expect: {number: PLAN.filter((p, i) => SOLD[i] < p).length},
                    uses: ['SUMPRODUCT'],
                    traps: [
                        {
                            value: {number: 0},
                            say: {
                                'zh-CN':
                                    '得到 0：SUMPRODUCT 不把真/假当数字加。在条件前面加 --，先变成 1/0。',
                                en: 'Zero: SUMPRODUCT does not add up true/false. Put -- in front of the condition to make them 1 and 0.',
                            },
                            via: {G3: '=SUMPRODUCT(D2:D9<C2:C9)'},
                        },
                        {
                            value: {
                                number: PLAN.filter((p, i) => SOLD[i] <= p)
                                    .length,
                            },
                            say: {
                                'zh-CN':
                                    '可颂刚好达到目标，不算没达到：用 <，不是 <=。',
                                en: 'Croissants hit their target, so they did not fall short: use <, not <=.',
                            },
                            via: {G3: '=SUMPRODUCT(--(D2:D9<=C2:C9))'},
                        },
                    ],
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
            ask: {
                'zh-CN':
                    '我要定每天备多少杯的料。B 列是半个月的杯数，可第 10 天赶上集市卖了 412 杯，平均数被它拉高了。帮我在 E2:E4 算出中位数、四分位距和标准差，看看平常的一天到底什么样。',
                en: "I'm setting how many cups' worth to prep each day. Column B has half a month of cup counts, but day 10 had a street fair and sold 412, which drags the average up. Work out the median, interquartile range and standard deviation in E2:E4 so I can see what a normal day looks like.",
            },
            point: {
                'zh-CN':
                    '`MEDIAN` 取排在中间的那个数，不受极端值影响（`AVERAGE` 会被拉偏）；`QUARTILE(数据, 3) - QUARTILE(数据, 1)` 是中间一半数据的跨度，叫四分位距；`STDEV` 衡量波动有多大。有极端值时，中位数和四分位距更可信。',
                en: '`MEDIAN` takes the middle value and ignores extremes (`AVERAGE` gets dragged); `QUARTILE(data, 3) - QUARTILE(data, 1)` is the spread of the middle half, the interquartile range; `STDEV` measures how much the numbers vary. With an outlier about, the median and IQR are the ones to trust.',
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
            ask: {
                'zh-CN':
                    '这是每个品类一到三月的销售额。帮我在 E 列写出每个品类哪个月卖得最好，写月份名，不要写金额，我排明年的促销要用。',
                en: "Here are each category's sales for January to March. In column E, write which month sold best for each category: the month's name, not the amount. I'll use it to plan next year's promotions.",
            },
            point: {
                'zh-CN':
                    '「最大的那个是谁」要三步，从里往外写：`MAX` 找出这一行的最大值，`MATCH(最大值, 这一行, 0)` 找它在第几列，`INDEX(表头, 那个位置)` 取出月份名。表头那一行记得锁住。',
                en: "\"Who has the largest?\" takes three steps, built inside out: `MAX` finds the row's largest value, `MATCH(that max, the row, 0)` finds which column it's in, and `INDEX(header, that position)` takes the month's name. Pin the header row.",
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
