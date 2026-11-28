## ADDED

### Requirement: 以 context 索引交接規格基準線

有 `speclet/` 的功能工作開始前，AI coding agent 必須執行 `speclet context --json`。該輸出是現行 Requirement 名稱、進行中變更和最近封存變更的索引。agent 必須依索引開啟需要的規格或變更檔；索引沒有列出的 Requirement 正文、提案正文和情境正文，不得視為已經讀過。此索引不證明程式行為符合規格。

#### Scenario: 功能工作開始前先取索引

- **WHEN** AI coding agent 準備修改一個已有 `speclet/` 的專案
- **THEN** agent 先執行 `speclet context --json`，再依輸出的路徑閱讀相關規格或變更

#### Scenario: 索引不取代需求正文

- **WHEN** context JSON 只包含 Requirement 名稱
- **THEN** agent 在修改該需求前開啟對應的 `spec.md`，不把缺少正文當成需求不存在
