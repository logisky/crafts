English | [简体中文](README.zh-CN.md)

# Sudoku

Play Sudoku on a spreadsheet. Type numbers straight into the cells, and formulas next to the grid tell you at once which row, column or box has a conflict.

![A new puzzle, with the check cells to the right and below](images/en/new-puzzle.jpg)

## Get started

1. Go to [logisheets.com](https://www.logisheets.com), then click **Advanced** → **Crafts**.
2. Pick **Sudoku** from the dropdown. A "Sudoku" sheet is added to the workbook.
3. Choose a **Difficulty** (Easy, Medium or Hard) and click **New puzzle**.

## How to play

- Click an empty cell and type 1–9. The puzzle's numbers are bold black; yours are blue.
- The check cells update with every number you type:
  - column K: one check per row;
  - row 11: one check per column;
  - K11:M13: one check per box;
  - K15: the state of the whole grid (conflict, in progress or solved).
- ✅ means no repeats; ❌ means a number is repeated.

![An 8 in A1 repeats the 8 in its row, so K1 and K15 show ❌](images/en/conflict.jpg)

## Buttons

| Button | What it does |
| --- | --- |
| New puzzle | Deals a new puzzle at the chosen difficulty |
| Clear my entries | Clears only the numbers you typed and keeps the puzzle |
| Show a solution | Fills the empty cells with one solution, in green |

Every puzzle has at least one solution, but the solution is not always unique.

The checks are ordinary formulas (COUNTIF and IF). Click a check cell to see its formula in the formula bar.
