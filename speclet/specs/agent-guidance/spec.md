## Requirement: AI coding agent repository instructions

### Scenario: 繁體中文指南保留原有指令

- **WHEN** AI coding agent 閱讀 repo 根目錄的 `AGENTS.md`
- **THEN** 說明使用繁體中文，命令、路徑、程式識別字和固定標記維持原文

### Scenario: 翻譯不改變規則

- **WHEN** AI coding agent 依照 `AGENTS.md` 執行任務
- **THEN** 規則的意義、優先順序和適用範圍與改寫前相同

## Requirement: Herdr 同步時確認 CLI 可被圖形介面啟動

同步或驗證 Herdr mod 時，AI coding agent 必須用 Herdr 桌面程序會繼承的 PATH 執行 `speclet`，不得只依目前互動 shell 的 `command -v`。macOS 上該 PATH 由 `/etc/paths` 與 `/etc/paths.d` 組成。若因此找不到執行檔，或 pane 回報無法啟動 `speclet`，agent 必須依 README 安裝 CLI，把執行檔放到該 PATH 上，並用同一方式再執行一次。`herdr-app check` 不能代替這項檢查。

### Scenario: 圖形介面 PATH 找不到 speclet

- **WHEN** 以 Herdr 桌面程序的 PATH 執行 `speclet` 失敗，或任務狀態 pane 顯示無法啟動 `speclet`
- **THEN** agent 安裝 CLI、使其位於該 PATH，並用同一 PATH 再驗證成功後才回報 CLI 就緒

## Requirement: 以 context 索引交接規格基準線

有 `speclet/` 的功能工作開始前，AI coding agent 必須執行 `speclet context --json`。該輸出是現行 Requirement 名稱、進行中變更和最近封存變更的索引。agent 必須依索引開啟需要的規格或變更檔；索引沒有列出的 Requirement 正文、提案正文和情境正文，不得視為已經讀過。此索引不證明程式行為符合規格。

### Scenario: 功能工作開始前先取索引

- **WHEN** AI coding agent 準備修改一個已有 `speclet/` 的專案
- **THEN** agent 先執行 `speclet context --json`，再依輸出的路徑閱讀相關規格或變更

### Scenario: 索引不取代需求正文

- **WHEN** context JSON 只包含 Requirement 名稱
- **THEN** agent 在修改該需求前開啟對應的 `spec.md`，不把缺少正文當成需求不存在

## Requirement: AI agent 可透過 CLI 讀取完整 Speclet skill

`speclet agent skill` 必須將 canonical `skills/speclet/SKILL.md` 的完整 Markdown（包含 YAML front matter）輸出到 stdout。命令必須可從任意工作目錄執行，不要求目錄內有 Speclet 專案，不讀取工作目錄中的 Skill 檔，也不修改專案或 agent 設定。

### Scenario: 在 Speclet 專案以外讀取 Skill

- **WHEN** AI agent 在沒有 `speclet/` 目錄的工作目錄執行 `speclet agent skill`
- **THEN** CLI 逐位元組輸出完整 canonical Skill 檔案，並正常結束

### Scenario: 拒絕不支援的 agent 子命令

- **WHEN** 使用者執行不支援的 `speclet agent` 子命令
- **THEN** CLI 顯示 `speclet agent skill` 用法並回傳錯誤
