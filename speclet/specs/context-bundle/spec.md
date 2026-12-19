## Requirement: 輸出有界限的專案上下文

`speclet context` 必須從最近的 Speclet 專案讀取現行規格、進行中變更和封存變更，並輸出索引。預設輸出給人讀的文字；`speclet context --json` 的 stdout 只能是一個 JSON 物件和結尾換行。JSON 使用小駝峰欄位，且不得包含提案正文、Requirement 正文或 Scenario 正文。

JSON 物件必須包含三個陣列：`capabilities`、`changes`、`archive`。

`capabilities` 依 capability 名稱升冪，排序規則與 `speclet change list` 的變更名稱相同。每筆包含 `name`、`specPath` 和 `requirements`。`specPath` 是相對專案根目錄的 `speclet/specs/<capability>/spec.md`，路徑分隔符使用 `/`。`requirements` 只含該檔中的 Requirement 名稱，並保留檔案中的出現順序。`specs/` 底下的 capability 目錄必須含有正規檔案 `spec.md`；缺少時命令失敗。

`changes` 使用與 `speclet change list` 相同的進行中變更範圍、名稱排序和任務計數。每筆包含 `name`、`done`、`total`、`proposalPath` 和 `requirements`。`proposalPath` 是相對專案根目錄的 `speclet/changes/<name>/proposal.md`，路徑分隔符使用 `/`。`requirements` 來自該變更的 delta，先依 delta 路徑升冪，再保留每個檔案中的出現順序。每筆包含 `capability`、`operation` 和 `name`。`operation` 只能是 `ADDED`、`MODIFIED` 或 `REMOVED`。

`archive` 最多 10 筆。只採納名稱符合 `YYYY-MM-DD-<change-name>` 的封存目錄，以目錄名稱降冪取最近 10 筆；名稱中第一個日期與連字號之後的全部文字是 `name`，日期是 `date`。每筆另含相對專案根目錄的 `path`，路徑分隔符使用 `/`。以 `.` 開頭的暫存目錄必須略過。其餘無法辨識的封存目錄、無效的任務清單或無法解析的 delta，都必須使命令失敗。

此命令必須是唯讀的。它不得建立或修改 Speclet 資料，也不得取得寫入鎖。找不到專案、資料無效或參數無效時，錯誤寫入 stderr，stdout 不輸出部分 JSON，並以非零狀態結束。已初始化但沒有規格、進行中變更和封存變更時，命令成功，JSON 的三個陣列都是空陣列。

### Scenario: 以 JSON 輸出索引

- **WHEN** 已初始化的專案有正式規格、進行中變更和封存變更，並執行 `speclet context --json`
- **THEN** stdout 輸出包含 capability、Requirement 名稱、變更進度、delta 操作與最近封存項目的單一 JSON 物件，且不含需求正文

### Scenario: 空專案仍輸出空索引

- **WHEN** 專案已初始化，但沒有 capability、進行中變更和封存變更，並執行 `speclet context --json`
- **THEN** 命令成功，stdout 是 `{"capabilities":[],"changes":[],"archive":[]}` 加結尾換行

### Scenario: 無效資料或參數不會輸出部分結果

- **WHEN** 專案不存在、delta 無法解析、封存目錄無法辨識，或 `speclet context` 收到不支援的參數
- **THEN** 命令以非零狀態結束，錯誤寫入 stderr，且 stdout 沒有 JSON 物件

### Scenario: 預設輸出可供人閱讀

- **WHEN** 在已初始化的專案執行沒有參數的 `speclet context`
- **THEN** stdout 列出與 JSON 相同的 capability、Requirement 名稱、進行中變更進度和封存名稱，且不輸出 JSON 物件

## Requirement: 索引選用的專案品質約束

`speclet context --json` 只在專案有一般檔案 `speclet/constraints.md` 時加入字串欄位 `constraintsPath`，值為該相對路徑。不跟隨符號連結、不建立檔案、不輸出正文。文字輸出維持原樣。

### Scenario: 有品質約束

- **WHEN** 專案提供品質約束檔並查詢 JSON 索引
- **THEN** 索引包含路徑，不含正文

### Scenario: 不使用品質約束

- **WHEN** 路徑不存在或不是一般檔案
- **THEN** JSON 省略該欄位
