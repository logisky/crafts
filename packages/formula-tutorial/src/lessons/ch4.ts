// Chapter 4 — logic: choosing a result by a condition.

import {fill} from '../a1'
import type {Chapter, Expect, I18n} from '../types'
import {STAFF, T, headerRow, rows} from './data'

const N = STAFF.length
const LAST = N + 1

const MET = {'zh-CN': '达标', en: 'Met'}
const NOT_MET = {'zh-CN': '未达标', en: 'Not met'}
const NAME = {'zh-CN': '姓名', en: 'Name'}
const SALES = {'zh-CN': '销售额', en: 'Sales'}
const TARGET = {'zh-CN': '目标', en: 'Target'}

const text = (t: I18n | string | string[]): Expect => ({text: t})

const BONUS = 500
const ATTEND = 0.95

/** A–D by score: 90 and up, 80, 60, below. */
function grade(score: number): string {
    if (score >= 90) return 'A'
    if (score >= 80) return 'B'
    if (score >= 60) return 'C'
    return 'D'
}

const DEPTS: Record<string, I18n> = {
    A: {'zh-CN': '门店', en: 'Store'},
    B: {'zh-CN': '烘焙', en: 'Bakery'},
    C: {'zh-CN': '外卖', en: 'Delivery'},
}

/** Revenue and cups per stall for lesson 4.5; some sold nothing. */
const STALLS: [I18n, number, number][] = [
    [{'zh-CN': '东门', en: 'East gate'}, 0, 0],
    [{'zh-CN': '西门', en: 'West gate'}, 1320, 60],
    [{'zh-CN': '南广场', en: 'South square'}, 945, 45],
    [{'zh-CN': '北站', en: 'North station'}, 0, 0],
    [{'zh-CN': '图书馆', en: 'Library'}, 1508, 52],
]
const DASHES = ['—', '-', '–', '--']

export const ch4: Chapter = {
    id: 'ch4',
    title: {'zh-CN': '逻辑判断', en: 'Logic'},
    lessons: [
        {
            id: 'if-target',
            title: {'zh-CN': '达标了吗', en: 'Did they make it?'},
            body: {
                'zh-CN':
                    'IF(条件, 成立时, 不成立时)：按条件二选一。销售额不低于目标就写「达标」，否则写「未达标」，填满 D2:D9。文字要放在英文双引号里。',
                en: 'IF(condition, if true, if false) picks one of two results. Where sales are at least the target write "Met", otherwise "Not met"; fill D2:D9. Text goes inside double quotes.',
            },
            setup: [
                ...headerRow(1, [
                    NAME,
                    SALES,
                    TARGET,
                    {'zh-CN': '结果', en: 'Result'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.sales, s.target])
                ),
            ],
            colWidths: {A: 12},
            targets: [
                {
                    cells: `D2:D${LAST}`,
                    label: {'zh-CN': '结果', en: 'Result'},
                    expect: STAFF.map((s) =>
                        text(s.sales >= s.target ? MET : NOT_MET)
                    ),
                    uses: ['IF'],
                    traps: [
                        {
                            value: STAFF.map((s) =>
                                text(s.sales > s.target ? MET : NOT_MET)
                            ),
                            say: {
                                'zh-CN':
                                    '正好等于目标也算达标：用 >= 而不是 >。',
                                en: 'Hitting the target exactly counts too: use >= rather than >.',
                            },
                            via: fill(
                                `D2:D${LAST}`,
                                (r) => `=IF(B${r}>C${r},"达标","未达标")`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '条件是 B2>=C2。',
                        en: 'The condition is B2>=C2.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=IF(B2>=C2,"达标","未达标")，再向下填充。',
                        en: '=IF(B2>=C2,"Met","Not met"), then fill down.',
                    },
                    keys: ['fillDown'],
                },
            ],
            solution: fill(
                `D2:D${LAST}`,
                (r) => `=IF(B${r}>=C${r},"达标","未达标")`
            ),
            recap: {
                'zh-CN': 'IF 让一个公式按情况给出不同的结果。',
                en: 'IF lets one formula give different results case by case.',
            },
        },
        {
            id: 'if-and',
            title: {'zh-CN': '两个条件都要满足', en: 'Both conditions'},
            body: {
                'zh-CN': `奖金规则：销售额达标，并且出勤率不低于 95%，奖金 ${BONUS}，否则 0。AND(条件1, 条件2) 在两个条件都成立时才为真。算出 E2:E9。`,
                en: `The bonus is ${BONUS} when sales reach the target AND attendance is at least 95%; otherwise 0. AND(cond1, cond2) is true only when both hold. Work out E2:E9.`,
            },
            setup: [
                ...headerRow(1, [
                    NAME,
                    SALES,
                    TARGET,
                    {'zh-CN': '出勤率', en: 'Attendance'},
                    {'zh-CN': '奖金', en: 'Bonus'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.sales, s.target, s.attendance])
                ),
                ...STAFF.map((_, i) => ({cell: `D${i + 2}`, numFmt: '0%'})),
            ],
            colWidths: {A: 12, D: 11},
            targets: [
                {
                    cells: `E2:E${LAST}`,
                    label: {'zh-CN': '奖金', en: 'Bonus'},
                    expect: STAFF.map((s) => ({
                        number:
                            s.sales >= s.target && s.attendance >= ATTEND
                                ? BONUS
                                : 0,
                    })),
                    uses: ['IF', 'AND'],
                    traps: [
                        {
                            value: STAFF.map((s) => ({
                                number:
                                    s.sales >= s.target ||
                                    s.attendance >= ATTEND
                                        ? BONUS
                                        : 0,
                            })),
                            say: {
                                'zh-CN':
                                    'OR 是满足一个就行；两个都要满足用 AND。',
                                en: 'OR is satisfied by either one; for both, use AND.',
                            },
                            via: fill(
                                `E2:E${LAST}`,
                                (r) =>
                                    `=IF(OR(B${r}>=C${r},D${r}>=0.95),${BONUS},0)`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            'AND 放在 IF 的条件位置：IF(AND(…, …), 500, 0)。',
                        en: 'AND goes where the IF condition goes: IF(AND(…, …), 500, 0).',
                    },
                },
                {
                    text: {
                        'zh-CN': `=IF(AND(B2>=C2,D2>=0.95),${BONUS},0)`,
                        en: `=IF(AND(B2>=C2,D2>=0.95),${BONUS},0)`,
                    },
                },
            ],
            solution: fill(
                `E2:E${LAST}`,
                (r) => `=IF(AND(B${r}>=C${r},D${r}>=0.95),${BONUS},0)`
            ),
            recap: {
                'zh-CN': 'AND 要全部成立，OR 只要一个成立。',
                en: 'AND needs every condition, OR needs any one.',
            },
        },
        {
            id: 'ifs-grade',
            title: {'zh-CN': '多档评级', en: 'Grades'},
            body: {
                'zh-CN':
                    '按考核分评级：90 及以上 A，80 及以上 B，60 及以上 C，其余 D。IFS(条件1, 结果1, 条件2, 结果2, …) 从左往右找第一个成立的条件。用 IFS 填满 C2:C9。',
                en: 'Grade the review scores: 90 and up is A, 80 and up B, 60 and up C, anything else D. IFS(cond1, result1, cond2, result2, …) returns the result of the first condition that holds. Fill C2:C9 with IFS.',
            },
            setup: [
                ...headerRow(1, [
                    NAME,
                    {'zh-CN': '考核分', en: 'Score'},
                    {'zh-CN': '评级', en: 'Grade'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.score])
                ),
            ],
            colWidths: {A: 12},
            targets: [
                {
                    cells: `C2:C${LAST}`,
                    label: {'zh-CN': '评级', en: 'Grade'},
                    expect: STAFF.map((s) => text(grade(s.score))),
                    uses: ['IFS'],
                    traps: [
                        {
                            value: STAFF.map((s) =>
                                text(s.score >= 60 ? 'C' : 'D')
                            ),
                            say: {
                                'zh-CN':
                                    'IFS 遇到第一个成立的条件就停：条件要从高分往低分写。',
                                en: 'IFS stops at the first condition that holds, so write them from the highest score down.',
                            },
                            via: fill(
                                `C2:C${LAST}`,
                                (r) =>
                                    `=IFS(B${r}>=60,"C",B${r}>=80,"B",B${r}>=90,"A",TRUE,"D")`
                            ),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '最后一档「其余」写成 TRUE, "D"：TRUE 总是成立。',
                        en: 'Write the last band, "anything else", as TRUE, "D": TRUE always holds.',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=IFS(B2>=90,"A",B2>=80,"B",B2>=60,"C",TRUE,"D")',
                        en: '=IFS(B2>=90,"A",B2>=80,"B",B2>=60,"C",TRUE,"D")',
                    },
                },
            ],
            solution: fill(
                `C2:C${LAST}`,
                (r) =>
                    `=IFS(B${r}>=90,"A",B${r}>=80,"B",B${r}>=60,"C",TRUE,"D")`
            ),
            recap: {
                'zh-CN': '多档判断用 IFS，比一层套一层的 IF 好读得多。',
                en: 'For several bands, IFS reads far better than IFs nested inside IFs.',
            },
        },
        {
            id: 'switch-dept',
            title: {'zh-CN': '编码换名字', en: 'Codes to names'},
            body: {
                'zh-CN':
                    '部门编码 A 是门店，B 是烘焙，C 是外卖。SWITCH(值, 情况1, 结果1, 情况2, 结果2, …) 按值逐个对照。在 C2:C9 写出部门名。',
                en: 'Department code A is the Store, B the Bakery, C Delivery. SWITCH(value, case1, result1, case2, result2, …) matches the value case by case. Write the department names in C2:C9.',
            },
            setup: [
                ...headerRow(1, [
                    NAME,
                    {'zh-CN': '部门编码', en: 'Dept code'},
                    {'zh-CN': '部门', en: 'Department'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.dept])
                ),
            ],
            colWidths: {A: 12, B: 11, C: 12},
            targets: [
                {
                    cells: `C2:C${LAST}`,
                    label: {'zh-CN': '部门', en: 'Department'},
                    expect: STAFF.map((s) => text(DEPTS[s.dept])),
                    uses: ['SWITCH'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '每一对是「编码, 名字」，编码也要加引号。',
                        en: 'Each pair is "code", "name"; the codes are text too, so quote them.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=SWITCH(B2,"A","门店","B","烘焙","C","外卖")',
                        en: '=SWITCH(B2,"A","Store","B","Bakery","C","Delivery")',
                    },
                },
            ],
            solution: fill(
                `C2:C${LAST}`,
                (r) => `=SWITCH(B${r},"A","门店","B","烘焙","C","外卖")`
            ),
            recap: {
                'zh-CN': '一个值对应一个结果时，SWITCH 最直接。',
                en: 'When each value maps to one result, SWITCH says it most directly.',
            },
        },
        {
            id: 'iferror',
            title: {'zh-CN': '除以 0 怎么办', en: 'Dividing by zero'},
            body: {
                'zh-CN':
                    '每个摊位的杯均价 = 营业额 ÷ 杯数。没开张的摊位杯数是 0，除以 0 会报错 #DIV/0!。IFERROR(公式, 出错时) 在出错时换成你给的值。算出 D2:D6，出错的显示「—」。',
                en: 'Average per cup is revenue ÷ cups for each stall. Stalls that never opened sold 0 cups, and dividing by 0 gives #DIV/0!. IFERROR(formula, if error) swaps an error for a value you choose. Work out D2:D6, showing "—" where it fails.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '摊位', en: 'Stall'},
                    {'zh-CN': '营业额', en: 'Revenue'},
                    {'zh-CN': '杯数', en: 'Cups'},
                    {'zh-CN': '杯均价', en: 'Per cup'},
                ]),
                ...rows(
                    2,
                    STALLS.map(([n, rev, cups]) => [n, rev, cups])
                ),
            ],
            colWidths: {A: 14},
            targets: [
                {
                    cells: 'D2:D6',
                    label: {'zh-CN': '杯均价', en: 'Per cup'},
                    expect: STALLS.map(([, rev, cups]): Expect =>
                        cups === 0 ? text(DASHES) : {number: rev / cups}
                    ),
                    uses: ['IFERROR'],
                    traps: [
                        {
                            value: {error: '#DIV/0!'},
                            say: {
                                'zh-CN':
                                    '杯数为 0 的行还在报错：用 IFERROR 把除法包起来。',
                                en: 'The rows with 0 cups still fail: wrap the division in IFERROR.',
                            },
                            via: fill('D2:D6', (r) => `=B${r}/C${r}`),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '先写 =B2/C2，再把它整个放进 IFERROR 的第一个参数。',
                        en: 'Write =B2/C2 first, then put all of it inside IFERROR as the first argument.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=IFERROR(B2/C2,"—")',
                        en: '=IFERROR(B2/C2,"—")',
                    },
                },
            ],
            solution: fill('D2:D6', (r) => `=IFERROR(B${r}/C${r},"—")`),
            recap: {
                'zh-CN':
                    '能预见的错误就提前接住，表格看起来干净，后面的汇总也不会被一个错误值拖垮。',
                en: 'Catch the errors you can foresee: the sheet reads cleanly, and one error value no longer breaks every total built on it.',
            },
        },
    ],
}
