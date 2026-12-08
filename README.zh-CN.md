[English](README.md) | 简体中文

# LogiSheets 逻辑器

逻辑器是 [LogiSheets](https://www.logisheets.com) 里的小工具和小游戏。它们在表格左边的面板里运行，直接读写你正在用的工作簿。

## 打开逻辑器

1. 打开 [logisheets.com](https://www.logisheets.com)。
2. 点顶部菜单的 **高级**，再点 **逻辑器**。左边会出现逻辑器面板。
3. 在面板顶部的下拉框里选一个逻辑器。

![高级 → 逻辑器，左边出现逻辑器面板](images/zh-CN/open-craft-panel.jpg)

## 安装更多逻辑器

有些逻辑器（比如公式学堂）默认没有装，要先安装一次：

1. 点下拉框右边的齿轮按钮（**管理挂件**）。
2. 切到 **浏览**，在要装的逻辑器那一行点 **安装**。

   ![浏览页列出所有可安装的逻辑器](images/zh-CN/browse-crafts.jpg)

3. 确认框里会显示名称、版本和发布者，再点一次 **安装**。

   ![安装确认框](images/zh-CN/install-confirm.jpg)

4. 点提示条上的 **立即重新加载**。页面刷新后，新逻辑器就出现在下拉框里。

   ![安装后点「立即重新加载」](images/zh-CN/reload-after-install.jpg)

不想要了，就在 **已安装** 页点 **卸载**。

## 有哪些逻辑器

学习和工具：

| 逻辑器 | 用来做什么 |
| --- | --- |
| [公式学堂](packages/formula-tutorial/README.zh-CN.md) | 一课一个小任务，在真实表格里学会公式 |
| [Markdown 表格提取](packages/markdown-table-extractor/README.zh-CN.md) | 把 Markdown 表格粘进来，一键写进表格 |
| [假设分析计算器](packages/what-if-calculator/README.zh-CN.md) | 改几个输入值，看结果怎么变 |
| [SQL 查询](packages/sql-query/README.zh-CN.md) | 查询数据库，把结果放进表格（仅桌面版） |

游戏：

| 逻辑器 | 玩法 |
| --- | --- |
| [四象](packages/four-elements/README.zh-CN.md) | 和 AI 对战的卡牌游戏，规则全写在表里 |
| [数独](packages/sudoku/README.zh-CN.md) | 在格子里填数字，公式实时检查冲突 |
| [扫雷](packages/minesweeper/README.zh-CN.md) | 经典扫雷 |
| [关灯](packages/lights-out/README.zh-CN.md) | 点一个格子，它和四邻一起翻转，把灯全关掉 |
| [记忆挑战](packages/memory-grid/README.zh-CN.md) | 记住闪过的颜色和数字，24 关 |
| [电子拼豆](packages/fuse-beads/README.zh-CN.md) | 在表格上画拼豆图，自动标好色号 |

想自己写一个逻辑器？见 [CONTRIBUTING.md](CONTRIBUTING.md)。
