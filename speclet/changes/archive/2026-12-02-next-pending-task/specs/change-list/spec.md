## ADDED

### Requirement: 查看變更時顯示下一項待辦

`speclet change show <name>` 應顯示任務進度與依檔案順序排列的第一項未完成待辦，以及既有文件路徑。空清單顯示尚未列出待辦，全部完成時顯示待確認封存。`speclet change new` 應提示可從既有 issue 整理改動和完成條件。

#### Scenario: 只在要求時輸出下一項待辦

- **WHEN** 執行 `speclet change list --json --with-next-task`
- **THEN** 尚有待辦的變更另含 `nextTask`，值為第一項未完成待辦的 ID 和文字，沿用現行 checkbox 解析規則。原本的 `--json`、`--names-only` 與人類可讀清單保留既有輸出
