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
            ask: {
                'zh-CN':
                    '早班刚结束：美式卖了 12 杯，拿铁 20 杯，可颂 7 个。帮我记到「今日销量」那一列，晚上对账要用。',
                en: "Morning shift's done: 12 Americanos, 20 lattes and 7 croissants. Could you note them in the Sold today column? I need them for tonight's count.",
            },
            point: {
                'zh-CN':
                    '每个格子都这样填：选中 → 输入 → 确认。Enter 确认后往下走一格，Tab 往右，Shift+Enter 往上——一列数可以一口气敲完。',
                en: 'Every cell is filled the same way: select, type, confirm. Enter confirms and moves down, Tab moves right, Shift+Enter moves up, so a column goes in without touching the mouse.',
            },
            keys: ['enter', 'tab', 'shiftEnter'],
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
            solution: {C2: '12', C3: '20', C4: '7'},
            recap: {
                'zh-CN': '选中、输入、Enter——表格里的一切都从这里开始。',
                en: 'Select, type, Enter: everything in a spreadsheet starts there.',
            },
        },
        {
            id: 'jump-to-end',
            title: {'zh-CN': '跳到最后一行', en: 'Jump to the last row'},
            ask: {
                'zh-CN':
                    '这个月的 200 张订单都录进来了。在最后一张订单的下一行，A 列写上「合计」，待会儿我要在那儿算总数。',
                en: 'All 200 orders for the month are in. In column A of the row right after the last order, write "Total"; that\'s where the month\'s sum will go.',
            },
            point: {
                'zh-CN':
                    '别一路往下滚。下面这个键直接跳到这一列数据的最后一格，再按一次 ↓ 就是下面的空行。同时按住 Shift，就是一路选过去。',
                en: "Don't scroll. This key jumps straight to the last filled cell of the column; one more ↓ is the empty row below. Hold Shift as well and it selects all the way there.",
            },
            keys: ['jumpDown', 'selectToEndDown'],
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
            ask: {
                'zh-CN':
                    '糟糕，价目表上拿铁写成了 62 块，其实是 26。客人看到要吓跑的，赶紧帮我改过来。',
                en: "Oops: the price list says a latte is 62, but it's 26. That'll scare customers off; please fix it.",
            },
            point: {
                'zh-CN':
                    '直接输入会替换整个格子；只想改其中一部分，按 F2 进入编辑。改乱了，撤销一步就回来。',
                en: 'Typing replaces the whole cell; to change only part of it, press F2 to edit. Made a mess? Undo takes you back a step.',
            },
            keys: ['editCell', 'undo'],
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
            solution: {B3: '26'},
            recap: {
                'zh-CN': '输入是替换，F2 是修改，撤销能退回一步。',
                en: 'Typing replaces, F2 edits, and undo takes a step back.',
            },
        },
    ],
}
