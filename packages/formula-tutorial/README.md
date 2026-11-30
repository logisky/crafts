# formula-tutorial (公式学堂 / Formula Academy)

Learn spreadsheet formulas one small task at a time, on a real sheet. Each
lesson lays a small table out on the tutorial sheet and names a few cells to
fill; the panel checks them live as you type.

Design: [design/formula-tutorial.md](https://github.com/logisky/LogiSheets/blob/main/design/formula-tutorial.md)
in the LogiSheets repo.

## What is checked

Only two things, per cell: **the value**, and **which functions the formula
calls** (must use / must not use). Keystrokes are never checked; shortcuts
appear beside the lesson's key idea as key caps. Lessons are laid out so a wrong method gives a
wrong value, and common mistakes are written down as *traps* — a known wrong
value with its own diagnosis ("filling down moved the tax-rate reference too").

## Layout

```
src/types.ts        the lesson model (Lesson, Target, Expect, Trap)
src/lessons/        the course: data.ts (the shop) + ch0…ch14, 67 lessons
src/check.ts        judging a cell / target / lesson (pure)
src/formula.ts      which functions a formula calls
src/sheet.ts        finding, wiping and laying out the tutorial sheet
src/view.ts         cell tints and the "show answer" lines
src/i18n.ts         panel strings, en + zh-CN
src/shortcuts.ts    key caps for key ideas, per platform and keymap
src/progress.ts     progress in window.craftStorage (follows the device)
index.html          the panel
```

## Tests

```bash
yarn test
```

`__tests__/lessons.test.ts` runs every lesson against the real engine: after
setup nothing is judged yet, the model answer passes in both languages, every
trap's mistake gets its diagnosis, and typed-in constants fail wherever a
formula or function is asked for. A hand-worked expected value that is wrong
fails here.

## Host APIs used

`workbook`, `onWorkbookChange` (falls back to polling `getVersion`),
`setCellLayouts`, `setSelection`, `craftStorage`, `getCraftState` /
`setCraftState` (which lesson this workbook's sheet holds), `locale` /
`onLocaleChange`, `uiSettings.getKeymap`, `notifyCraft`.
