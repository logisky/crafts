English | [简体中文](README.zh-CN.md)

# What-if Calculator

"If the price goes up to 22, what is the amount?" Change a few inputs and see which results change, and whether they go up or down.

![A new case that changes the price in B1 to 22](images/en/case.jpg)

## How to use it

1. Go to [logisheets.com](https://www.logisheets.com), then click **Advanced** → **Crafts**.
2. Pick **What-if Calculator** from the dropdown.
3. Have a sheet with formulas ready. For example, B1 is the price, B2 the quantity, and B3 is `=B1*B2`.
4. Click **+ Add Case** to create a case, then select it (for example, Case 1).
5. Click the input cell you want to change (for example, B1), then click **+ Add Value Change**. A new row appears in the panel with the cell's name on the left.
6. Type the new value in **New Value** on the right (for example, 22).
7. Look at **Results**. The affected cells are grouped by how they changed:
   - increases are red;
   - decreases are green;
   - other changes are grey.

   Hover over a result to see "old -> new". Click a result to jump to that cell.

## Tips

- One case can change several cells: repeat steps 5 and 6.
- You can create several cases and select each in turn to compare them.
- **Original Case** holds the original data. You cannot add changes to it.
