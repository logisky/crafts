// Chapter 12 — numbers and money: whole and remainder, rounding to a step,
// growth rates, loans, investment returns, and why 0.1 + 0.2 ≠ 0.3.

import {fill} from '../a1'
import type {Chapter} from '../types'
import {PRODUCTS, T, headerRow, rows} from './data'

const MINUTES = [125, 480, 59, 600, 333]

const NEEDED = [14, 30, 7, 25, 12]
const BOX = 6
const MARKUP = 1.07
const mround = (x: number, step: number) => Math.round(x / step) * step

const REVENUE = [42000, 45500, 44100, 48600, 52300, 55900]
const MONTHS = [
    {'zh-CN': '1月', en: 'Jan'},
    {'zh-CN': '2月', en: 'Feb'},
    {'zh-CN': '3月', en: 'Mar'},
    {'zh-CN': '4月', en: 'Apr'},
    {'zh-CN': '5月', en: 'May'},
    {'zh-CN': '6月', en: 'Jun'},
]

const PRINCIPAL = 60000
const RATE = 0.048
const YEARS = 3
/** The level payment that repays `p` over `n` periods at rate `r` each. */
const pmt = (r: number, n: number, p: number) => (p * r) / (1 - (1 + r) ** -n)
const monthly = pmt(RATE / 12, YEARS * 12, PRINCIPAL)

const FLOWS = [-50000, 9000, 12000, 14000, 15000, 16000]
const DISCOUNT = 0.08
const npv = (r: number, flows: number[]) =>
    flows.reduce((s, f, i) => s + f / (1 + r) ** (i + 1), 0)
function irr(flows: number[]): number {
    // The value of every flow at year 0, falling as the rate rises.
    const at = (r: number) => flows.reduce((s, f, i) => s + f / (1 + r) ** i, 0)
    let lo = -0.99
    let hi = 1
    for (let i = 0; i < 200; i++) {
        const mid = (lo + hi) / 2
        if (at(mid) > 0) lo = mid
        else hi = mid
    }
    return (lo + hi) / 2
}

const PARTS = [0.1, 0.2]
const INVOICE = 0.3

export const ch12: Chapter = {
    id: 'ch12',
    title: {'zh-CN': '数字与财务', en: 'Numbers and money'},
    lessons: [
        {
            id: 'int-mod',
            title: {'zh-CN': '几小时几分', en: 'Hours and minutes'},
            body: {
                'zh-CN':
                    '把工作的分钟数拆成小时和分钟。INT 向下取整，得到整小时；MOD(被除数, 除数) 是除完剩下的余数，就是零头的分钟。填满 B、C 两列。',
                en: 'Split minutes worked into hours and minutes. INT rounds down to a whole number, giving the full hours; MOD(number, divisor) is what is left over after dividing, the spare minutes. Fill columns B and C.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '分钟', en: 'Minutes'},
                    {'zh-CN': '小时', en: 'Hours'},
                    {'zh-CN': '分', en: 'Mins'},
                ]),
                ...rows(
                    2,
                    MINUTES.map((m) => [m])
                ),
            ],
            targets: [
                {
                    cells: 'B2:B6',
                    label: {'zh-CN': '小时', en: 'Hours'},
                    expect: MINUTES.map((m) => ({number: Math.floor(m / 60)})),
                    uses: ['INT'],
                    traps: [
                        {
                            value: MINUTES.map((m) => ({
                                number: Math.round(m / 60),
                            })),
                            say: {
                                'zh-CN':
                                    'ROUND 会四舍五入：59 分钟变成了 1 小时。整小时要向下取，用 INT。',
                                en: 'ROUND rounds to nearest, so 59 minutes became an hour. Full hours round down: use INT.',
                            },
                            via: fill('B2:B6', (r) => `=ROUND(A${r}/60,0)`),
                        },
                    ],
                },
                {
                    cells: 'C2:C6',
                    label: {'zh-CN': '分', en: 'Mins'},
                    expect: MINUTES.map((m) => ({number: m % 60})),
                    uses: ['MOD'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '另一种算分钟的办法：A2 − B2*60。',
                        en: 'Another way to get the minutes: A2 − B2*60.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=INT(A2/60)、=MOD(A2,60)',
                        en: '=INT(A2/60), =MOD(A2,60)',
                    },
                },
            ],
            solution: {
                ...fill('B2:B6', (r) => `=INT(A${r}/60)`),
                ...fill('C2:C6', (r) => `=MOD(A${r},60)`),
            },
            recap: {
                'zh-CN': 'INT 和 MOD 是一对：整的部分和零头。',
                en: 'INT and MOD are a pair: the whole part and the rest.',
            },
        },
        {
            id: 'round-to-step',
            title: {'zh-CN': '按箱、按档取整', en: 'Rounding to a step'},
            body: {
                'zh-CN': `杯子 ${BOX} 个一箱，只能整箱订：需要 14 个就得订 3 箱。C 列算出要订几箱。另外，单价上调 7% 后要按 0.5 元一档取整：MROUND(数, 0.5) 取最近的一档，填在 F 列。`,
                en: `Cups come ${BOX} to a box and only full boxes can be ordered: 14 cups means 3 boxes. Work out the boxes in column C. Separately, prices go up 7% and are then rounded to the nearest 0.5: MROUND(number, 0.5) does that; fill column F.`,
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    {'zh-CN': '需要几个', en: 'Needed'},
                    {'zh-CN': '订几箱', en: 'Boxes'},
                ]),
                {
                    cell: 'E1',
                    value: {'zh-CN': '原价', en: 'Old price'},
                    header: true,
                },
                {
                    cell: 'F1',
                    value: {'zh-CN': '新价', en: 'New price'},
                    header: true,
                },
                ...rows(
                    2,
                    NEEDED.map((n, i) => [
                        PRODUCTS[i].name,
                        n,
                        undefined,
                        undefined,
                        PRODUCTS[i].price,
                    ])
                ),
            ],
            colWidths: {A: 13, B: 10, E: 10, F: 10},
            targets: [
                {
                    cells: 'C2:C6',
                    label: {'zh-CN': '订几箱', en: 'Boxes'},
                    expect: NEEDED.map((n) => ({number: Math.ceil(n / BOX)})),
                    formula: true,
                    traps: [
                        {
                            value: NEEDED.map((n) => ({
                                number: Math.round(n / BOX),
                            })),
                            say: {
                                'zh-CN':
                                    '四舍五入会少订：2.3 箱变成 2 箱就不够了。要向上取：ROUNDUP(B2/6,0) 或 CEILING(B2,6)/6。',
                                en: 'Rounding to nearest orders too few: 2.3 boxes becomes 2. Round up: ROUNDUP(B2/6,0) or CEILING(B2,6)/6.',
                            },
                            via: fill('C2:C6', (r) => `=ROUND(B${r}/${BOX},0)`),
                        },
                    ],
                },
                {
                    cells: 'F2:F6',
                    label: {'zh-CN': '新价', en: 'New price'},
                    expect: NEEDED.map((_, i) => ({
                        number: mround(PRODUCTS[i].price * MARKUP, 0.5),
                    })),
                    uses: ['MROUND'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            'CEILING(数, 步长) 向上取到步长的倍数，FLOOR 向下，MROUND 取最近。',
                        en: 'CEILING(number, step) rounds up to a multiple of the step, FLOOR down, MROUND to the nearest.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=ROUNDUP(B2/${BOX},0)、=MROUND(E2*${MARKUP},0.5)`,
                        en: `=ROUNDUP(B2/${BOX},0), =MROUND(E2*${MARKUP},0.5)`,
                    },
                },
            ],
            solution: {
                ...fill('C2:C6', (r) => `=ROUNDUP(B${r}/${BOX},0)`),
                ...fill('F2:F6', (r) => `=MROUND(E${r}*${MARKUP},0.5)`),
            },
            recap: {
                'zh-CN':
                    '先想清楚该往哪个方向取整：订货往上，发工资的整小时往下，标价取最近。',
                en: 'Decide the direction first: orders round up, paid hours round down, prices to the nearest.',
            },
        },
        {
            id: 'growth-rates',
            title: {'zh-CN': '增长率', en: 'Growth rates'},
            body: {
                'zh-CN':
                    '环比增长 = 本月 ÷ 上月 − 1，基数是上个月。C3:C7 算出每月环比。E2 算出半年里平均每月增长多少：(6 月 ÷ 1 月)^(1/5) − 1，因为中间有 5 次增长。',
                en: 'Month-on-month growth is this month ÷ last month − 1; last month is the base. Work it out in C3:C7. In E2, find the average monthly growth over the half year: (Jun ÷ Jan)^(1/5) − 1, since there are 5 steps in between.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '月份', en: 'Month'},
                    {'zh-CN': '销售额', en: 'Sales'},
                    {'zh-CN': '环比', en: 'MoM'},
                ]),
                ...REVENUE.flatMap((v, i) => [
                    {cell: `A${i + 2}`, value: MONTHS[i]},
                    {cell: `B${i + 2}`, value: v},
                    {cell: `C${i + 2}`, numFmt: '0.0%'},
                ]),
                {cell: 'D2', value: {'zh-CN': '月均增长', en: 'Avg monthly'}},
                {cell: 'E2', numFmt: '0.00%'},
            ],
            colWidths: {B: 10, D: 12},
            targets: [
                {
                    cells: 'C3:C7',
                    label: {'zh-CN': '环比', en: 'MoM'},
                    expect: REVENUE.slice(1).map((v, i) => ({
                        number: v / REVENUE[i] - 1,
                    })),
                    formula: true,
                    traps: [
                        {
                            value: REVENUE.slice(1).map((v, i) => ({
                                number: (v - REVENUE[i]) / v,
                            })),
                            say: {
                                'zh-CN':
                                    '除错了基数：增长率要除以上个月，不是本月。',
                                en: 'Wrong base: divide by last month, not this month.',
                            },
                            via: fill(
                                'C3:C7',
                                (r) => `=(B${r}-B${r - 1})/B${r}`
                            ),
                        },
                    ],
                },
                {
                    cells: 'E2',
                    label: {'zh-CN': '月均增长', en: 'Avg monthly'},
                    expect: {
                        number: (REVENUE[5] / REVENUE[0]) ** (1 / 5) - 1,
                    },
                    formula: true,
                    traps: [
                        {
                            value: {
                                number:
                                    REVENUE.slice(1).reduce(
                                        (s, v, i) => s + (v / REVENUE[i] - 1),
                                        0
                                    ) / 5,
                            },
                            say: {
                                'zh-CN':
                                    '环比的简单平均会高估：增长是一层层乘上去的，要用开方。',
                                en: 'A plain average of the monthly rates overstates it: growth compounds, so take the root.',
                            },
                            // The monthly rates spelled out: the self-test writes only E2.
                            via: {
                                E2: '=AVERAGE(B3/B2-1,B4/B3-1,B5/B4-1,B6/B5-1,B7/B6-1)',
                            },
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '^ 是乘方：x^(1/5) 就是开 5 次方。',
                        en: '^ raises to a power: x^(1/5) is the fifth root.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=B3/B2-1、=(B7/B2)^(1/5)-1',
                        en: '=B3/B2-1, =(B7/B2)^(1/5)-1',
                    },
                },
            ],
            solution: {
                ...fill('C3:C7', (r) => `=B${r}/B${r - 1}-1`),
                E2: '=(B7/B2)^(1/5)-1',
            },
            recap: {
                'zh-CN':
                    '增长会复利：多期的平均增长用几何平均，而不是算术平均。',
                en: 'Growth compounds: average it over periods with a geometric mean, not an arithmetic one.',
            },
        },
        {
            id: 'loan-payment',
            title: {'zh-CN': '贷款月供', en: 'Loan payments'},
            body: {
                'zh-CN':
                    '店里贷款买一台咖啡机。PMT(每期利率, 期数, 本金) 算出每期还多少（本金写成负数，结果就是正的）。贷款按月还：年利率要除以 12，年数要乘以 12。算出月供（B5）和总利息（B6）。',
                en: 'The shop borrows for an espresso machine. PMT(rate per period, periods, principal) gives each payment (enter the principal as negative to get a positive result). Payments are monthly: divide the annual rate by 12 and multiply the years by 12. Work out the monthly payment (B5) and total interest (B6).',
            },
            setup: [
                {cell: 'A1', value: {'zh-CN': '本金', en: 'Principal'}},
                {cell: 'B1', value: PRINCIPAL},
                {cell: 'A2', value: {'zh-CN': '年利率', en: 'Annual rate'}},
                {cell: 'B2', value: RATE, numFmt: '0.0%'},
                {cell: 'A3', value: {'zh-CN': '年数', en: 'Years'}},
                {cell: 'B3', value: YEARS},
                {
                    cell: 'A5',
                    value: {'zh-CN': '月供', en: 'Monthly payment'},
                    header: true,
                },
                {cell: 'B5', numFmt: '#,##0.00'},
                {
                    cell: 'A6',
                    value: {'zh-CN': '总利息', en: 'Total interest'},
                    header: true,
                },
                {cell: 'B6', numFmt: '#,##0.00'},
            ],
            colWidths: {A: 16, B: 12},
            targets: [
                {
                    cells: 'B5',
                    label: {'zh-CN': '月供', en: 'Monthly payment'},
                    expect: {number: monthly},
                    uses: ['PMT'],
                    traps: [
                        {
                            value: {number: pmt(RATE, YEARS, PRINCIPAL)},
                            say: {
                                'zh-CN':
                                    '这是按年还的金额。按月还：利率 B2/12，期数 B3*12。',
                                en: 'That is a yearly payment. For monthly: rate B2/12, periods B3*12.',
                            },
                            via: {B5: '=PMT(B2,B3,-B1)'},
                        },
                    ],
                },
                {
                    cells: 'B6',
                    label: {'zh-CN': '总利息', en: 'Total interest'},
                    expect: {number: monthly * YEARS * 12 - PRINCIPAL},
                    formula: true,
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '总利息 = 每月还的 × 期数 − 本金。',
                        en: 'Total interest = payment × number of payments − principal.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=PMT(B2/12,B3*12,-B1)、=B5*B3*12-B1',
                        en: '=PMT(B2/12,B3*12,-B1), =B5*B3*12-B1',
                    },
                },
            ],
            solution: {B5: '=PMT(B2/12,B3*12,-B1)', B6: '=B5*B3*12-B1'},
            recap: {
                'zh-CN': '利率和期数的单位要一致：按月还就都按月算。',
                en: 'Keep the rate and the periods in the same unit: monthly payments, monthly everything.',
            },
        },
        {
            id: 'npv-irr',
            title: {'zh-CN': '开分店值不值', en: 'Is a new branch worth it?'},
            body: {
                'zh-CN':
                    '开分店先投入 5 万，之后 5 年每年有回报。将来的钱不如现在的钱值钱：NPV(折现率, 第1年…第5年) 把将来的回报折成今天的钱，再加上第 0 年的投入，就是净现值（E2）。IRR(全部现金流) 是让净现值正好为 0 的收益率（E3）。',
                en: 'A branch costs 50,000 up front and pays back each year for five years. Money later is worth less than money now: NPV(rate, year1…year5) discounts the future returns to today; add the year-0 outlay to get the net present value (E2). IRR(all the cash flows) is the return at which that value is exactly 0 (E3).',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '年', en: 'Year'},
                    {'zh-CN': '现金流', en: 'Cash flow'},
                ]),
                ...rows(
                    2,
                    FLOWS.map((f, i) => [i, f])
                ),
                {cell: 'D1', value: {'zh-CN': '折现率', en: 'Discount rate'}},
                {cell: 'E1', value: DISCOUNT, numFmt: '0%'},
                {cell: 'D2', value: {'zh-CN': '净现值', en: 'NPV'}},
                {cell: 'E2', numFmt: '#,##0.00'},
                {cell: 'D3', value: {'zh-CN': '内部收益率', en: 'IRR'}},
                {cell: 'E3', numFmt: '0.00%'},
            ],
            colWidths: {B: 11, D: 14, E: 12},
            targets: [
                {
                    cells: 'E2',
                    label: {'zh-CN': '净现值', en: 'NPV'},
                    expect: {number: FLOWS[0] + npv(DISCOUNT, FLOWS.slice(1))},
                    uses: ['NPV'],
                    traps: [
                        {
                            value: {number: npv(DISCOUNT, FLOWS)},
                            say: {
                                'zh-CN':
                                    'NPV 把第一个值当成第 1 年的钱来折现。第 0 年的投入不该折现：放在 NPV 外面加上。',
                                en: 'NPV treats its first value as year 1 and discounts it. The year-0 outlay should not be discounted: add it outside NPV.',
                            },
                            via: {E2: '=NPV(E1,B2:B7)'},
                        },
                    ],
                },
                {
                    cells: 'E3',
                    label: {'zh-CN': '内部收益率', en: 'IRR'},
                    expect: {number: irr(FLOWS), tolerance: 1e-6},
                    uses: ['IRR'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            'NPV 只放第 1–5 年（B3:B7），第 0 年（B2）在外面加。IRR 要包含全部，从 B2 开始。',
                        en: 'NPV takes only years 1–5 (B3:B7); add year 0 (B2) outside. IRR takes them all, from B2.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=NPV(E1,B3:B7)+B2、=IRR(B2:B7)',
                        en: '=NPV(E1,B3:B7)+B2, =IRR(B2:B7)',
                    },
                },
            ],
            solution: {E2: '=NPV(E1,B3:B7)+B2', E3: '=IRR(B2:B7)'},
            recap: {
                'zh-CN':
                    '净现值大于 0、内部收益率高于折现率：这两句说的是同一件事——值得做。',
                en: 'NPV above 0 and IRR above the discount rate say the same thing: it pays.',
            },
        },
        {
            id: 'float-compare',
            title: {'zh-CN': '0.1 + 0.2 ≠ 0.3？', en: '0.1 + 0.2 ≠ 0.3?'},
            body: {
                'zh-CN':
                    '计算机用二进制存小数，0.1 + 0.2 实际是 0.30000000000000004。所以「小计 = 发票金额」会得到 FALSE，即使两边看起来一样。比较金额前先 ROUND 到分。在 E3 判断两者是否一致。',
                en: 'Computers store decimals in binary, so 0.1 + 0.2 is really 0.30000000000000004, and "subtotal = invoice" comes out FALSE even when both look the same. Round money to cents before comparing. In E3, check whether the two agree.',
            },
            setup: [
                ...headerRow(1, [{'zh-CN': '明细', en: 'Line'}]),
                ...rows(
                    2,
                    PARTS.map((p) => [p])
                ),
                {cell: 'D1', value: {'zh-CN': '小计', en: 'Subtotal'}},
                {cell: 'E1', value: '=A2+A3'},
                {cell: 'D2', value: {'zh-CN': '发票金额', en: 'Invoice'}},
                {cell: 'E2', value: INVOICE},
                {
                    cell: 'D3',
                    value: {'zh-CN': '一致吗', en: 'Do they agree?'},
                    header: true,
                },
            ],
            colWidths: {D: 14},
            targets: [
                {
                    cells: 'E3',
                    label: {'zh-CN': '一致吗', en: 'Do they agree?'},
                    expect: {bool: true},
                    uses: ['ROUND'],
                    traps: [
                        {
                            value: {bool: false},
                            say: {
                                'zh-CN':
                                    '直接比较会被那一点点误差卡住。两边都 ROUND 到 2 位再比。',
                                en: 'A direct comparison trips over the tiny error. ROUND both sides to 2 places, then compare.',
                            },
                            via: {E3: '=E1=E2'},
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '比较的结果本身就是 TRUE / FALSE，不需要 IF。',
                        en: 'A comparison already gives TRUE or FALSE; no IF needed.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=ROUND(E1,2)=ROUND(E2,2)',
                        en: '=ROUND(E1,2)=ROUND(E2,2)',
                    },
                },
            ],
            solution: {E3: '=ROUND(E1,2)=ROUND(E2,2)'},
            recap: {
                'zh-CN':
                    '对账、比较金额时，先取整再比较，或者比较差的绝对值是否小于 0.005。',
                en: 'When reconciling money, round before comparing, or check that the difference is under 0.005.',
            },
        },
    ],
}
