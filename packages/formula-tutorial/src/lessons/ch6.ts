// Chapter 6 — text: joining, cutting, finding and cleaning.

import {fill} from '../a1'
import type {Chapter, Expect, I18n} from '../types'
import {AMOUNTS, PRODUCTS, STAFF, T, headerRow, rows} from './data'

const text = (t: I18n | string | string[]): Expect => ({text: t})
const NAME = {'zh-CN': '姓名', en: 'Name'}
const N = STAFF.length
const LAST = N + 1

const zhNames = STAFF.map((s) => s.name['zh-CN'])
const enNames = STAFF.map((s) => s.name.en)
/** A joined list in either language, with either kind of separator. */
const JOINED = ['、', ', ', '，', ','].flatMap((sep) => [
    zhNames.join(sep),
    enNames.join(sep),
])

const ORDER_NOS = [
    '2026-0315-017',
    '2026-0402-003',
    '2025-1230-112',
    '2026-0118-045',
    '2025-0907-009',
]

const PLACES: [I18n, I18n, I18n][] = (
    [
        ['浙江', '杭州', 'Zhejiang', 'Hangzhou'],
        ['广东', '深圳', 'Guangdong', 'Shenzhen'],
        ['黑龙江', '哈尔滨', 'Heilongjiang', 'Harbin'],
        ['四川', '成都', 'Sichuan', 'Chengdu'],
        ['内蒙古', '呼和浩特', 'Inner Mongolia', 'Hohhot'],
        ['江苏', '苏州', 'Jiangsu', 'Suzhou'],
    ] as const
).map(([zp, zc, ep, ec]) => [
    {'zh-CN': `${zp}-${zc}`, en: `${ep}-${ec}`},
    {'zh-CN': zp, en: ep},
    {'zh-CN': zc, en: ec},
])

/** Names as they came off a sign-up form, and what they should read. */
const MESSY: [string, string][] = [
    ['  lin   xiao ', 'Lin Xiao'],
    ['CHEN yu', 'Chen Yu'],
    ['wang lei  ', 'Wang Lei'],
    [' zhao  MIN', 'Zhao Min'],
    ['zhou jie', 'Zhou Jie'],
]
const PHONES = [
    '138-1234-5678',
    '139-8765-4321',
    '186-0001-2345',
    '150-5555-0101',
    '177-2468-1357',
]

/** Amounts, some typed in as text (a leading ' keeps them text). */
const AS_TEXT = new Set([1, 4, 6])

const NOTES: [I18n, string][] = [
    [
        {'zh-CN': '请联系 13812345678，林先生', en: 'Call 13812345678, Mr Lin'},
        '13812345678',
    ],
    [
        {
            'zh-CN': '陈小姐 15900001111 下午送',
            en: 'Ms Chen 15900001111, afternoon',
        },
        '15900001111',
    ],
    [{'zh-CN': '18611112222', en: '18611112222'}, '18611112222'],
    [
        {
            'zh-CN': '备用电话：17788889999（王）',
            en: 'Backup: 17788889999 (Wang)',
        },
        '17788889999',
    ],
]

export const ch6: Chapter = {
    id: 'ch6',
    title: {'zh-CN': '文本', en: 'Text'},
    lessons: [
        {
            id: 'join-text',
            title: {'zh-CN': '拼接', en: 'Joining text'},
            body: {
                'zh-CN':
                    '& 把两段文字接起来。在 C 列拼出「姓名-工号」，比如 林晓-E012。TEXTJOIN(分隔符, 是否跳过空格, 区域) 能一次把整列接起来：在 D2 用「、」把所有人的名字连成一串。',
                en: '& joins two pieces of text. In column C build "Name-ID", such as Lin Xiao-E012. TEXTJOIN(separator, skip blanks, range) joins a whole column at once: in D2, list everyone\'s name separated by ", ".',
            },
            setup: [
                ...headerRow(1, [
                    NAME,
                    {'zh-CN': '工号', en: 'ID'},
                    {'zh-CN': '姓名-工号', en: 'Name-ID'},
                    {'zh-CN': '全员', en: 'Everyone'},
                ]),
                ...rows(
                    2,
                    STAFF.map((s) => [s.name, s.id])
                ),
            ],
            colWidths: {A: 12, C: 16, D: 40},
            targets: [
                {
                    cells: `C2:C${LAST}`,
                    label: {'zh-CN': '姓名-工号', en: 'Name-ID'},
                    expect: STAFF.map((s) =>
                        text({
                            'zh-CN': `${s.name['zh-CN']}-${s.id}`,
                            en: `${s.name.en}-${s.id}`,
                        })
                    ),
                    formula: true,
                },
                {
                    cells: 'D2',
                    label: {'zh-CN': '全员', en: 'Everyone'},
                    expect: text(JOINED),
                    uses: ['TEXTJOIN'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '中间的连字符也是文字，要加引号：A2&"-"&B2。',
                        en: 'The hyphen is text too, so quote it: A2&"-"&B2.',
                    },
                },
                {
                    text: {
                        'zh-CN': `=TEXTJOIN("、",TRUE,A2:A${LAST})`,
                        en: `=TEXTJOIN(", ",TRUE,A2:A${LAST})`,
                    },
                },
            ],
            solution: {
                ...fill(`C2:C${LAST}`, (r) => `=A${r}&"-"&B${r}`),
                D2: `=TEXTJOIN("、",TRUE,A2:A${LAST})`,
            },
            recap: {
                'zh-CN': '& 接两段，TEXTJOIN 接一整片。',
                en: '& joins two pieces; TEXTJOIN joins a whole range.',
            },
        },
        {
            id: 'left-mid',
            title: {'zh-CN': '从编号里取一段', en: 'Taking part of a code'},
            body: {
                'zh-CN':
                    '订单号的格式是「年份-月日-流水号」。LEFT(文本, 个数) 从左边取几个字；MID(文本, 起点, 个数) 从中间某一位开始取。在 B 列取出年份，C 列取出月日（4 位）。',
                en: 'Order numbers read year-monthday-sequence. LEFT(text, n) takes n characters from the left; MID(text, start, n) takes n starting at a position. Put the year in column B and the four-digit month-day in column C.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '订单号', en: 'Order no.'},
                    {'zh-CN': '年份', en: 'Year'},
                    {'zh-CN': '月日', en: 'Month-day'},
                ]),
                ...rows(
                    2,
                    ORDER_NOS.map((n) => [n])
                ),
            ],
            colWidths: {A: 16, C: 11},
            targets: [
                {
                    cells: 'B2:B6',
                    label: {'zh-CN': '年份', en: 'Year'},
                    expect: ORDER_NOS.map((n) => text(n.slice(0, 4))),
                    uses: ['LEFT'],
                },
                {
                    cells: 'C2:C6',
                    label: {'zh-CN': '月日', en: 'Month-day'},
                    expect: ORDER_NOS.map((n) => text(n.slice(5, 9))),
                    uses: ['MID'],
                    traps: [
                        {
                            value: ORDER_NOS.map((n) => text(n.slice(4, 8))),
                            say: {
                                'zh-CN':
                                    '起点差了一位：年份后面的「-」占了第 5 位，月日从第 6 位开始。',
                                en: 'Off by one: the "-" after the year is character 5, so the month-day starts at 6.',
                            },
                            via: fill('C2:C6', (r) => `=MID(A${r},5,4)`),
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '数一数：2026 是第 1–4 位，「-」是第 5 位。',
                        en: 'Count it out: 2026 is characters 1–4 and "-" is 5.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=LEFT(A2,4)、=MID(A2,6,4)',
                        en: '=LEFT(A2,4), =MID(A2,6,4)',
                    },
                },
            ],
            solution: {
                ...fill('B2:B6', (r) => `=LEFT(A${r},4)`),
                ...fill('C2:C6', (r) => `=MID(A${r},6,4)`),
            },
            recap: {
                'zh-CN': '格式固定的编码，用位置就能拆开。',
                en: 'A code with a fixed layout comes apart by position.',
            },
        },
        {
            id: 'find-split',
            title: {'zh-CN': '按分隔符拆开', en: 'Splitting at a separator'},
            body: {
                'zh-CN':
                    '地址写成「省-市」，但省名有长有短，不能固定取 2 个字。FIND(要找的, 文本) 返回它在第几位。用 FIND 找到「-」，把省（B 列）和市（C 列）拆开。',
                en: 'Places are written "Province-City", but provinces differ in length, so a fixed count cannot work. FIND(what, text) returns the position where it appears. Use FIND to locate the "-" and split the province (column B) from the city (column C).',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '地区', en: 'Place'},
                    {'zh-CN': '省', en: 'Province'},
                    {'zh-CN': '市', en: 'City'},
                ]),
                ...rows(
                    2,
                    PLACES.map(([full]) => [full])
                ),
            ],
            colWidths: {A: 24, B: 14, C: 12},
            targets: [
                {
                    cells: 'B2:B7',
                    label: {'zh-CN': '省', en: 'Province'},
                    expect: PLACES.map(([, p]) => text(p)),
                    uses: ['FIND'],
                    traps: [
                        {
                            value: PLACES.map(([full]) =>
                                text({
                                    'zh-CN': full['zh-CN'].slice(0, 2),
                                    en: full.en.slice(0, 2),
                                })
                            ),
                            say: {
                                'zh-CN':
                                    '固定取 2 个字，遇到「黑龙江」「内蒙古」就切错了。用 FIND 找到「-」的位置。',
                                en: 'A fixed count cuts the longer names short. Use FIND to locate the "-".',
                            },
                            via: fill('B2:B7', (r) => `=LEFT(A${r},2)`),
                        },
                    ],
                },
                {
                    cells: 'C2:C7',
                    label: {'zh-CN': '市', en: 'City'},
                    expect: PLACES.map(([, , c]) => text(c)),
                    uses: ['FIND'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '省是「-」之前的部分：LEFT(A2, FIND("-",A2)-1)。',
                        en: 'The province is everything before the "-": LEFT(A2, FIND("-",A2)-1).',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '市从「-」后一位开始，取得够多就行：MID(A2, FIND("-",A2)+1, 99)。',
                        en: 'The city starts one past the "-"; ask for plenty: MID(A2, FIND("-",A2)+1, 99).',
                    },
                },
            ],
            solution: {
                ...fill('B2:B7', (r) => `=LEFT(A${r},FIND("-",A${r})-1)`),
                ...fill('C2:C7', (r) => `=MID(A${r},FIND("-",A${r})+1,99)`),
            },
            recap: {
                'zh-CN': '长度不固定时，先用 FIND 找到分界的位置，再去切。',
                en: 'When lengths vary, FIND the boundary first, then cut.',
            },
        },
        {
            id: 'clean-text',
            title: {'zh-CN': '清洗数据', en: 'Cleaning up'},
            body: {
                'zh-CN':
                    '报名表交上来的数据很乱。TRIM 去掉多余的空格，PROPER 把每个词首字母大写，SUBSTITUTE(文本, 旧, 新) 把一段文字换成另一段。B 列整理姓名，D 列去掉手机号里的「-」。',
                en: 'The sign-up sheet came back messy. TRIM removes extra spaces, PROPER capitalises each word, and SUBSTITUTE(text, old, new) swaps one piece of text for another. Tidy the names in column B and strip the "-" from the phone numbers in column D.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '原始姓名', en: 'Name as typed'},
                    {'zh-CN': '姓名', en: 'Name'},
                    {'zh-CN': '原始电话', en: 'Phone as typed'},
                    {'zh-CN': '电话', en: 'Phone'},
                ]),
                ...rows(
                    2,
                    MESSY.map(([raw], i) => [raw, undefined, PHONES[i]])
                ),
            ],
            colWidths: {A: 16, B: 12, C: 16, D: 14},
            targets: [
                {
                    cells: 'B2:B6',
                    label: {'zh-CN': '姓名', en: 'Name'},
                    expect: MESSY.map(([, clean]) => ({
                        text: clean,
                        caseSensitive: true,
                    })),
                    uses: ['TRIM', 'PROPER'],
                },
                {
                    cells: 'D2:D6',
                    label: {'zh-CN': '电话', en: 'Phone'},
                    expect: PHONES.map((p) => text(p.replace(/-/g, ''))),
                    uses: ['SUBSTITUTE'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '函数可以套着用：PROPER(TRIM(A2))。',
                        en: 'Functions nest: PROPER(TRIM(A2)).',
                    },
                },
                {
                    text: {
                        'zh-CN':
                            '=SUBSTITUTE(C2,"-","")：新的是空文本，就等于删掉。只清洗一次的话，直接用查找替换改原数据也行。',
                        en: '=SUBSTITUTE(C2,"-",""): replacing with empty text deletes it. For a one-off clean-up, Find & Replace on the data itself works too.',
                    },
                    keys: ['replace'],
                },
            ],
            solution: {
                ...fill('B2:B6', (r) => `=PROPER(TRIM(A${r}))`),
                ...fill('D2:D6', (r) => `=SUBSTITUTE(C${r},"-","")`),
            },
            recap: {
                'zh-CN': '用公式清洗，原始数据还在，规则也看得见。',
                en: 'Cleaning with formulas keeps the original data and leaves the rule in plain view.',
            },
        },
        {
            id: 'text-numbers',
            title: {'zh-CN': '看着是数字', en: 'Numbers that are text'},
            body: {
                'zh-CN':
                    'B 列有几个金额是以文本存的（靠左对齐的那几个）。SUM 会悄悄跳过文本，合计就少了。VALUE 把文本转成数字：先在 C 列转换，再在 E2 求合计。',
                en: 'A few amounts in column B are stored as text (the left-aligned ones). SUM quietly skips text, so the total comes out short. VALUE turns text into a number: convert in column C, then total in E2.',
            },
            setup: [
                ...headerRow(1, [
                    T.item,
                    T.amount,
                    {'zh-CN': '数值', en: 'As number'},
                ]),
                ...rows(
                    2,
                    PRODUCTS.map((p, i) => [
                        p.name,
                        AS_TEXT.has(i) ? `'${AMOUNTS[i]}` : AMOUNTS[i],
                    ])
                ),
                {cell: 'E1', value: T.total, header: true},
            ],
            colWidths: {A: 13, C: 11},
            targets: [
                {
                    cells: 'C2:C9',
                    label: {'zh-CN': '数值', en: 'As number'},
                    expect: AMOUNTS.map((a) => ({number: a})),
                    uses: ['VALUE'],
                },
                {
                    cells: 'E2',
                    label: T.total,
                    expect: {number: AMOUNTS.reduce((a, b) => a + b, 0)},
                    uses: ['SUM'],
                    traps: [
                        {
                            value: {
                                number: AMOUNTS.reduce(
                                    (s, a, i) => (AS_TEXT.has(i) ? s : s + a),
                                    0
                                ),
                            },
                            say: {
                                'zh-CN':
                                    '这是 B 列的合计，文本的那几个被跳过了。改成加 C 列。',
                                en: 'That totals column B, which skips the ones stored as text. Total column C instead.',
                            },
                            via: {E2: '=SUM(B2:B9)'},
                        },
                    ],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN':
                            '=VALUE(B2) 向下填充；对本来就是数字的格子也没问题。',
                        en: '=VALUE(B2), filled down; it is harmless on cells that are already numbers.',
                    },
                    keys: ['fillDown'],
                },
                {text: {'zh-CN': '=SUM(C2:C9)', en: '=SUM(C2:C9)'}},
            ],
            solution: {
                ...fill('C2:C9', (r) => `=VALUE(B${r})`),
                E2: '=SUM(C2:C9)',
            },
            recap: {
                'zh-CN': '合计对不上时，先看看有没有靠左对齐的「数字」。',
                en: 'When a total looks off, look for "numbers" that sit on the left.',
            },
        },
        {
            id: 'regex',
            title: {
                'zh-CN': '提取手机号（加分）',
                en: 'Pulling out phone numbers (bonus)',
            },
            body: {
                'zh-CN':
                    '备注里夹着手机号，位置不固定。REGEXEXTRACT(文本, 规则) 按规则取出匹配的部分。规则 "[0-9]{11}" 的意思是「连续 11 个数字」。在 B 列取出号码。',
                en: 'Phone numbers sit somewhere inside the notes. REGEXEXTRACT(text, pattern) pulls out the part that matches a pattern; "[0-9]{11}" means "eleven digits in a row". Put the numbers in column B.',
            },
            setup: [
                ...headerRow(1, [
                    {'zh-CN': '备注', en: 'Note'},
                    {'zh-CN': '手机号', en: 'Phone'},
                ]),
                ...rows(
                    2,
                    NOTES.map(([n]) => [n])
                ),
            ],
            colWidths: {A: 32, B: 14},
            targets: [
                {
                    cells: 'B2:B5',
                    label: {'zh-CN': '手机号', en: 'Phone'},
                    expect: NOTES.map(([, p]) => text(p)),
                    uses: ['REGEXEXTRACT'],
                },
            ],
            hints: [
                {
                    text: {
                        'zh-CN': '[0-9] 是任意一个数字，{11} 是重复 11 次。',
                        en: '[0-9] is any one digit; {11} repeats it eleven times.',
                    },
                },
                {
                    text: {
                        'zh-CN': '=REGEXEXTRACT(A2,"[0-9]{11}")',
                        en: '=REGEXEXTRACT(A2,"[0-9]{11}")',
                    },
                },
            ],
            solution: fill('B2:B5', (r) => `=REGEXEXTRACT(A${r},"[0-9]{11}")`),
            recap: {
                'zh-CN': '位置不固定、但样子固定的内容，交给正则。',
                en: 'Content with a fixed shape but no fixed place is a job for a pattern.',
            },
        },
    ],
}
