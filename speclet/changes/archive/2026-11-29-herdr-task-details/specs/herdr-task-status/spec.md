## ADDED

### Requirement: 點擊變更卡片查看唯讀任務內容

點擊進行中變更卡片時，Herdr 必須以 popup 顯示該變更 `speclet/changes/<name>/tasks.md` 的任務 ID、完成狀態及文字。讀取必須使用目前 Herdr 專案目錄與機器，且只讀取檔案；不得修改任務或呼叫 `speclet task done`。檔案不存在、任務格式無效或讀取失敗時，popup 必須顯示明確錯誤，且不得改變右側狀態摘要。空任務檔可以顯示尚無任務。

#### Scenario: 查看進行中變更的任務

- **WHEN** 使用者點擊有有效 `tasks.md` 的變更卡片
- **THEN** popup 顯示每個任務的 ID、完成狀態與文字

#### Scenario: 讀取任務內容失敗

- **WHEN** 任務檔不存在、讀取失敗或任務清單格式無效
- **THEN** popup 顯示錯誤，右側進度摘要保持不變

#### Scenario: 顯示空任務檔

- **WHEN** 任務檔有效但沒有任務
- **THEN** popup 顯示尚無任務
