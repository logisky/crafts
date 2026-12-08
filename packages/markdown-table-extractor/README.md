English | [简体中文](README.zh-CN.md)

# Markdown Table Extractor

Paste Markdown that contains tables and write one of them into the sheet. Useful for moving a table from ChatGPT, GitHub or a document into LogiSheets.

## How to use it

1. Go to [logisheets.com](https://www.logisheets.com), then click **Advanced** → **Crafts**.
2. Pick **Markdown Table Extractor** from the dropdown.
3. Paste your Markdown into the box in the panel and click **Parse tables**. Every table found is listed below.
4. Click the table you want to select it.

   ![A pasted table, parsed](images/en/parsed.jpg)

5. Click a cell in the sheet. It becomes the top-left corner of the table.
6. Click **Confirm selection**. The header goes in the first row, in bold, and the data follows below it.

   ![The table written from the selected cell B2](images/en/inserted.jpg)

## Notes

- Select a cell before you click **Confirm selection**. Without one, nothing is written.
- The table overwrites what is already in the target cells. To undo, press ⌘Z / Ctrl+Z.
- GitHub-style Markdown tables are supported: columns separated by `|`, and a `---` divider as the second line. If the text has several tables, you can pick any one of them.
