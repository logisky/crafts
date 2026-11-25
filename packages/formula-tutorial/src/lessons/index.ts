import type {Chapter, Lesson} from '../types'
import {ch0} from './ch0'
import {ch1} from './ch1'
import {ch2} from './ch2'
import {ch3} from './ch3'
import {ch4} from './ch4'
import {ch5} from './ch5'
import {ch6} from './ch6'
import {ch7} from './ch7'
import {ch8} from './ch8'
import {ch9} from './ch9'
import {ch10} from './ch10'
import {ch11} from './ch11'
import {ch12} from './ch12'
import {ch13} from './ch13'
import {ch14} from './ch14'

/** The course, in order. */
export const CHAPTERS: readonly Chapter[] = [
    ch0,
    ch1,
    ch2,
    ch3,
    ch4,
    ch5,
    ch6,
    ch7,
    ch8,
    ch9,
    ch10,
    ch11,
    ch12,
    ch13,
    ch14,
]

export const LESSONS: readonly Lesson[] = CHAPTERS.flatMap((c) => c.lessons)

export function findLesson(id: string): Lesson | undefined {
    return LESSONS.find((l) => l.id === id)
}

/** Where a lesson sits: its chapter and 1-based number within it ("3.1"). */
export function lessonNumber(id: string): {chapter: number; n: number} | null {
    for (let c = 0; c < CHAPTERS.length; c++) {
        const i = CHAPTERS[c].lessons.findIndex((l) => l.id === id)
        if (i >= 0) return {chapter: c, n: i + 1}
    }
    return null
}

/** The lesson after `id`, or undefined at the end of the course. */
export function nextLesson(id: string): Lesson | undefined {
    const i = LESSONS.findIndex((l) => l.id === id)
    return i < 0 ? undefined : LESSONS[i + 1]
}
