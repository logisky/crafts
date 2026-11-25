// Progress, kept in `window.craftStorage`: device-scoped, so it follows the
// learner across workbooks (start at home, carry on at work) rather than
// living in one document's craft state.

export interface LessonProgress {
    done: boolean
    /** How many hints were opened, the most ever. */
    hintsOpened: number
    /** The answer was shown. */
    revealed: boolean
}

export interface Progress {
    version: 1
    /** The lesson last opened. */
    current?: string
    lessons: Record<string, LessonProgress>
}

export const STORAGE_KEY = 'progress'

export function emptyProgress(): Progress {
    return {version: 1, lessons: {}}
}

/** Anything unreadable starts over rather than breaking the panel. */
export function parseProgress(raw: unknown): Progress {
    try {
        const p = typeof raw === 'string' ? JSON.parse(raw) : raw
        if (!p || typeof p !== 'object' || p.version !== 1)
            return emptyProgress()
        const lessons: Record<string, LessonProgress> = {}
        for (const [id, v] of Object.entries(p.lessons ?? {})) {
            const l = v as Partial<LessonProgress>
            lessons[id] = {
                done: !!l.done,
                hintsOpened: Number(l.hintsOpened) || 0,
                revealed: !!l.revealed,
            }
        }
        return {
            version: 1,
            current: typeof p.current === 'string' ? p.current : undefined,
            lessons,
        }
    } catch {
        return emptyProgress()
    }
}

export function lessonProgress(p: Progress, id: string): LessonProgress {
    return p.lessons[id] ?? {done: false, hintsOpened: 0, revealed: false}
}

export function updateLesson(
    p: Progress,
    id: string,
    change: Partial<LessonProgress>
): Progress {
    const cur = lessonProgress(p, id)
    return {
        ...p,
        lessons: {
            ...p.lessons,
            [id]: {
                done: cur.done || !!change.done,
                hintsOpened: Math.max(cur.hintsOpened, change.hintsOpened ?? 0),
                revealed: cur.revealed || !!change.revealed,
            },
        },
    }
}
