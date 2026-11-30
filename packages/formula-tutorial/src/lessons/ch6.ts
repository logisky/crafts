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
            ask: {
                'zh-CN':
                    '要给大家做新工牌。C 列帮我写成「姓名-工号」，比如 林晓-E012；另外在 D2 把所有人的名字连成一串，用「、」隔开，我要贴到排班群里。',
                en: 'We\'re making new name badges. In column C, write each person as "Name-ID", like Lin Xiao-E012. Also, in D2, put everyone\'s names in one line separated by ", "; I\'ll paste it into the rota chat.',
            },
            point: {
                'zh-CN':
                    '`&` 把两段文字接成一段；中间的连字符也是文字，要加引号，写成 `格子&"-"&格子`。整列一次接起来用 `TEXTJOIN(分隔符, 是否跳过空格, 区域)`，第二个参数写 `TRUE` 就会跳过空格子。',
                en: '`&` joins two pieces of text; the hyphen between them is text too, so quote it: `cell&"-"&cell`. To join a whole column at once, use `TEXTJOIN(separator, skip blanks, range)`; `TRUE` as the second argument skips empty cells.',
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
            ask: {
                'zh-CN':
                    '订单号是「年份-月日-流水号」这样编的。我想按年份和日子分开统计，帮我把年份取到 B 列，四位的月日取到 C 列。',
                en: 'Order numbers are made up as year-monthday-sequence. I want to sort them by year and by day, so put the year in column B and the four-digit month-day in column C.',
            },
            point: {
                'zh-CN':
                    '`LEFT(文本, 个数)` 从左边取几个字，`MID(文本, 起点, 个数)` 从第几位开始取。格式固定的编码，按位置就能拆开，关键是数准：分隔的「-」本身也占一位，起点别差一。',
                en: '`LEFT(text, n)` takes n characters from the left; `MID(text, start, n)` takes n starting at a position. A code with a fixed layout comes apart by position; the trick is counting right: each "-" takes up a position too, so watch for an off-by-one start.',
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
            ask: {
                'zh-CN':
                    '客户地址都写成「省-市」。我想按省、按市分别看送货量，帮我把省拆到 B 列，市拆到 C 列。',
                en: 'Customer places are written "Province-City". I want to look at deliveries by province and by city, so split the province into column B and the city into column C.',
            },
            point: {
                'zh-CN':
                    '省名有长有短，固定取几个字会把「黑龙江」「内蒙古」切错。先用 `FIND(要找的, 文本)` 找到「-」在第几位：它之前用 `LEFT` 取 `位置-1` 个字，它之后用 `MID` 从 `位置+1` 开始取，个数给大一点（如 `99`）就能取到底。',
                en: 'Provinces vary in length, so a fixed character count cuts the longer ones wrong. First `FIND(what, text)` the position of the "-": take `position-1` characters with `LEFT` for what comes before it, and `MID` from `position+1` for what comes after, asking for plenty (say `99`) to reach the end.',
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
            ask: {
                'zh-CN':
                    '报名表交回来乱七八糟：名字里多了空格，大小写也不统一，手机号还带着「-」。帮我在 B 列整理出干净的姓名（像 Lin Xiao 这样），D 列是去掉「-」的手机号。',
                en: 'The sign-up sheets came back a mess: extra spaces in the names, capitals all over the place, and dashes in the phone numbers. Put tidy names in column B (like Lin Xiao) and the phone numbers without dashes in column D.',
            },
            point: {
                'zh-CN':
                    '`TRIM` 去掉多余空格，`PROPER` 把每个词首字母大写，函数可以套着用：`PROPER(TRIM(文本))`。`SUBSTITUTE(文本, 旧, 新)` 把一段换成另一段，新的写空文本 `""` 就等于删掉。用公式清洗，原始数据还在；只清洗一次的话，也可以用查找替换直接改原数据。',
                en: '`TRIM` removes extra spaces and `PROPER` capitalises each word, and functions nest: `PROPER(TRIM(text))`. `SUBSTITUTE(text, old, new)` swaps one piece for another; replacing with empty text `""` deletes it. Formulas keep the original data; for a one-off clean-up, Find & Replace on the data itself works too.',
            },
            keys: ['replace'],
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
            ask: {
                'zh-CN':
                    '今天各商品的销售额加起来，比收银机少了一截。我发现 B 列有几个金额是靠左对齐的，好像是被当成文字录进去了。帮我在 C 列把它们都变成真正的数字，再在 E2 算出合计。',
                en: "Today's item takings add up to less than the till says. A few amounts in column B sit on the left, as if they were typed in as text. Turn them all into real numbers in column C, then total them in E2.",
            },
            point: {
                'zh-CN':
                    '`SUM` 会悄悄跳过文本，所以存成文字的「数字」不会报错，只会让合计变少。`VALUE(文本)` 把文本转成数字，用在本来就是数字的格子上也没问题，整列向下填充即可；合计要加转换后的那一列。',
                en: '`SUM` quietly skips text, so a "number" stored as text raises no error; it just makes the total short. `VALUE(text)` turns text into a number and is harmless on cells that already hold numbers, so fill it down the whole column, and total the converted column.',
            },
            keys: ['fillDown'],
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
            ask: {
                'zh-CN':
                    '外送单的备注里夹着客人的手机号，有的在前面，有的在中间。帮我把号码单独取出来放到 B 列，骑手打电话方便。',
                en: "The delivery notes have the customer's phone number buried in them, sometimes at the start, sometimes in the middle. Pull the numbers out into column B so the riders can call easily.",
            },
            point: {
                'zh-CN':
                    '位置不固定、但样子固定的内容，用 `REGEXEXTRACT(文本, 规则)` 按规则取出来。规则里 `[0-9]` 是任意一个数字，`{11}` 是重复 11 次，合起来 `"[0-9]{11}"` 就是「连续 11 个数字」。',
                en: 'Content with a fixed shape but no fixed place comes out with `REGEXEXTRACT(text, pattern)`. In a pattern, `[0-9]` is any one digit and `{11}` repeats it eleven times, so `"[0-9]{11}"` means "eleven digits in a row".',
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
            solution: fill('B2:B5', (r) => `=REGEXEXTRACT(A${r},"[0-9]{11}")`),
            recap: {
                'zh-CN': '位置不固定、但样子固定的内容，交给正则。',
                en: 'Content with a fixed shape but no fixed place is a job for a pattern.',
            },
        },
    ],
}
