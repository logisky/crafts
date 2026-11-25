// "Lin's Coffee": the one small shop every lesson works in. The numbers are
// fixed so expectations can be worked out here, and checked against the real
// engine by the self-test.

import type {I18n, SetupCell} from '../types'

export interface Product {
    id: string
    name: I18n
    price: number
}

export const PRODUCTS: readonly Product[] = [
    {id: 'P01', name: {'zh-CN': '美式', en: 'Americano'}, price: 18},
    {id: 'P02', name: {'zh-CN': '拿铁', en: 'Latte'}, price: 26},
    {id: 'P03', name: {'zh-CN': '卡布奇诺', en: 'Cappuccino'}, price: 24},
    {id: 'P04', name: {'zh-CN': '抹茶拿铁', en: 'Matcha latte'}, price: 28},
    {id: 'P05', name: {'zh-CN': '柠檬茶', en: 'Lemon tea'}, price: 16},
    {id: 'P06', name: {'zh-CN': '可颂', en: 'Croissant'}, price: 15},
    {id: 'P07', name: {'zh-CN': '司康', en: 'Scone'}, price: 12},
    {id: 'P08', name: {'zh-CN': '芝士蛋糕', en: 'Cheesecake'}, price: 32},
]

/** How many of each product sold today, in PRODUCTS order. */
export const SOLD = [12, 20, 9, 6, 14, 7, 11, 4]

/** Price × sold, per product: 216, 520, 216, 168, 224, 105, 132, 128. */
export const AMOUNTS = PRODUCTS.map((p, i) => p.price * SOLD[i])

export const T = {
    item: {'zh-CN': '商品', en: 'Item'},
    price: {'zh-CN': '单价', en: 'Price'},
    qty: {'zh-CN': '数量', en: 'Qty'},
    amount: {'zh-CN': '金额', en: 'Amount'},
    total: {'zh-CN': '合计', en: 'Total'},
} satisfies Record<string, I18n>

/** A header row: bold on grey, from column A. */
export function headerRow(row: number, titles: I18n[]): SetupCell[] {
    return titles.map((value, i) => ({
        cell: `${String.fromCharCode(65 + i)}${row}`,
        value,
        header: true,
    }))
}

/**
 * Rows of plain values from column A, starting at `row`: one array per row,
 * `undefined` leaving a cell empty.
 */
export function rows(
    row: number,
    data: (number | string | I18n | undefined)[][]
): SetupCell[] {
    const out: SetupCell[] = []
    data.forEach((cells, r) =>
        cells.forEach((value, c) => {
            if (value !== undefined)
                out.push({
                    cell: `${String.fromCharCode(65 + c)}${row + r}`,
                    value,
                })
        })
    )
    return out
}

/** The spreadsheet serial number of a date: days since 1899-12-30. */
export function serial(y: number, m: number, d: number): number {
    return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000
}

/** The date of a serial number, as [year, month, day]. */
export function fromSerial(n: number): [number, number, number] {
    const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000)
    return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]
}

export const DATE_FMT = 'yyyy-mm-dd'

export interface Staff {
    name: I18n
    id: string
    /** A shop: 'A' the store, 'B' the bakery, 'C' delivery. */
    dept: 'A' | 'B' | 'C'
    sales: number
    target: number
    /** Share of shifts turned up for, 0–1. */
    attendance: number
    score: number
    joined: number
}

const pinyin = (zh: string, en: string): I18n => ({'zh-CN': zh, en})

export const STAFF: readonly Staff[] = [
    {
        name: pinyin('林晓', 'Lin Xiao'),
        id: 'E012',
        dept: 'A',
        sales: 12800,
        target: 12000,
        attendance: 0.98,
        score: 95,
        joined: serial(2019, 4, 1),
    },
    {
        name: pinyin('陈雨', 'Chen Yu'),
        id: 'E027',
        dept: 'B',
        sales: 9600,
        target: 10000,
        attendance: 0.97,
        score: 82,
        joined: serial(2021, 9, 15),
    },
    {
        name: pinyin('王磊', 'Wang Lei'),
        id: 'E031',
        dept: 'C',
        sales: 15000,
        target: 15000,
        attendance: 0.92,
        score: 60,
        joined: serial(2022, 7, 1),
    },
    {
        name: pinyin('赵敏', 'Zhao Min'),
        id: 'E044',
        dept: 'A',
        sales: 7300,
        target: 9000,
        attendance: 0.99,
        score: 47,
        joined: serial(2023, 2, 20),
    },
    {
        name: pinyin('周杰', 'Zhou Jie'),
        id: 'E052',
        dept: 'C',
        sales: 21400,
        target: 18000,
        attendance: 0.96,
        score: 90,
        joined: serial(2018, 11, 5),
    },
    {
        name: pinyin('吴芳', 'Wu Fang'),
        id: 'E058',
        dept: 'B',
        sales: 11000,
        target: 10000,
        attendance: 0.9,
        score: 79,
        joined: serial(2020, 6, 30),
    },
    {
        name: pinyin('郑浩', 'Zheng Hao'),
        id: 'E063',
        dept: 'A',
        sales: 4800,
        target: 6000,
        attendance: 0.95,
        score: 88,
        joined: serial(2024, 3, 11),
    },
    {
        name: pinyin('孙悦', 'Sun Yue'),
        id: 'E070',
        dept: 'C',
        sales: 18500,
        target: 16000,
        attendance: 0.94,
        score: 59,
        joined: serial(2025, 1, 6),
    },
]

export const CATEGORIES: readonly I18n[] = [
    {'zh-CN': '咖啡', en: 'Coffee'},
    {'zh-CN': '茶饮', en: 'Tea'},
    {'zh-CN': '烘焙', en: 'Bakery'},
    {'zh-CN': '甜点', en: 'Dessert'},
]

/** Category index of each product, in PRODUCTS order. */
export const PRODUCT_CATEGORY = [0, 0, 0, 1, 1, 2, 2, 3]

export interface Order {
    date: number
    product: number
    qty: number
}

/** Twenty orders over January–March 2026, for the counting and summing lessons. */
export const ORDERS: readonly Order[] = (
    [
        [1, 6, 1, 3],
        [1, 9, 3, 2],
        [1, 14, 5, 6],
        [1, 20, 7, 1],
        [1, 27, 1, 5],
        [2, 2, 0, 4],
        [2, 5, 4, 2],
        [2, 11, 2, 3],
        [2, 17, 6, 8],
        [2, 23, 1, 2],
        [2, 26, 3, 6],
        [3, 3, 7, 2],
        [3, 6, 0, 7],
        [3, 10, 5, 4],
        [3, 13, 1, 4],
        [3, 18, 4, 1],
        [3, 21, 2, 2],
        [3, 24, 6, 5],
        [3, 27, 3, 3],
        [3, 30, 7, 3],
    ] as const
).map(([m, d, product, qty]) => ({date: serial(2026, m, d), product, qty}))

export const orderAmount = (o: Order) => PRODUCTS[o.product].price * o.qty
