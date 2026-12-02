## ADDED

### Requirement: AI agent 可透過 CLI 讀取完整 Speclet skill

`speclet agent skill` 必須將 canonical `skills/speclet/SKILL.md` 的完整 Markdown（包含 YAML front matter）輸出到 stdout。命令必須可從任意工作目錄執行，不要求目錄內有 Speclet 專案，不讀取工作目錄中的 Skill 檔，也不修改專案或 agent 設定。

#### Scenario: 在 Speclet 專案以外讀取 Skill

- **WHEN** AI agent 在沒有 `speclet/` 目錄的工作目錄執行 `speclet agent skill`
- **THEN** CLI 逐位元組輸出完整 canonical Skill 檔案，並正常結束

#### Scenario: 拒絕不支援的 agent 子命令

- **WHEN** 使用者執行不支援的 `speclet agent` 子命令
- **THEN** CLI 顯示 `speclet agent skill` 用法並回傳錯誤
