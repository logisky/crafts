English | [简体中文](README.zh-CN.md)

# SQL Query

Run SQL against a database and put the result in the sheet. Run it again and the same table is replaced with fresh data.

**Works only in the LogiSheets desktop app.** The web version (logisheets.com) cannot connect to databases; on the Browse tab this craft is marked as unavailable because it needs a database connection.

## How to use it

1. In the LogiSheets desktop app, click **Advanced** → **Crafts** and pick **SQL Query** from the dropdown.
2. The first time, add a database connection: click **Manage…** and enter the database address and account. PostgreSQL, MySQL and SQLite are supported.
3. Pick a connection under **Connection**.
4. Write your query in the **SQL** box. Keywords are highlighted for your database's dialect.
5. Click an empty cell in the sheet. It becomes the top-left corner of the result.
6. Click **Run**, or press ⌘/Ctrl + Enter.

The result becomes a table: the first row holds the column names, and each row below is one record. Numbers, dates and true/false values keep their types.

## Refresh

Click **Run** again to replace the table from the last run with the new result, in the same place. Formulas that refer to the table keep working.

To put the next result somewhere new, tick **Write the next run to a new block**.

## Safety

- Queries are read-only and never change the database. The number of rows returned and the run time are both capped.
- Passwords are kept in the system keychain. The craft itself never sees them.
- The workbook stores only the SQL and the connection's ID, never the account or password. When you open the workbook on another computer, pick a connection again.

## Notes

- A result never overwrites existing content. If the target area already holds data, formulas or another table, you are asked to pick an empty cell.
- You can edit, sort or delete the result table like any other cells. After you delete it, the next **Run** creates a new table.
