// Chapter 1 — the first formula: arithmetic, precedence, filling down, and
// telling a formula from a typed number.

import {fill} from '../a1'
import type {Chapter, SetupCell} from '../types'
import {AMOUNTS, PRODUCTS, SOLD, T, headerRow, rows} from './data'

/** Item / Price / Qty / Amount over rows 2–9, the Amount column empty. */
function productTable(): SetupCell[] {
    return [
        ...headerRow(1, [T.item, T.price, T.qty, T.amount]),
        ...rows(
            2,
            PRODUCTS.map((p, i) => [p.name, p.price, SOLD[i]])
        ),
    ]
}

const amountsExpect = AMOUNTS.map((n) => ({number: n}))

/** Goods / delivery per order, for the precedence lesson. */
const ORDERS: [number, number][] = [
    [120, 15],
    [86, 12],
    [45, 8],
]

/** The row whose amount was typed in and went stale (lesson 1.4). */
const STALE_ROW = 6

export const ch1: Chapter = {
    id: 'ch1',
    title: {'zh-CN': '第一个公式', en: 'Your first formula'},
    lessons: [
        {
            id: 'first-formula',
            title: {'zh-CN': '单价 × 数量', en: 'Price × quantity'},
            ask: {
                'zh-CN':
                    '美式今天卖了 12 杯，一杯 18 块。帮我在 D2 算出美式的销售额。别直接写结果——明天销量一改，这格就该跟着变。',
                en: "We sold 12 Americanos today at 18 each. Work out the Americano takings in D2. Don't just type the result: when tomorrow's count changes, this cell should follow.",
            },
            point: {
                'zh-CN':
                    '公式以 `=` 开头，写的是格子地址而不是数字，所以数据一变结果就跟着变。乘号是 `*`，除号是 `/`。输入 `=` 之后直接点格子，比手敲地址更不容易错。',
                en: "A formula starts with `=` and names cells, not numbers, so the result follows the data. Multiply is `*`, divide is `/`. After typing `=`, click the cells instead of typing addresses; it's harder to get wrong.",
            },
            setup: productTable(),
            colWidths: {A: 14},
            targets: [
                {
                    cells: 'D2',
                    label: {'zh-CN': '美式的金额', en: 'Americano amount'},
                    expect: amountsExpect[0],
                    formula: true,
                },
            ],
            solution: {D2: '=B2*C2'},
            recap: {
                'zh-CN': '改一下 C2 试试：D2 会自己更新。',
                en: 'Try changing C2: D2 updates by itself.',
            },
        },
        {
            id: 'parentheses',
            title: {'zh-CN': '先加后乘', en: 'Add first, then multiply'},
            ask: {
                'zh-CN':
                    '会员下单：商品金额加上运费，整单打九折。帮我把这三单折后要收多少钱算在 D 列。',
                en: 'Member orders: goods plus delivery, and the whole lot is 10% off (× 0.9). Work out what each of these three orders pays, in column D.',
            },
            point: {
                'zh-CN':
                    '公式和数学一样，先乘除、后加减。要先算的部分用括号括起来：`(a+b)*0.9` 和 `a+b*0.9` 是两回事。拿不准就加括号，多余的括号不会出错。',
                en: 'Formulas follow the usual order: multiply and divide before add and subtract. Put what must go first in parentheses: `(a+b)*0.9` is not `a+b*0.9`. When unsure, add them; extra parentheses never hurt.',
            },
            keys: ['fillDown'],
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '订单', en: 'Order'},
                    {'zh-CN': '商品金额', en: 'Goods'},
                    {'zh-CN': '运费', en: 'Delivery'},
                    {'zh-CN': '九折后', en: 'After 10% off'},
                ]),
                ...rows(
                    2,
                    ORDERS.map(([g, d], i) => [`A-00${i + 1}`, g, d])
                ),
            ],
            colWidths: {D: 14},
            targets: [
                {
                    cells: 'D2:D4',
                    label: {'zh-CN': '九折后', en: 'After 10% off'},
                    expect: ORDERS.map(([g, d]) => ({number: (g + d) * 0.9})),
                    formula: true,
                    traps: [
                        {
                            value: ORDERS.map(([g, d]) => ({
                                number: g + d * 0.9,
                            })),
                            say: {
                                'zh-CN':
                                    '乘法先算了：现在只有运费打了折。把加法用括号括起来。',
                                en: 'The multiplication went first, so only the delivery got the discount. Put the addition in parentheses.',
                            },
                            via: fill('D2:D4', (r) => `=B${r}+C${r}*0.9`),
                        },
                    ],
                },
            ],
            solution: fill('D2:D4', (r) => `=(B${r}+C${r})*0.9`),
            recap: {
                'zh-CN': '拿不准谁先算，就加括号。多余的括号不会出错。',
                en: 'When unsure what goes first, add parentheses. Extra ones never hurt.',
            },
        },
        {
            id: 'fill-down',
            title: {'zh-CN': '整列金额', en: 'A whole column'},
            ask: {
                'zh-CN':
                    '每样东西今天各卖了多少钱？D 列全部填上。现在才八行，以后几百行可不能一格一格敲。',
                en: "How much did each item take today? Fill in all of column D. It's eight rows now; with hundreds you won't want to type them one by one.",
            },
            point: {
                'zh-CN':
                    '一个公式写好，往下填充就能管住一整列：公式里的 `B2`、`C2` 会自动变成 `B3`、`C3`……这叫相对引用。写好第一格再选中整列向下填充；或者先选中整列、输入公式，用第二个键一次填满。',
                en: 'Write one formula and fill it down the column: its `B2` and `C2` become `B3` and `C3`, and so on. These are relative references. Write the first cell, select the column and fill down; or select the column first, type the formula, and confirm with the second key to fill it all at once.',
            },
            keys: ['fillDown', 'fillSelection'],
            setup: productTable(),
            colWidths: {A: 14},
            targets: [
                {
                    cells: 'D2:D9',
                    label: {'zh-CN': '金额', en: 'Amounts'},
                    expect: amountsExpect,
                    formula: true,
                },
            ],
            solution: fill('D2:D9', (r) => `=B${r}*C${r}`),
            recap: {
                'zh-CN': '相对引用让一个公式管住一整列。',
                en: 'Relative references let one formula serve a whole column.',
            },
        },
        {
            id: 'find-constant',
            title: {'zh-CN': '找出写死的数', en: 'Find the typed-in number'},
            ask: {
                'zh-CN':
                    '今天的金额加起来跟收银机对不上。我怀疑有人在 D 列哪一格直接敲了个数，后来销量改了它没跟着变。帮我把那一格找出来，改回公式。',
                en: "Today's amounts don't add up to the till. I think someone typed a number straight into column D, and it didn't follow when the count changed. Find that cell and make it a formula again.",
            },
            point: {
                'zh-CN':
                    '看起来对的值，不一定是算出来的。用下面的键让表格显示公式而不是结果，手敲的数一眼就能认出来；再按一次切回来。',
                en: "A value that looks right isn't necessarily calculated. This key shows formulas instead of results, so a typed-in number stands out at once; press it again to switch back.",
            },
            keys: ['toggleFormulas'],
            setup: [
                ...productTable(),
                ...Object.entries(
                    fill('D2:D9', (r) =>
                        r === STALE_ROW ? '100' : `=B${r}*C${r}`
                    )
                ).map(([cell, value]) => ({cell, value})),
            ],
            start: 'A1',
            colWidths: {A: 14},
            targets: [
                {
                    cells: 'D2:D9',
                    label: {'zh-CN': '金额', en: 'Amounts'},
                    expect: amountsExpect,
                    formula: true,
                    quiet: true,
                },
            ],
            solution: {[`D${STALE_ROW}`]: `=B${STALE_ROW}*C${STALE_ROW}`},
            recap: {
                'zh-CN':
                    '值看起来对，不代表它会一直对。显示公式是查表最快的办法。',
                en: 'A value that looks right will not stay right. Showing formulas is the quickest audit.',
            },
        },
    ],
}
