// Chapter 9 — putting it together: a small dashboard, then a sheet with five
// bugs to find.

import {fill} from '../a1'
import type {Chapter, SetupCell} from '../types'
import {DATE_FMT, ORDERS, PRODUCTS, T, headerRow, orderAmount} from './data'

const ID = {'zh-CN': '编号', en: 'ID'}
const N = ORDERS.length // 20
const LAST = N + 1
const amounts = ORDERS.map(orderAmount)
const total = amounts.reduce((a, b) => a + b, 0)
const BIG = 100

/** Date / ID / Qty, with Price and Amount to fill, in A1:E21. */
function dashboardSetup(): SetupCell[] {
    return [
        ...headerRow(1, [
            {'zh-CN': '日期', en: 'Date'},
            ID,
            T.qty,
            T.price,
            T.amount,
        ]),
        ...ORDERS.flatMap((o, i) => [
            {cell: `A${i + 2}`, value: o.date, numFmt: DATE_FMT},
            {cell: `B${i + 2}`, value: PRODUCTS[o.product].id},
            {cell: `C${i + 2}`, value: o.qty},
        ]),
        {cell: 'H1', value: ID, header: true},
        {cell: 'I1', value: T.item, header: true},
        {cell: 'J1', value: T.price, header: true},
        ...PRODUCTS.flatMap((p, i) => [
            {cell: `H${i + 2}`, value: p.id},
            {cell: `I${i + 2}`, value: p.name},
            {cell: `J${i + 2}`, value: p.price},
        ]),
        {cell: 'L2', value: {'zh-CN': '总销售额', en: 'Total sales'}},
        {
            cell: 'L3',
            value: {'zh-CN': `${BIG} 元以上的单数`, en: `Orders of ${BIG}+`},
        },
        {cell: 'L4', value: {'zh-CN': '第二大的一单', en: '2nd largest order'}},
        {cell: 'L5', value: {'zh-CN': '平均每单', en: 'Average order'}},
    ]
}

/** Ten lines of the order book for the bug hunt. */
const LINES = ORDERS.slice(0, 10)
const lineAmount = LINES.map(orderAmount)
const lineTotal = lineAmount.reduce((a, b) => a + b, 0)
const BUG_TEXT_QTY = 10 // row whose quantity was typed as text
const BUG_STALE = 5 // row whose amount is a typed-in number
const BUG_WRONG_ROW = 8 // row whose amount reads the next row
const BUG_SHARE = 7 // row whose share divides by an unpinned total

function bugSetup(): SetupCell[] {
    const out: SetupCell[] = [
        ...headerRow(1, [
            T.item,
            T.price,
            T.qty,
            T.amount,
            {'zh-CN': '占比', en: 'Share'},
        ]),
        {cell: 'G2', value: T.total},
        {cell: 'G3', value: {'zh-CN': '订单数', en: 'Orders'}},
        {cell: 'H2', value: `=SUM(D2:D${LINES.length})`},
        {cell: 'H3', value: `=COUNT(C2:C${LINES.length + 1})`},
    ]
    LINES.forEach((o, i) => {
        const r = i + 2
        out.push(
            {cell: `A${r}`, value: PRODUCTS[o.product].name},
            {cell: `B${r}`, value: PRODUCTS[o.product].price},
            {cell: `C${r}`, value: r === BUG_TEXT_QTY ? `'${o.qty}` : o.qty},
            {
                cell: `D${r}`,
                value:
                    r === BUG_STALE
                        ? 999
                        : r === BUG_WRONG_ROW
                          ? `=B${r + 1}*C${r + 1}`
                          : `=B${r}*C${r}`,
            },
            {
                cell: `E${r}`,
                value: r === BUG_SHARE ? `=D${r}/H${r}` : `=D${r}/$H$2`,
                numFmt: '0.0%',
            }
        )
    })
    return out
}

const LINE_LAST = LINES.length + 1

export const ch9: Chapter = {
    id: 'ch9',
    title: {'zh-CN': '综合练习', en: 'Putting it together'},
    lessons: [
        {
            id: 'dashboard',
            title: {'zh-CN': '月度看板', en: 'A sales dashboard'},
            body: {
                'zh-CN':
                    '把学过的串起来：订单表只有编号和数量。先按编号从右边的商品表查出单价（D 列），算出金额（E 列），再在 M 列做四个汇总。用什么方法都行。',
                en: 'Everything at once: the order book has only IDs and quantities. Look up each price from the product table on the right (column D), work out the amounts (column E), then fill the four summaries in column M. Any method will do.',
            },
            setup: dashboardSetup(),
            colWidths: {A: 13, I: 13, L: 17},
            targets: [
                {
                    cells: `D2:D${LAST}`,
                    label: T.price,
                    expect: ORDERS.map((o) => ({
                        number: PRODUCTS[o.product].price,
                    })),
                    formula: true,
                },
                {
                    cells: `E2:E${LAST}`,
                    label: T.amount,
                    expect: amounts.map((a) => ({number: a})),
                    formula: true,
                },
                {
                    cells: 'M2',
                    label: {'zh-CN': '总销售额', en: 'Total sales'},
                    expect: {number: total},
                    uses: ['SUM'],
                },
                {
                    cells: 'M3',
                    label: {
                        'zh-CN': `${BIG} 元以上的单数`,
                        en: `Orders of ${BIG}+`,
                    },
                    expect: {number: amounts.filter((a) => a >= BIG).length},
                    uses: ['COUNTIF'],
                },
                {
                    cells: 'M4',
                    label: {'zh-CN': '第二大的一单', en: '2nd largest order'},
                    expect: {number: [...amounts].sort((a, b) => b - a)[1]},
                    uses: ['LARGE'],
                },
                {
                    cells: 'M5',
                    label: {'zh-CN': '平均每单', en: 'Average order'},
                    expect: {number: total / N},
                    uses: ['AVERAGE'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '单价：=VLOOKUP(B2,$H$2:$J$9,3,FALSE) 或 INDEX/MATCH。LARGE(区域, 2) 是第二大的值。',
                        en: 'Price: =VLOOKUP(B2,$H$2:$J$9,3,FALSE), or INDEX/MATCH. LARGE(range, 2) is the second largest value.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=C2*D2；=SUM(E2:E${LAST})、=COUNTIF(E2:E${LAST},">=${BIG}")、=LARGE(E2:E${LAST},2)、=AVERAGE(E2:E${LAST})`,
                        en: `=C2*D2; =SUM(E2:E${LAST}), =COUNTIF(E2:E${LAST},">=${BIG}"), =LARGE(E2:E${LAST},2), =AVERAGE(E2:E${LAST})`,
                    },
                },
            ],
            solution: {
                ...fill(
                    `D2:D${LAST}`,
                    (r) => `=VLOOKUP(B${r},$H$2:$J$9,3,FALSE)`
                ),
                ...fill(`E2:E${LAST}`, (r) => `=C${r}*D${r}`),
                M2: `=SUM(E2:E${LAST})`,
                M3: `=COUNTIF(E2:E${LAST},">=${BIG}")`,
                M4: `=LARGE(E2:E${LAST},2)`,
                M5: `=AVERAGE(E2:E${LAST})`,
            },
            recap: {
                'zh-CN': '查找、计算、汇总——大多数报表就是这三步。',
                en: 'Look up, calculate, summarise: most reports are those three steps.',
            },
        },
        {
            id: 'find-bugs',
            title: {'zh-CN': '找 bug', en: 'Bug hunt'},
            body: {
                'zh-CN':
                    '这张表看着没问题，其实藏着 5 处错误：写死的数、引用错了行、少算了一行、该锁没锁、以文本存的数字。全部改好之后，四项检查都会通过。',
                en: 'This sheet looks fine but hides five mistakes: a typed-in number, a reference to the wrong row, a total that misses a row, a reference that should be pinned, and a number stored as text. Fix them all and the four checks pass.',
            },
            setup: bugSetup(),
            start: 'A1',
            colWidths: {A: 13, G: 10},
            targets: [
                {
                    cells: `D2:D${LINE_LAST}`,
                    label: T.amount,
                    expect: lineAmount.map((a) => ({number: a})),
                    formula: true,
                    quiet: true,
                },
                {
                    cells: `E2:E${LINE_LAST}`,
                    label: {'zh-CN': '占比', en: 'Share'},
                    expect: lineAmount.map((a) => ({number: a / lineTotal})),
                    formula: true,
                    quiet: true,
                },
                {
                    cells: 'H2',
                    label: T.total,
                    expect: {number: lineTotal},
                    uses: ['SUM'],
                },
                {
                    cells: 'H3',
                    label: {'zh-CN': '订单数', en: 'Orders'},
                    expect: {number: LINES.length},
                    uses: ['COUNT'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '先显示公式，看看哪一格不是公式、哪一格引用的行不对。',
                        en: 'Show formulas first: look for the cell that is not a formula and the one that reads the wrong row.',
                    },
                    keys: ['toggleFormulas'],
                },
                {
                    text: {
                        'zh-CN':
                            '订单数少了一个？找那个靠左对齐的数量，重新输入。合计的区域到第几行？',
                        en: "One order short? Find the quantity that sits on the left and type it again. How far down does the total's range go?",
                    },
                },
                {
                    text: {
                        'zh-CN': `D${BUG_STALE}、D${BUG_WRONG_ROW}、C${BUG_TEXT_QTY}、H2、E${BUG_SHARE}。`,
                        en: `D${BUG_STALE}, D${BUG_WRONG_ROW}, C${BUG_TEXT_QTY}, H2, E${BUG_SHARE}.`,
                    },
                },
            ],
            solution: {
                [`D${BUG_STALE}`]: `=B${BUG_STALE}*C${BUG_STALE}`,
                [`D${BUG_WRONG_ROW}`]: `=B${BUG_WRONG_ROW}*C${BUG_WRONG_ROW}`,
                [`C${BUG_TEXT_QTY}`]: String(LINES[BUG_TEXT_QTY - 2].qty),
                H2: `=SUM(D2:D${LINE_LAST})`,
                [`E${BUG_SHARE}`]: `=D${BUG_SHARE}/$H$2`,
            },
            recap: {
                'zh-CN':
                    '这五种错误占了表格 bug 的大半。养成习惯：写完显示一下公式，扫一眼。',
                en: 'These five make up most spreadsheet bugs. Make a habit of it: when you finish, show the formulas and take a look.',
            },
        },
    ],
}
