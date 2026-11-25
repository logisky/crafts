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
            body: {
                'zh-CN':
                    '公式以 = 开头。它引用的是格子，不是格子里的数，所以数据一变，结果跟着变。在 D2 写一个公式，算出美式的金额：单价 × 数量。乘号是 *。',
                en: 'A formula starts with =. It refers to cells, not to the numbers in them, so when the data changes the result follows. In D2, write a formula for the Americano amount: price × quantity. The multiplication sign is *.',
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            '输入 = 之后直接点 B2，再输入 *，再点 C2，按 Enter。点格子比敲地址更不容易错。',
                        en: 'Type =, click B2, type *, click C2, press Enter. Clicking is harder to get wrong than typing addresses.',
                    },
                },
                {text: {'zh-CN': '=B2*C2', en: '=B2*C2'}},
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
            body: {
                'zh-CN':
                    '会员订单是商品金额加运费，再整体打九折。公式和数学一样，先乘除后加减；要先算的部分用括号括起来。算出 D2:D4。',
                en: 'A member order is the goods plus delivery, all of it at 10% off (× 0.9). Formulas follow the usual order: multiply and divide before adding, unless parentheses say otherwise. Work out D2:D4.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN': '写好 D2，选中 D2:D4，向下填充。',
                        en: 'Write D2, select D2:D4 and fill down.',
                    },
                    keys: ['fillDown'],
                },
                {text: {'zh-CN': '=(B2+C2)*0.9', en: '=(B2+C2)*0.9'}},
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
            body: {
                'zh-CN':
                    '一个公式写好，就能复制给整列。复制时，公式里的 B2、C2 会跟着行变成 B3、C3……这叫相对引用。算出 D2:D9 的全部金额。',
                en: 'Write a formula once and copy it down the column. As it moves, B2 and C2 in it become B3 and C3, and so on; these are relative references. Fill in every amount in D2:D9.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN': '写好 D2，再选中 D2:D9，向下填充。',
                        en: 'Write D2, then select D2:D9 and fill down.',
                    },
                    keys: ['fillDown'],
                },
                {
                    text: {
                        'zh-CN':
                            '或者先选中 D2:D9，输入公式，用下面的键确认，整个选区一次填满。',
                        en: 'Or select D2:D9 first, type the formula, and confirm with this to fill the whole selection at once.',
                    },
                    keys: ['fillSelection'],
                },
                {
                    text: {
                        'zh-CN': '也可以拖动 D2 右下角的小方块。',
                        en: "You can also drag the small square at D2's bottom-right corner.",
                    },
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
            body: {
                'zh-CN':
                    'D 列看起来都是算出来的，其实有一格是手敲的数字——数量改过之后，它没有跟着变。找到它，改成公式。',
                en: 'Column D looks calculated, but one cell holds a typed-in number, and it went stale when the quantity changed. Find it and turn it into a formula.',
            },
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
            hints: [
                {
                    text: {
                        'zh-CN':
                            '让表格显示公式而不是结果，一眼就能看出哪一格不是公式。再按一次切回来。',
                        en: 'Show formulas instead of results and the odd one out is plain to see. Press it again to switch back.',
                    },
                    keys: ['toggleFormulas'],
                },
                {
                    text: {
                        'zh-CN': `是 D${STALE_ROW}。`,
                        en: `It is D${STALE_ROW}.`,
                    },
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
