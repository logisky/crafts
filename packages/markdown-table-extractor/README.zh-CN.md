[English](README.md) | 简体中文

# Markdown 表格提取

把一段 Markdown 里的表格粘进来，一键写进表格。适合把 ChatGPT、GitHub 或文档里的表格搬到 LogiSheets。

## 怎么用

1. 打开 [logisheets.com](https://www.logisheets.com)，点 **高级** → **逻辑器**。
2. 在下拉框里选 **Markdown 表格提取**。
3. 把 Markdown 粘进面板里的输入框，点 **Parse tables**。下面会列出找到的每一张表。
4. 点一下要用的那张表，选中它。

   ![粘贴并识别出一张表](images/zh-CN/parsed.jpg)

5. 在表格里点一个单元格，作为表格左上角的位置。
6. 点 **Confirm selection**。表头写在第一行并加粗，数据接在下面。

   ![表格从选中的 B2 开始写入](images/zh-CN/inserted.jpg)

## 注意

- 一定要先选中一个单元格，再点 **Confirm selection**，否则什么也不会写入。
- 写入会覆盖目标区域里原有的内容。写错了可以按 ⌘Z / Ctrl+Z 撤销。
- 支持 GitHub 风格的 Markdown 表格（用 `|` 分列、第二行是 `---` 分隔线）。一段文字里有几张表，就能选其中任意一张。
