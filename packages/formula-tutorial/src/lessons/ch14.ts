// Chapter 14 — the second capstone: a monthly report, a commission sheet,
// and a harder bug hunt where IFERROR hides one of the bugs.

import {fill} from '../a1'
import type {Chapter, SetupCell} from '../types'
import {
    CATEGORIES,
    ORDERS,
    PRODUCTS,
    PRODUCT_CATEGORY,
    STAFF,
    T,
    fromSerial,
    headerRow,
    orderAmount,
    rows,
} from './data'
import {orderTable} from './ch5'

const LAST = ORDERS.length + 1
const amounts = ORDERS.map(orderAmount)
const monthOf = (i: number) => fromSerial(ORDERS[i].date)[1]
const MONTHS = [1, 2, 3]
const perMonth = MONTHS.map((m) => {
    const ids = ORDERS.map((_, i) => i).filter((i) => monthOf(i) === m)
    return {count: ids.length, sales: ids.reduce((s, i) => s + amounts[i], 0)}
})
const quarter = perMonth.reduce((s, m) => s + m.sales, 0)

const TIERS: [number, number][] = [
    [0, 0.01],
    [5000, 0.02],
    [10000, 0.03],
    [20000, 0.05],
]
const rateFor = (sales: number) =>
    TIERS.filter(([from]) => sales >= from).pop()![1]
const CAP = 600
const BONUS = 300
const N = STAFF.length
const commission = STAFF.map((s) => Math.min(s.sales * rateFor(s.sales), CAP))
const bonus = STAFF.map((s) => (s.sales >= s.target ? BONUS : 0))
const pay = STAFF.map((_, i) => commission[i] + bonus[i])

/** The bug hunt's order lines: product index and quantity. */
const LINES: [number, number][] = [
    [1, 3],
    [0, 4],
    [6, 5],
    [1, 2],
    [3, 2],
    [7, 1],
    [5, 6],
    [2, 3],
    [4, 4],
    [0, 2],
]
const BUG_SPACE = 5 // the ID pasted with a leading space
const BUG_STALE = 7 // an amount typed in
const BUG_ROW = 10 // an amount reading the next row
const BUG_SHARE = 9 // a share dividing by the wrong cell
const lineAmount = LINES.map(([p, q]) => PRODUCTS[p].price * q)
const lineTotal = lineAmount.reduce((a, b) => a + b, 0)
const LINE_LAST = LINES.length + 1

function bugSetup(): SetupCell[] {
    const out: SetupCell[] = [
        ...headerRow(1, [
            {'zh-CN': '编号', en: 'ID'},
            T.qty,
            T.price,
            {'zh-CN': '品类', en: 'Category'},
            T.amount,
            {'zh-CN': '占比', en: 'Share'},
        ]),
        {cell: 'K1', value: {'zh-CN': '编号', en: 'ID'}, header: true},
        {cell: 'L1', value: {'zh-CN': '品类', en: 'Category'}, header: true},
        {cell: 'M1', value: T.price, header: true},
        ...PRODUCTS.flatMap((p, i) => [
            {cell: `K${i + 2}`, value: p.id},
            {cell: `L${i + 2}`, value: CATEGORIES[PRODUCT_CATEGORY[i]]},
            {cell: `M${i + 2}`, value: p.price},
        ]),
        {cell: 'H1', value: {'zh-CN': '品类', en: 'Category'}, header: true},
        {cell: 'I1', value: {'zh-CN': '销售额', en: 'Sales'}, header: true},
        {cell: 'H6', value: T.total, header: true},
        {cell: 'I6', value: `=SUM(E2:E${LINE_LAST - 1})`},
    ]
    CATEGORIES.forEach((name, i) => {
        const r = i + 2
        // Written once and filled down without pinning: only I2 is right.
        out.push(
            {cell: `H${r}`, value: name},
            {
                cell: `I${r}`,
                value: `=SUMIF(D${r}:D${r + LINES.length - 1},H${r},E${r}:E${r + LINES.length - 1})`,
            }
        )
    })
    LINES.forEach(([p, q], i) => {
        const r = i + 2
        out.push(
            {
                cell: `A${r}`,
                value: r === BUG_SPACE ? ` ${PRODUCTS[p].id}` : PRODUCTS[p].id,
            },
            {cell: `B${r}`, value: q},
            {
                cell: `C${r}`,
                value: `=IFERROR(VLOOKUP(A${r},$K$2:$M$9,3,FALSE),0)`,
            },
            {
                cell: `D${r}`,
                value: `=IFERROR(VLOOKUP(A${r},$K$2:$M$9,2,FALSE),"?")`,
            },
            {
                cell: `E${r}`,
                value:
                    r === BUG_STALE
                        ? 50
                        : r === BUG_ROW
                          ? `=B${r + 1}*C${r + 1}`
                          : `=B${r}*C${r}`,
            },
            {
                cell: `F${r}`,
                value: r === BUG_SHARE ? `=E${r}/I7` : `=E${r}/$I$6`,
                numFmt: '0.0%',
            }
        )
    })
    return out
}

export const ch14: Chapter = {
    id: 'ch14',
    title: {'zh-CN': '综合练习 2', en: 'Putting it together, again'},
    lessons: [
        {
            id: 'monthly-report',
            title: {'zh-CN': '季度月报', en: 'A quarterly report'},
            body: {
                'zh-CN':
                    '从订单流水做一张月报：每个月的单数（I 列）、销售额（J 列）、平均每单（K 列）、环比增长（L3:L4）、占全季度的比例（M 列）。前两列用条件统计，后面三列用前面的结果算。',
                en: "Build a monthly report from the order book: each month's orders (column I), sales (J), average order (K), month-on-month growth (L3:L4), and share of the quarter (M). The first two are conditional totals; the rest are calculated from them.",
            },
            setup: [
                ...orderTable(),
                {
                    cell: 'H1',
                    value: {'zh-CN': '月份', en: 'Month'},
                    header: true,
                },
                {
                    cell: 'I1',
                    value: {'zh-CN': '单数', en: 'Orders'},
                    header: true,
                },
                {
                    cell: 'J1',
                    value: {'zh-CN': '销售额', en: 'Sales'},
                    header: true,
                },
                {
                    cell: 'K1',
                    value: {'zh-CN': '平均每单', en: 'Avg order'},
                    header: true,
                },
                {cell: 'L1', value: {'zh-CN': '环比', en: 'MoM'}, header: true},
                {
                    cell: 'M1',
                    value: {'zh-CN': '季度占比', en: 'Share'},
                    header: true,
                },
                ...MONTHS.flatMap((m, i) => [
                    {cell: `H${i + 2}`, value: m},
                    {cell: `K${i + 2}`, numFmt: '0.00'},
                    {cell: `L${i + 2}`, numFmt: '0.0%'},
                    {cell: `M${i + 2}`, numFmt: '0.0%'},
                ]),
            ],
            colWidths: {A: 13, C: 13, K: 11, M: 10},
            targets: [
                {
                    cells: 'I2:I4',
                    label: {'zh-CN': '单数', en: 'Orders'},
                    expect: perMonth.map((m) => ({number: m.count})),
                    uses: ['COUNTIFS'],
                },
                {
                    cells: 'J2:J4',
                    label: {'zh-CN': '销售额', en: 'Sales'},
                    expect: perMonth.map((m) => ({number: m.sales})),
                    uses: ['SUMIFS'],
                },
                {
                    cells: 'K2:K4',
                    label: {'zh-CN': '平均每单', en: 'Avg order'},
                    expect: perMonth.map((m) => ({number: m.sales / m.count})),
                    formula: true,
                },
                {
                    cells: 'L3:L4',
                    label: {'zh-CN': '环比', en: 'MoM'},
                    expect: perMonth.slice(1).map((m, i) => ({
                        number: m.sales / perMonth[i].sales - 1,
                    })),
                    formula: true,
                },
                {
                    cells: 'M2:M4',
                    label: {'zh-CN': '季度占比', en: 'Share'},
                    expect: perMonth.map((m) => ({number: m.sales / quarter})),
                    formula: true,
                    traps: [
                        {
                            value: perMonth.map((m, i) => {
                                const rest = perMonth
                                    .slice(i)
                                    .reduce((s, x) => s + x.sales, 0)
                                return {number: m.sales / rest}
                            }),
                            say: {
                                'zh-CN':
                                    '分母跟着往下移了，只加了本月及以后。把季度合计的区域锁住：$J$2:$J$4。',
                                en: "The denominator moved down, adding only this month onwards. Pin the quarter's range: $J$2:$J$4.",
                            },
                            // The sales the shares divide, plus the mistake.
                            via: {
                                ...fill(
                                    'J2:J4',
                                    (r) =>
                                        `=SUMIFS($F$2:$F$${LAST},$B$2:$B$${LAST},H${r})`
                                ),
                                ...fill(
                                    'M2:M4',
                                    (r) => `=J${r}/SUM(J${r}:J${r + 2})`
                                ),
                            },
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '月份列（B）已经有了，条件写 $B$2:$B$21,H2 就行。平均 = 销售额 ÷ 单数。',
                        en: 'There is already a month column (B), so the condition is $B$2:$B$21,H2. Average = sales ÷ orders.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=COUNTIFS($B$2:$B$${LAST},H2)、=SUMIFS($F$2:$F$${LAST},$B$2:$B$${LAST},H2)、=J2/I2、=J3/J2-1、=J2/SUM($J$2:$J$4)`,
                        en: `=COUNTIFS($B$2:$B$${LAST},H2), =SUMIFS($F$2:$F$${LAST},$B$2:$B$${LAST},H2), =J2/I2, =J3/J2-1, =J2/SUM($J$2:$J$4)`,
                    },
                },
            ],
            solution: {
                ...fill('I2:I4', (r) => `=COUNTIFS($B$2:$B$${LAST},H${r})`),
                ...fill(
                    'J2:J4',
                    (r) => `=SUMIFS($F$2:$F$${LAST},$B$2:$B$${LAST},H${r})`
                ),
                ...fill('K2:K4', (r) => `=J${r}/I${r}`),
                ...fill('L3:L4', (r) => `=J${r}/J${r - 1}-1`),
                ...fill('M2:M4', (r) => `=J${r}/SUM($J$2:$J$4)`),
            },
            recap: {
                'zh-CN':
                    '汇总一次，其余都从汇总里算：报表里不该出现第二次去翻原始数据的公式。',
                en: 'Summarise once and derive the rest from the summary; a report needs no second trip into the raw data.',
            },
        },
        {
            id: 'commission',
            title: {'zh-CN': '算提成', en: 'Working out pay'},
            body: {
                'zh-CN': `按 K:L 的阶梯查出提成比例（D 列）；提成 = 销售额 × 比例，但最多 ${CAP}（E 列）；达标再奖 ${BONUS}（F 列）；G 列是两者之和；I2 是全店要发的总额。`,
                en: `Look up each rate from the tiers in K:L (column D); commission is sales × rate, capped at ${CAP} (column E); hitting target adds a ${BONUS} bonus (column F); column G is the two together; I2 is what the shop pays in all.`,
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '姓名', en: 'Name'},
                    {'zh-CN': '销售额', en: 'Sales'},
                    {'zh-CN': '目标', en: 'Target'},
                    {'zh-CN': '比例', en: 'Rate'},
                    {'zh-CN': '提成', en: 'Commission'},
                    {'zh-CN': '奖金', en: 'Bonus'},
                    {'zh-CN': '合计', en: 'Pay'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.sales, s.target])
                ),
                ...STAFF.map((_, i) => ({cell: `D${i + 2}`, numFmt: '0%'})),
                {
                    cell: 'I1',
                    value: {'zh-CN': '总额', en: 'Total pay'},
                    header: true,
                },
                {
                    cell: 'K1',
                    value: {'zh-CN': '门槛', en: 'From'},
                    header: true,
                },
                {
                    cell: 'L1',
                    value: {'zh-CN': '比例', en: 'Rate'},
                    header: true,
                },
                ...TIERS.flatMap(([from, rate], i) => [
                    {cell: `K${i + 2}`, value: from},
                    {cell: `L${i + 2}`, value: rate, numFmt: '0%'},
                ]),
            ],
            colWidths: {A: 12, E: 12},
            targets: [
                {
                    cells: `D2:D${N + 1}`,
                    label: {'zh-CN': '比例', en: 'Rate'},
                    expect: STAFF.map((s) => ({number: rateFor(s.sales)})),
                    uses: ['VLOOKUP'],
                },
                {
                    cells: `E2:E${N + 1}`,
                    label: {'zh-CN': '提成', en: 'Commission'},
                    expect: commission.map((c) => ({number: c})),
                    uses: ['MIN'],
                    traps: [
                        {
                            value: STAFF.map((s) => ({
                                number: s.sales * rateFor(s.sales),
                            })),
                            say: {
                                'zh-CN': `提成有上限：用 MIN(…, ${CAP}) 封顶，取两者中小的那个。`,
                                en: `Commission is capped: MIN(…, ${CAP}) takes whichever is smaller.`,
                            },
                            // The rates it multiplies, plus the mistake.
                            via: {
                                ...fill(
                                    `D2:D${N + 1}`,
                                    (r) => `=VLOOKUP(B${r},$K$2:$L$5,2,TRUE)`
                                ),
                                ...fill(`E2:E${N + 1}`, (r) => `=B${r}*D${r}`),
                            },
                        },
                    ],
                },
                {
                    cells: `F2:F${N + 1}`,
                    label: {'zh-CN': '奖金', en: 'Bonus'},
                    expect: bonus.map((b) => ({number: b})),
                    uses: ['IF'],
                },
                {
                    cells: `G2:G${N + 1}`,
                    label: {'zh-CN': '合计', en: 'Pay'},
                    expect: pay.map((p) => ({number: p})),
                    formula: true,
                },
                {
                    cells: 'I2',
                    label: {'zh-CN': '总额', en: 'Total pay'},
                    expect: {number: pay.reduce((a, b) => a + b, 0)},
                    uses: ['SUM'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '「最多 600」= 取 B2*D2 和 600 里较小的那个。',
                        en: '"At most 600" means the smaller of B2*D2 and 600.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=VLOOKUP(B2,$K$2:$L$5,2,TRUE)、=MIN(B2*D2,${CAP})、=IF(B2>=C2,${BONUS},0)、=E2+F2、=SUM(G2:G${N + 1})`,
                        en: `=VLOOKUP(B2,$K$2:$L$5,2,TRUE), =MIN(B2*D2,${CAP}), =IF(B2>=C2,${BONUS},0), =E2+F2, =SUM(G2:G${N + 1})`,
                    },
                },
            ],
            solution: {
                ...fill(
                    `D2:D${N + 1}`,
                    (r) => `=VLOOKUP(B${r},$K$2:$L$5,2,TRUE)`
                ),
                ...fill(`E2:E${N + 1}`, (r) => `=MIN(B${r}*D${r},${CAP})`),
                ...fill(`F2:F${N + 1}`, (r) => `=IF(B${r}>=C${r},${BONUS},0)`),
                ...fill(`G2:G${N + 1}`, (r) => `=E${r}+F${r}`),
                I2: `=SUM(G2:G${N + 1})`,
            },
            recap: {
                'zh-CN':
                    'MIN 封顶、MAX 保底：「最多」「至少」这类规则都不需要 IF。',
                en: 'MIN caps and MAX sets a floor: "at most" and "at least" rules need no IF.',
            },
        },
        {
            id: 'find-bugs-2',
            title: {'zh-CN': '找 bug（进阶）', en: 'Bug hunt, harder'},
            body: {
                'zh-CN':
                    '这张表有 6 处错误，其中一处被 IFERROR 藏起来了：它把查不到的单价悄悄变成了 0。其余的：写死的数、引用错行、汇总区域没锁、合计少一行、占比除错了格子。全部修好后，所有检查都会通过。',
                en: 'This sheet has six mistakes, and IFERROR is hiding one of them: it quietly turns a failed price lookup into 0. The others: a typed-in number, a reference to the wrong row, category totals that were never pinned, a grand total missing a row, and a share divided by the wrong cell. Fix them all and every check passes.',
            },
            setup: bugSetup(),
            start: 'A1',
            colWidths: {H: 11, K: 8, L: 10},
            targets: [
                {
                    cells: `E2:E${LINE_LAST}`,
                    label: T.amount,
                    expect: lineAmount.map((a) => ({number: a})),
                    formula: true,
                    quiet: true,
                },
                {
                    cells: 'I2:I5',
                    label: {'zh-CN': '品类销售额', en: 'Category sales'},
                    expect: CATEGORIES.map((_, c) => ({
                        number: LINES.reduce(
                            (s, [p], i) =>
                                PRODUCT_CATEGORY[p] === c
                                    ? s + lineAmount[i]
                                    : s,
                            0
                        ),
                    })),
                    uses: ['SUMIF'],
                    quiet: true,
                },
                {
                    cells: 'I6',
                    label: T.total,
                    expect: {number: lineTotal},
                    uses: ['SUM'],
                },
                {
                    cells: `F2:F${LINE_LAST}`,
                    label: {'zh-CN': '占比', en: 'Share'},
                    expect: lineAmount.map((a) => ({number: a / lineTotal})),
                    formula: true,
                    quiet: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '先找「看起来正常其实不对」的：单价是 0 的那行、品类是「?」的那行。IFERROR 只该用来接住预料之中的错误。',
                        en: 'Start with what looks fine but is not: the row with a price of 0, the row whose category is "?". IFERROR should only catch errors you expect.',
                    },
                    keys: ['toggleFormulas'],
                },
                {
                    text: {
                        'zh-CN':
                            '汇总区域：I2 是对的，I3:I5 的区域跟着往下滑了。合计到第几行？',
                        en: 'The category totals: I2 is right, and I3:I5 slid down. How far does the grand total reach?',
                    },
                },
                {
                    text: {
                        'zh-CN': `A${BUG_SPACE}、E${BUG_STALE}、E${BUG_ROW}、I3:I5、I6、F${BUG_SHARE}。`,
                        en: `A${BUG_SPACE}, E${BUG_STALE}, E${BUG_ROW}, I3:I5, I6, F${BUG_SHARE}.`,
                    },
                },
            ],
            solution: {
                [`A${BUG_SPACE}`]: PRODUCTS[LINES[BUG_SPACE - 2][0]].id,
                [`E${BUG_STALE}`]: `=B${BUG_STALE}*C${BUG_STALE}`,
                [`E${BUG_ROW}`]: `=B${BUG_ROW}*C${BUG_ROW}`,
                ...fill(
                    'I2:I5',
                    (r) =>
                        `=SUMIF($D$2:$D$${LINE_LAST},H${r},$E$2:$E$${LINE_LAST})`
                ),
                I6: `=SUM(E2:E${LINE_LAST})`,
                [`F${BUG_SHARE}`]: `=E${BUG_SHARE}/$I$6`,
            },
            recap: {
                'zh-CN':
                    'IFERROR 用得太宽，会把真正的问题变成一个看起来合理的 0。能用 IFNA 就别用 IFERROR，能不包就别包。',
                en: 'Used too broadly, IFERROR turns a real problem into a plausible-looking 0. Prefer IFNA where it fits, and wrap only what needs wrapping.',
            },
        },
    ],
}
