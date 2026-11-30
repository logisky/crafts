// Chapter 13 — sheets that hold up: checking inputs, auditing for errors,
// keeping assumptions apart from formulas, and proving that totals agree.

import {fill} from '../a1'
import type {Chapter, Expect, I18n} from '../types'
import {CATEGORIES, ORDERS, PRODUCTS, PRODUCT_CATEGORY, headerRow} from './data'
import {orderTable} from './ch5'
import {productTable} from './ch8'

const text = (t: I18n): Expect => ({text: t})

const OK = {'zh-CN': '正常', en: 'OK'}
const NAN = {'zh-CN': '不是数字', en: 'Not a number'}
const MISSING = {'zh-CN': '缺失', en: 'Missing'}
const NONPOS = {'zh-CN': '不是正数', en: 'Not positive'}
/** What came in on a form, and what the check should say about it. */
const INPUTS: [number | string | undefined, I18n][] = [
    [12, OK],
    ["'12", NAN],
    [undefined, MISSING],
    [-5, NONPOS],
    [30, OK],
    ['n/a', NAN],
]

/** Party size and bill per table; some sizes are 0 or missing, one bill is "TBD". */
const PEOPLE: (number | undefined)[] = [3, 0, 4, undefined, 5, 2, 0, 6, 3, 4]
const BILLS: (number | string)[] = [
    90,
    45,
    120,
    60,
    'TBD',
    80,
    30,
    150,
    99,
    100,
]
const perHead = PEOPLE.map((p, i): number | 'div' | 'value' =>
    typeof BILLS[i] === 'string'
        ? 'value'
        : !p
          ? 'div'
          : (BILLS[i] as number) / p
)

const SCENARIO_NAMES: I18n[] = [
    {'zh-CN': '基准', en: 'Base'},
    {'zh-CN': '促销', en: 'Promotion'},
]
/** Price, cost per cup, cups a day, days a month, rent — per scenario. */
const ASSUME = [
    [26, 9, 180, 30, 30000],
    [22, 9, 240, 30, 30000],
]
const profit = ([p, c, cups, days, rent]: number[]) =>
    (p - c) * cups * days - rent
const wrongProfit = ([p, c, cups, days, rent]: number[]) =>
    p - c * cups * days - rent
const ASSUME_LABELS: I18n[] = [
    {'zh-CN': '售价', en: 'Price'},
    {'zh-CN': '每杯成本', en: 'Cost per cup'},
    {'zh-CN': '每天杯数', en: 'Cups a day'},
    {'zh-CN': '每月天数', en: 'Days a month'},
    {'zh-CN': '房租', en: 'Rent'},
]

/** IDs as pasted from a chat message: stray spaces around some. */
const PASTED = [' P03', 'P07 ', 'P01', ' P05 ']

const LAST = ORDERS.length + 1
/** The order whose category was typed with a trailing space (a scone). */
const BAD_ORDER = 8
const BAD_ROW = BAD_ORDER + 2

export const ch13: Chapter = {
    id: 'ch13',
    title: {'zh-CN': '稳健的表格', en: 'Sheets that hold up'},
    lessons: [
        {
            id: 'validate-input',
            title: {'zh-CN': '检查输入', en: 'Checking inputs'},
            ask: {
                'zh-CN':
                    '网上订单表里填的「数量」乱七八糟：有空着的、有写成文字的、还有负数。帮我在 B 列给每一行标一下：空的写「缺失」，不是数字写「不是数字」，0 或更小写「不是正数」，其余写「正常」。',
                en: 'The quantities on the online order form are a mess: some blank, some typed as text, one negative. Label each row in column B: blank is "Missing", not a number is "Not a number", 0 or less is "Not positive", and anything else is "OK".',
            },
            point: {
                'zh-CN':
                    '`ISBLANK(x)` 判断是不是空，`ISNUMBER(x)` 判断是不是真正的数字（文本形式的 "12" 不算）。空格子也「不是数字」，所以要先查空、再查类型、最后看大小：`IF(ISBLANK(x), …, IF(NOT(ISNUMBER(x)), …, …))`，也可以用 IFS。',
                en: '`ISBLANK(x)` tests for empty, `ISNUMBER(x)` for a real number (a "12" stored as text fails). An empty cell is also not a number, so check empty first, then the type, then the range: `IF(ISBLANK(x), …, IF(NOT(ISNUMBER(x)), …, …))`. IFS works too.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '数量', en: 'Qty'},
                    {'zh-CN': '检查', en: 'Check'},
                ]),
                ...INPUTS.flatMap(([v], i) =>
                    v === undefined ? [] : [{cell: `A${i + 2}`, value: v}]
                ),
            ],
            colWidths: {B: 14},
            targets: [
                {
                    cells: 'B2:B7',
                    label: {'zh-CN': '检查', en: 'Check'},
                    expect: INPUTS.map(([, s]) => text(s)),
                    uses: ['ISBLANK', 'ISNUMBER'],
                    traps: [
                        {
                            value: INPUTS.map(([, s]) =>
                                text(s === MISSING ? NAN : s)
                            ),
                            say: {
                                'zh-CN':
                                    '空格子也「不是数字」。先用 ISBLANK 把缺失的挑出来，再判断是不是数字。',
                                en: 'An empty cell is "not a number" too. Pick out the missing ones with ISBLANK first, then check for numbers.',
                            },
                            via: fill(
                                'B2:B7',
                                (r) =>
                                    `=IF(NOT(ISNUMBER(A${r})),"不是数字",IF(A${r}<=0,"不是正数","正常"))`
                            ),
                        },
                    ],
                },
            ],
            solution: fill(
                'B2:B7',
                (r) =>
                    `=IF(ISBLANK(A${r}),"缺失",IF(NOT(ISNUMBER(A${r})),"不是数字",IF(A${r}<=0,"不是正数","正常")))`
            ),
            recap: {
                'zh-CN':
                    '检查的顺序很重要：先排除空的，再排除类型不对的，最后才看数值范围。',
                en: 'Order matters: rule out empty first, then the wrong type, and only then the range.',
            },
        },
        {
            id: 'audit-errors',
            title: {'zh-CN': '体检：错误和空格', en: 'An audit'},
            ask: {
                'zh-CN':
                    '这张分账表我要交给会计了，交之前想先体检一下：C 列「人均」里一共有几个错误值？A 列有几桌人数没填？分别写在 F2 和 F3。',
                en: "I'm about to hand this bill-splitting sheet to the accountant, and I'd like to check it first: how many errors are in the per-head column C, and how many tables have no party size in A? Put them in F2 and F3.",
            },
            point: {
                'zh-CN':
                    'COUNTIF 一次只能数一种错误；`ISERROR` 对任何错误都是 TRUE，`SUMPRODUCT(--ISERROR(区域))` 用 `--` 把 TRUE/FALSE 变成 1/0 再加起来，所有错误一次数完。`COUNTBLANK(区域)` 数空格子。',
                en: 'COUNTIF counts only one kind of error at a time. `ISERROR` is TRUE for any error, and `SUMPRODUCT(--ISERROR(range))` turns TRUE/FALSE into 1/0 with `--` and adds them, counting every error at once. `COUNTBLANK(range)` counts empty cells.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '人数', en: 'People'},
                    {'zh-CN': '账单', en: 'Bill'},
                    {'zh-CN': '人均', en: 'Per head'},
                ]),
                ...PEOPLE.flatMap((p, i) => [
                    ...(p === undefined ? [] : [{cell: `A${i + 2}`, value: p}]),
                    {cell: `B${i + 2}`, value: BILLS[i]},
                    {cell: `C${i + 2}`, value: `=B${i + 2}/A${i + 2}`},
                ]),
                {cell: 'E2', value: {'zh-CN': '错误值', en: 'Errors'}},
                {
                    cell: 'E3',
                    value: {'zh-CN': '没填的人数', en: 'Missing sizes'},
                },
            ],
            colWidths: {E: 14},
            targets: [
                {
                    cells: 'F2',
                    label: {'zh-CN': '错误值', en: 'Errors'},
                    expect: {
                        number: perHead.filter((v) => typeof v !== 'number')
                            .length,
                    },
                    uses: ['ISERROR'],
                    traps: [
                        {
                            value: {
                                number: perHead.filter((v) => v === 'div')
                                    .length,
                            },
                            say: {
                                'zh-CN':
                                    '只数到了 #DIV/0!，还有一个 #VALUE!（账单写成了文字）。用 ISERROR 一起数。',
                                en: 'That counts only #DIV/0!; there is a #VALUE! too (a bill typed as text). Count them all with ISERROR.',
                            },
                            via: {F2: '=COUNTIF(C2:C11,"#DIV/0!")'},
                        },
                    ],
                },
                {
                    cells: 'F3',
                    label: {'zh-CN': '没填的人数', en: 'Missing sizes'},
                    expect: {
                        number: PEOPLE.filter((p) => p === undefined).length,
                    },
                    uses: ['COUNTBLANK'],
                },
            ],
            solution: {
                F2: '=SUMPRODUCT(--ISERROR(C2:C11))',
                F3: '=COUNTBLANK(A2:A11)',
            },
            recap: {
                'zh-CN':
                    '把体检公式留在表里，以后每次改完数据都能一眼看到有没有问题。',
                en: 'Leave the audit formulas in the sheet, and every later edit shows at a glance whether something broke.',
            },
        },
        {
            id: 'assumptions',
            title: {
                'zh-CN': '假设和公式分开',
                en: 'Assumptions apart from formulas',
            },
            ask: {
                'zh-CN':
                    '我在想要不要搞促销：降价，但多卖几杯。两套方案的数都摆在 B、C 两列了。帮我在第 8 行算出每个方案一个月能赚多少（每杯毛利 × 每天杯数 × 天数，再减房租），再在 B10 写出哪个方案赚得多。',
                en: "I'm weighing a promotion: lower price, more cups. Both plans' numbers are in columns B and C. Work out each plan's monthly profit in row 8 (margin per cup × cups a day × days, minus rent), and in B10 name the plan that earns more.",
            },
            point: {
                'zh-CN':
                    '公式里只写格子，不写 26、180 这样的数：假设一改，结果就跟着变。先算的部分要括起来，`(售价-成本)*杯数` 和 `售价-成本*杯数` 是两回事。`IF(条件, 甲, 乙)` 也可以直接返回一个格子，比如方案名所在的表头。',
                en: "Only cells in the formula, never numbers like 26 or 180, so changing an assumption changes the result. Bracket what goes first: `(price-cost)*cups` is not `price-cost*cups`. `IF(condition, a, b)` can return a cell too, such as the header holding a plan's name.",
            },
            keys: ['fillRight'],
            setup: [
                {cell: 'B1', value: SCENARIO_NAMES[0], header: true},
                {cell: 'C1', value: SCENARIO_NAMES[1], header: true},
                ...ASSUME_LABELS.flatMap((label, r) => [
                    {cell: `A${r + 2}`, value: label},
                    {cell: `B${r + 2}`, value: ASSUME[0][r]},
                    {cell: `C${r + 2}`, value: ASSUME[1][r]},
                ]),
                {
                    cell: 'A8',
                    value: {'zh-CN': '月利润', en: 'Monthly profit'},
                    header: true,
                },
                {
                    cell: 'A10',
                    value: {'zh-CN': '更好的方案', en: 'Better plan'},
                    header: true,
                },
            ],
            colWidths: {A: 14, B: 11, C: 11},
            targets: [
                {
                    cells: 'B8:C8',
                    label: {'zh-CN': '月利润', en: 'Monthly profit'},
                    expect: ASSUME.map((a) => ({number: profit(a)})),
                    formula: true,
                    traps: [
                        {
                            value: ASSUME.map((a) => ({
                                number: wrongProfit(a),
                            })),
                            say: {
                                'zh-CN':
                                    '乘法先算了：成本被乘上了杯数和天数，售价却没有。把「售价 − 成本」括起来。',
                                en: 'The multiplication went first: cost got multiplied by cups and days, price did not. Put "price − cost" in parentheses.',
                            },
                            via: fill(
                                'B8:C8',
                                (_, c) => `=${c}2-${c}3*${c}4*${c}5-${c}6`
                            ),
                        },
                    ],
                },
                {
                    cells: 'B10',
                    label: {'zh-CN': '更好的方案', en: 'Better plan'},
                    expect: text(
                        SCENARIO_NAMES[
                            profit(ASSUME[1]) > profit(ASSUME[0]) ? 1 : 0
                        ]
                    ),
                    uses: ['IF'],
                },
            ],
            solution: {
                ...fill('B8:C8', (_, c) => `=(${c}2-${c}3)*${c}4*${c}5-${c}6`),
                B10: '=IF(C8>B8,C1,B1)',
            },
            recap: {
                'zh-CN':
                    '降价 15% 但多卖 1/3，利润反而更高——把假设摆在格子里，这种账一改就清楚。',
                en: 'Cut the price 15%, sell a third more, and profit rises: with assumptions in cells, a change like that is one edit away.',
            },
        },
        {
            id: 'trim-lookup',
            title: {'zh-CN': '看不见的空格', en: 'Invisible spaces'},
            ask: {
                'zh-CN':
                    '供应商在微信里发来几个商品编号，我粘到了 F 列。帮我在 G 列查出它们的单价。',
                en: 'The supplier sent some product IDs over chat, and I pasted them into column F. Look up their prices in column G.',
            },
            point: {
                'zh-CN':
                    '粘贴来的文字常带着看不见的空格，「 P03」和「P03」不是同一个值，查找就会返回 #N/A。先用 `TRIM(文本)` 去掉首尾空格再查：`VLOOKUP(TRIM(编号), 表, 列号, FALSE)`。`LEN(x)` 能露出空格：长度比看到的多，就是有空格。',
                en: 'Pasted text often carries invisible spaces, and " P03" is not "P03", so the lookup returns #N/A. Strip them with `TRIM(text)` before looking up: `VLOOKUP(TRIM(id), table, col, FALSE)`. `LEN(x)` gives them away: longer than it looks means spaces.',
            },
            setup: [
                ...productTable(),
                {cell: 'F1', value: {'zh-CN': '编号', en: 'ID'}, header: true},
                {
                    cell: 'G1',
                    value: {'zh-CN': '单价', en: 'Price'},
                    header: true,
                },
                ...PASTED.map((id, i) => ({cell: `F${i + 2}`, value: id})),
            ],
            colWidths: {B: 13},
            targets: [
                {
                    cells: 'G2:G5',
                    label: {'zh-CN': '单价', en: 'Price'},
                    expect: PASTED.map((id) => ({
                        number: PRODUCTS.find((p) => p.id === id.trim())!.price,
                    })),
                    uses: ['TRIM', 'VLOOKUP'],
                    traps: [
                        {
                            value: {error: '#N/A'},
                            say: {
                                'zh-CN':
                                    '编号前后有空格，「 P03」和「P03」不是同一个值。先 TRIM 再查。',
                                en: 'The IDs have spaces around them, and " P03" is not "P03". TRIM first, then look up.',
                            },
                            via: fill(
                                'G2:G5',
                                (r) => `=VLOOKUP(F${r},$A$2:$D$9,4,FALSE)`
                            ),
                        },
                    ],
                },
            ],
            solution: fill(
                'G2:G5',
                (r) => `=VLOOKUP(TRIM(F${r}),$A$2:$D$9,4,FALSE)`
            ),
            recap: {
                'zh-CN': '查不到又「明明一样」的时候，先怀疑空格和文本数字。',
                en: 'When a lookup fails on something that "is clearly there", suspect spaces and text numbers first.',
            },
        },
        {
            id: 'reconcile',
            title: {'zh-CN': '对账', en: 'Reconciling'},
            ask: {
                'zh-CN':
                    '按品类的销售额已经汇总在 I 列了，可我总觉得加起来跟总金额对不上。帮我在 I7 放一个检查，对得上就显示 TRUE；I8 算出差多少。然后把差额的来源找出来修好。',
                en: "The sales by category are already totalled in column I, but I have a feeling they don't add up to the grand total. Put a check in I7 that shows TRUE when they agree, and the difference in I8. Then track down where the gap comes from and fix it.",
            },
            point: {
                'zh-CN':
                    '比较本身就是公式：`=SUM(甲)=SUM(乙)` 得到 TRUE 或 FALSE，留在表里随时报警。差额往往正好是某一单的金额；SUMIF 要求品类名一字不差，后面多一个空格的那单就哪个品类都不算。',
                en: "A comparison is a formula: `=SUM(a)=SUM(b)` gives TRUE or FALSE, and left in the sheet it keeps watch. A gap is often exactly one order's amount; SUMIF needs the category spelled exactly, so an order with a trailing space lands in no category at all.",
            },
            setup: [
                ...orderTable().map((c) =>
                    c.cell === `D${BAD_ROW}` && typeof c.value === 'object'
                        ? {
                              ...c,
                              value: {
                                  'zh-CN': `${c.value['zh-CN']} `,
                                  en: `${c.value.en} `,
                              },
                          }
                        : c
                ),
                {
                    cell: 'H1',
                    value: {'zh-CN': '品类', en: 'Category'},
                    header: true,
                },
                {
                    cell: 'I1',
                    value: {'zh-CN': '销售额', en: 'Sales'},
                    header: true,
                },
                ...CATEGORIES.flatMap((name, i) => [
                    {cell: `H${i + 2}`, value: name},
                    {
                        cell: `I${i + 2}`,
                        value: `=SUMIF($D$2:$D$${LAST},H${i + 2},$F$2:$F$${LAST})`,
                    },
                ]),
                {cell: 'H7', value: {'zh-CN': '对得上吗', en: 'Agree?'}},
                {cell: 'H8', value: {'zh-CN': '差额', en: 'Difference'}},
            ],
            colWidths: {A: 13, C: 13, H: 11},
            targets: [
                {
                    cells: 'I7',
                    label: {'zh-CN': '对得上吗', en: 'Agree?'},
                    expect: {bool: true},
                    uses: ['SUM'],
                    traps: [
                        {
                            value: {bool: false},
                            say: {
                                'zh-CN':
                                    '检查写对了，但对不上：有一单没被任何品类算进去。看看哪一行的品类名和 H 列写得不完全一样。',
                                en: 'The check is right, and it fails: one order is counted under no category. Look for a row whose category is not spelled exactly as in column H.',
                            },
                            via: {I7: `=SUM(I2:I5)=SUM(F2:F${LAST})`},
                        },
                    ],
                },
                {
                    cells: 'I8',
                    label: {'zh-CN': '差额', en: 'Difference'},
                    expect: {number: 0},
                    uses: ['SUM'],
                },
            ],
            solution: {
                I7: `=SUM(I2:I5)=SUM(F2:F${LAST})`,
                I8: `=SUM(F2:F${LAST})-SUM(I2:I5)`,
                [`D${BAD_ROW}`]:
                    CATEGORIES[PRODUCT_CATEGORY[ORDERS[BAD_ORDER].product]],
            },
            recap: {
                'zh-CN':
                    '每张汇总表都值得一个「总数对得上吗」的检查格。它不会让错误消失，但会让错误藏不住。',
                en: 'Every summary deserves a "do the totals agree?" cell. It will not stop mistakes, but it stops them hiding.',
            },
        },
    ],
}
