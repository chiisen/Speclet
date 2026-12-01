## Requirement: 提供腳本可逐行讀取的變更名稱

`speclet change list --names-only` 沿用 `speclet change list` 的變更範圍、排序和驗證規則，輸出只有變更名稱。

### Scenario: 有進行中的變更

- **WHEN** 使用者以 `--names-only` 列出進行中的變更
- **THEN** stdout 依原本的排序，每行輸出一個完整名稱，並保留名稱中的空格

### Scenario: 沒有進行中的變更

- **WHEN** 使用者在沒有進行中變更的已初始化專案執行 `speclet change list --names-only`
- **THEN** 命令成功結束，stdout 為空

### Scenario: 沿用預設列表格式

- **WHEN** 使用者直接執行 `speclet change list`
- **THEN** 列表仍顯示各變更的任務進度，空清單時仍顯示 `No active changes.`

## Requirement: 查看變更時顯示下一項待辦

`speclet change show <name>` 應顯示任務進度與依檔案順序排列的第一項未完成待辦，以及既有文件路徑。空清單顯示尚未列出待辦，全部完成時顯示待確認封存。`speclet change new` 應提示可從既有 issue 整理改動和完成條件。

### Scenario: 只在要求時輸出下一項待辦

- **WHEN** 執行 `speclet change list --json --with-next-task`
- **THEN** 尚有待辦的變更另含 `nextTask`，值為第一項未完成待辦的 ID 和文字，沿用現行 checkbox 解析規則。原本的 `--json`、`--names-only` 與人類可讀清單保留既有輸出
