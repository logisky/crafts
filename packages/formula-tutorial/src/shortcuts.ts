// The shortcuts a lesson's key idea mentions, shown as key caps. Nothing here
// is detected: the lesson says "there is a faster way", the checker only reads
// cells.
//
// Mirrors the host's table (LogiSheets packages/engine/src/lib/components/
// shortcuts.ts) for the keys we name. `primary` is ⌘ on macOS and Ctrl
// elsewhere, as the host binds it.

export type Keymap = 'web' | 'excel'

interface Chord {
    key: string
    primary?: boolean
    /** The Control key itself on every platform (⌃ on macOS). */
    ctrl?: boolean
    shift?: boolean
    alt?: boolean
}

interface Spec {
    /** Same chord under both keymaps, or one per keymap. */
    chord: Chord | Record<Keymap, Chord>
}

const SPECS = {
    enter: {chord: {key: 'Enter'}},
    shiftEnter: {chord: {key: 'Enter', shift: true}},
    tab: {chord: {key: 'Tab'}},
    jumpDown: {chord: {key: '↓', primary: true}},
    selectToEndDown: {chord: {key: '↓', primary: true, shift: true}},
    editCell: {chord: {key: 'F2'}},
    undo: {chord: {key: 'Z', primary: true}},
    fillDown: {chord: {key: 'D', primary: true}},
    fillRight: {chord: {key: 'R', primary: true}},
    fillSelection: {chord: {key: 'Enter', primary: true}},
    toggleFormulas: {chord: {key: '`', primary: true}},
    autoSum: {chord: {key: '=', alt: true}},
    cycleRef: {chord: {key: 'F4'}},
    percent: {chord: {key: '%', primary: true, shift: true}},
    insertDate: {chord: {key: ';', primary: true}},
    replace: {chord: {key: 'H', ctrl: true}},
} satisfies Record<string, Spec>

export type ShortcutId = keyof typeof SPECS

export function isMac(): boolean {
    const nav = (globalThis as {navigator?: {platform?: string}}).navigator
    return /Mac|iPhone|iPad/.test(nav?.platform ?? '')
}

function chordKeys(c: Chord, mac: boolean): string[] {
    const keys: string[] = []
    if (c.ctrl) keys.push(mac ? '⌃' : 'Ctrl')
    if (c.primary) keys.push(mac ? '⌘' : 'Ctrl')
    if (c.alt) keys.push(mac ? '⌥' : 'Alt')
    if (c.shift) keys.push(mac ? '⇧' : 'Shift')
    keys.push(c.key)
    return keys
}

/**
 * The key caps of a shortcut: one list per way to press it. Usually one;
 * two when the chord differs between keymaps and we don't know which is on
 * (an older host without `uiSettings.getKeymap`).
 */
export function shortcutKeys(
    id: ShortcutId,
    keymap: Keymap | undefined,
    mac = isMac()
): string[][] {
    const chord: Spec['chord'] = SPECS[id].chord
    if ('key' in chord) return [chordKeys(chord as Chord, mac)]
    const per = chord as Record<Keymap, Chord>
    if (keymap) return [chordKeys(per[keymap], mac)]
    return [chordKeys(per.excel, mac), chordKeys(per.web, mac)]
}
