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
            ask: {
                'zh-CN':
                    '一季度结束了，我要给老板交一张月报。帮我从订单流水里做出来：每个月的单数（I 列）、销售额（J 列）、平均每单多少钱（K 列）、比上个月涨了多少（L3:L4），以及每个月占整个季度的比例（M 列）。',
                en: "The first quarter is over and the owner wants a monthly report. Build it from the order book: each month's number of orders (column I), sales (J), average order (K), growth on the month before (L3:L4), and each month's share of the quarter (M).",
            },
            point: {
                'zh-CN':
                    '单数和销售额用月份列做条件：`COUNTIFS(条件区域, 条件)`、`SUMIFS(求和区域, 条件区域, 条件)`。其余三列都从这两列算，不再回头翻流水：平均 = 销售额 ÷ 单数，环比 = 本月 ÷ 上月 − 1，占比的分母是季度合计，要用 `$` 锁住，不然向下填充时会跟着滑。',
                en: "Orders and sales take the month column as their condition: `COUNTIFS(criteria_range, criteria)` and `SUMIFS(sum_range, criteria_range, criteria)`. The other three come from those two, with no second trip into the raw data: average = sales ÷ orders, growth = this month ÷ last month − 1, and the share divides by the quarter total, pinned with `$` so it doesn't slide as you fill down.",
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
            ask: {
                'zh-CN':
                    '这个月要发提成了。帮我按 K:L 的阶梯给每个人定比例（D 列）；提成是销售额乘比例，但每人最多 600（E 列）；达到目标的再奖 300（F 列）；G 列是每人一共拿多少，I2 是全店一共要发多少。',
                en: "Commission is due this month. Set each person's rate from the tiers in K:L (column D); commission is sales times rate, but no more than 600 each (column E); anyone who hit target gets a 300 bonus (column F); column G is each person's total, and I2 is what the shop pays out in all.",
            },
            point: {
                'zh-CN':
                    '阶梯表按门槛从小到大排好，`VLOOKUP(值, 表, 列号, TRUE)` 近似匹配会落在「不超过它的最大门槛」那一档。「最多 600」不需要 IF：`MIN(算出的提成, 600)` 取两者中小的那个；「至少」就用 MAX。',
                en: 'With the tiers sorted by threshold, `VLOOKUP(value, table, col, TRUE)` does an approximate match and lands on the largest threshold not above the value. "No more than 600" needs no IF: `MIN(calculated, 600)` takes the smaller of the two; "at least" is MAX.',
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
            ask: {
                'zh-CN':
                    '上回那张表修好了，这张是夜班交上来的，数字看着都挺像样，但我知道里面有 6 处错，其中一处还被藏得很好。帮我一个个找出来修好，修完以后所有检查都会通过。',
                en: "Last time's sheet is fixed; this one came from the night shift. The numbers all look plausible, but I know there are six mistakes in it, and one is well hidden. Find them and fix them; once they're all fixed, every check passes.",
            },
            point: {
                'zh-CN':
                    '`IFERROR(…, 0)` 会把查不到的单价悄悄变成 0，所以先找「看起来正常其实不对」的：单价是 0、品类是「?」的行。再显示公式逐格看：写死的数、引用错行、填充时没锁住而滑走的区域、少算一行的合计、除错了格子的占比。',
                en: '`IFERROR(…, 0)` quietly turns a failed price lookup into 0, so start with what looks fine but isn\'t: a price of 0, a category of "?". Then show the formulas and read cell by cell: a typed-in number, a wrong-row reference, ranges that slid because they weren\'t pinned, a total one row short, a share divided by the wrong cell.',
            },
            keys: ['toggleFormulas'],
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
