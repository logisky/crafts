// Chapter 0 — getting around. No formulas yet; only values are checked.

import type {Chapter} from '../types'
import {PRODUCTS, T, headerRow, rows} from './data'

const ORDERS = 200
/** A fixed, irregular amount for order i (0-based). */
const orderAmount = (i: number) => 15 + ((i * 37) % 90)

export const ch0: Chapter = {
    id: 'ch0',
    title: {'zh-CN': '上手', en: 'Getting around'},
    lessons: [
        {
            id: 'enter-values',
            title: {'zh-CN': '填几个数', en: 'Type a few numbers'},
            body: {
                'zh-CN':
                    '今天卖出：美式 12 杯、拿铁 20 杯、可颂 7 个。把这三个数填进 C2:C4。表格里的每个格子都是这样填的：选中、输入、确认。',
                en: 'Today the shop sold 12 Americanos, 20 lattes and 7 croissants. Put those three numbers in C2:C4. Every cell is filled the same way: select it, type, confirm.',
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.price,
                    {'zh-CN': '今日销量', en: 'Sold today'},
                ]),
                ...rows(2, [
                    [PRODUCTS[0].name, PRODUCTS[0].price],
                    [PRODUCTS[1].name, PRODUCTS[1].price],
                    [PRODUCTS[5].name, PRODUCTS[5].price],
                ]),
            ],
            colWidths: {A: 14, C: 12},
            targets: [
                {
                    cells: 'C2:C4',
                    label: {'zh-CN': '今日销量', en: 'Sold today'},
                    expect: [{number: 12}, {number: 20}, {number: 7}],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '输完按 Enter 确认，选区会往下移一格，接着输下一个。',
                        en: 'Press Enter to confirm; the selection moves down one cell, ready for the next.',
                    },
                    keys: ['enter'],
                },
                {
                    text: {
                        'zh-CN': 'Tab 确认后往右移；Shift+Enter 确认后往上移。',
                        en: 'Tab confirms and moves right; Shift+Enter confirms and moves up.',
                    },
                    keys: ['tab', 'shiftEnter'],
                },
            ],
            solution: {C2: '12', C3: '20', C4: '7'},
            recap: {
                'zh-CN': '选中、输入、Enter——表格里的一切都从这里开始。',
                en: 'Select, type, Enter: everything in a spreadsheet starts there.',
            },
        },
        {
            id: 'jump-to-end',
            title: {'zh-CN': '跳到最后一行', en: 'Jump to the last row'},
            body: {
                'zh-CN': `这里有 ${ORDERS} 张订单。在最后一张订单下面那一行的 A 列写上「合计」。一路滚下去太慢了——有更快的办法。`,
                en: `There are ${ORDERS} orders here. In column A of the row just below the last order, type "Total". Scrolling all the way down is slow; there is a faster way.`,
            },
            setup: [
                ...headerRow(1, [{'zh-CN': '订单号', en: 'Order'}, T.amount]),
                ...rows(
                    2,
                    Array.from({length: ORDERS}, (_, i) => [
                        1001 + i,
                        orderAmount(i),
                    ])
                ),
            ],
            start: 'A2',
            colWidths: {A: 10},
            targets: [
                {
                    cells: `A${ORDERS + 2}`,
                    label: {'zh-CN': '合计行', en: 'Total row'},
                    expect: {text: T.total},
                    quiet: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '选中 A 列任意一格，按下面的键直接跳到这一列数据的最后一格，再按一次 ↓ 就到了下面的空行。',
                        en: 'Select any cell in column A and press this to jump to the last filled cell; one more ↓ is the empty row below.',
                    },
                    keys: ['jumpDown'],
                },
                {
                    text: {
                        'zh-CN': `是 A${ORDERS + 2}。`,
                        en: `It is A${ORDERS + 2}.`,
                    },
                },
            ],
            solution: {[`A${ORDERS + 2}`]: '合计'},
            recap: {
                'zh-CN':
                    '跳到数据的边缘比滚动快得多；同时按住 Shift，就是一路选过去。',
                en: 'Jumping to the edge of the data beats scrolling; hold Shift as well to select all the way there.',
            },
        },
        {
            id: 'fix-typo',
            title: {'zh-CN': '改一个错的数', en: 'Fix a wrong number'},
            body: {
                'zh-CN':
                    '菜单上拿铁是 26 元，表里错写成了 62。把它改对。直接输入会替换整个格子；只想改一部分时，进入编辑再改。',
                en: 'The menu says a latte is 26, but the sheet says 62. Fix it. Typing replaces the whole cell; to change only part of it, edit the cell instead.',
            },
            setup: [
                ...headerRow(1, [T.item, T.price]),
                ...rows(2, [
                    [PRODUCTS[0].name, 18],
                    [PRODUCTS[1].name, 62],
                    [PRODUCTS[2].name, 24],
                    [PRODUCTS[3].name, 28],
                    [PRODUCTS[4].name, 16],
                ]),
            ],
            colWidths: {A: 14},
            targets: [
                {
                    cells: 'B3',
                    label: {'zh-CN': '拿铁的单价', en: 'Latte price'},
                    expect: {number: 26},
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '选中 B3，直接输入 26 再按 Enter，整个格子就被替换了。',
                        en: 'Select B3, type 26 and press Enter: the whole cell is replaced.',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '想在原来的内容上改，按 F2 进入编辑，光标在末尾。',
                        en: 'To change the existing content instead, press F2; the cursor lands at the end.',
                    },
                    keys: ['editCell'],
                },
                {
                    text: {
                        'zh-CN': '改错了就撤销一步。',
                        en: 'Made a mess? Undo a step.',
                    },
                    keys: ['undo'],
                },
            ],
            solution: {B3: '26'},
            recap: {
                'zh-CN': '输入是替换，F2 是修改，撤销能退回一步。',
                en: 'Typing replaces, F2 edits, and undo takes a step back.',
            },
        },
    ],
}
