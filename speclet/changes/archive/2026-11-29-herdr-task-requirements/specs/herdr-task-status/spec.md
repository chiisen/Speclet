## ADDED

### Requirement: 任務明細 popup 顯示變更規格需求

查看進行中變更時，任務明細 popup 必須唯讀讀取該變更 `specs/<capability>/spec.md` 內所有 Requirement。每筆顯示 capability、變更類型（`ADDED`、`MODIFIED`、`REMOVED`）、標題，以及到下一個 Requirement 前的內文，包含 Scenario。程式碼圍欄內看似 Requirement 的標題不算需求。若沒有規格差異或 Requirement，顯示尚無 Requirement；檔案讀取失敗或格式無法辨認時顯示錯誤，不改變右側任務摘要。

#### Scenario: 顯示多個 capability 的所有 Requirement

- **WHEN** 進行中變更包含一個或多個 capability 的有效 `spec.md`
- **THEN** popup 顯示每項 Requirement 的 capability、delta 類型、標題與完整內文

#### Scenario: 忽略 code fence 內的 Requirement 標題

- **WHEN** `spec.md` 的程式碼圍欄內包含 `Requirement:` 標題
- **THEN** parser 不將該標題建立為 Requirement

#### Scenario: 顯示空狀態與規格讀取錯誤

- **WHEN** 變更沒有 spec.md 或沒有 Requirement
- **THEN** popup 顯示尚無 Requirement
- **WHEN** spec.md 無法讀取或無法辨認其 delta 與 Requirement 格式
- **THEN** popup 顯示錯誤，右側任務摘要保持不變
