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
            ask: {
                'zh-CN':
                    '月底了，帮我看看每个人销售额达没达到目标：做到了就在 D 列写「达标」，没做到写「未达标」。正好踩线的也算达标。',
                en: 'It\'s month end. Check whether each person\'s sales reached their target: write "Met" in column D if they did, "Not met" if they didn\'t. Landing exactly on the target counts as met.',
            },
            point: {
                'zh-CN':
                    '`IF(条件, 成立时, 不成立时)` 按条件二选一。比较用 `>`、`>=`、`<`、`<=`、`=`、`<>`；「不低于」是 `>=`，不是 `>`。结果是文字时要放在英文双引号里，如 `"达标"`。',
                en: '`IF(condition, if true, if false)` picks one of two results. Compare with `>`, `>=`, `<`, `<=`, `=` and `<>`; "at least" is `>=`, not `>`. Text results go in double quotes, like `"Met"`.',
            },
            keys: ['fillDown'],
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
            ask: {
                'zh-CN':
                    '这个月的奖金：销售额达标、出勤率又不低于 95% 的，发 500；两条差一条都没有。帮我把每个人的奖金算在 E 列。',
                en: "This month's bonus: 500 for anyone who reached their sales target and also had at least 95% attendance; miss either and it's 0. Work out everyone's bonus in column E.",
            },
            point: {
                'zh-CN':
                    '`AND(条件1, 条件2, …)` 所有条件都成立才为真，`OR(…)` 只要一个成立就为真。把它放在 IF 的条件位置：`IF(AND(…, …), 成立时, 不成立时)`。百分比在格子里存的是小数，95% 就是 `0.95`。',
                en: "`AND(cond1, cond2, …)` is true only when every condition holds; `OR(…)` when any one does. Put it where IF's condition goes: `IF(AND(…, …), if true, if false)`. A percentage is stored as a fraction, so 95% is `0.95`.",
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
            ask: {
                'zh-CN':
                    '季度考核分出来了。90 分及以上评 A，80 分及以上 B，60 分及以上 C，其余 D。帮我把每个人的评级填在 C 列。',
                en: "The quarterly review scores are in. 90 and up is an A, 80 and up a B, 60 and up a C, anything else a D. Fill in everyone's grade in column C.",
            },
            point: {
                'zh-CN':
                    '多档判断用 `IFS(条件1, 结果1, 条件2, 结果2, …)`，这里一层套一层的 IF 不算数。IFS 遇到第一个成立的条件就停，所以要从最高档往下写；最后的「其余」写成 `TRUE, 结果`，TRUE 总是成立。',
                en: 'For several bands use `IFS(cond1, result1, cond2, result2, …)`; nested IFs don\'t count here. IFS stops at the first condition that holds, so write the bands from the highest down, and make the final "anything else" `TRUE, result`, since TRUE always holds.',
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
            ask: {
                'zh-CN':
                    '系统导出来的部门只有编码：A 是门店，B 是烘焙，C 是外卖。排班表要给人看，帮我在 C 列写出部门名。',
                en: 'The system exports departments as codes only: A is the Store, B the Bakery, C Delivery. The rota is for people to read, so write the department names in column C.',
            },
            point: {
                'zh-CN':
                    '一个值对应一个结果时，用 `SWITCH(值, 情况1, 结果1, 情况2, 结果2, …)` 逐个对照，比一串 IF 直接。编码本身也是文字，要加引号，如 `"A"`。',
                en: 'When each value maps to one result, `SWITCH(value, case1, result1, case2, result2, …)` matches it case by case, more directly than a chain of IFs. The codes are text too, so quote them, like `"A"`.',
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
            ask: {
                'zh-CN':
                    '帮我算出每个摊位一杯平均卖多少钱，放在 D 列。有两个摊位这周没开张，一杯没卖，那两格别显示错误，写个「—」就行。',
                en: 'Work out what each stall averaged per cup, in column D. Two stalls never opened this week and sold no cups; don\'t show an error there, put "—" instead.',
            },
            point: {
                'zh-CN':
                    '除以 0 会得到 `#DIV/0!`。`IFERROR(公式, 出错时)` 在公式出错时换成你给的值，不出错就照常给结果。先写好原来的公式，再把它整个包进 IFERROR 的第一个参数。',
                en: "Dividing by 0 gives `#DIV/0!`. `IFERROR(formula, if error)` swaps an error for the value you give and otherwise returns the result as usual. Write the plain formula first, then wrap all of it as IFERROR's first argument.",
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
            solution: fill('D2:D6', (r) => `=IFERROR(B${r}/C${r},"—")`),
            recap: {
                'zh-CN':
                    '能预见的错误就提前接住，表格看起来干净，后面的汇总也不会被一个错误值拖垮。',
                en: 'Catch the errors you can foresee: the sheet reads cleanly, and one error value no longer breaks every total built on it.',
            },
        },
    ],
}
