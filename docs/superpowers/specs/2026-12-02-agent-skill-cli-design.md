# Speclet CLI 顯示完整 Agent Skill 設計

## 目的

讓 AI agent 即使沒有預先安裝 Speclet skill，也能透過已安裝的 Speclet CLI 讀取完整 `skills/speclet/SKILL.md`，並依其流程工作。

## 方案

1. **建議：新增 `speclet agent skill`。** 將 repo 內的 `skills/speclet/SKILL.md` 隨 CLI 編譯嵌入，命令逐字輸出完整 Markdown 至 stdout。保持來源只有一份，安裝後也不依賴目前目錄或原始碼 checkout。
2. **輸出精簡操作指南。** 內容較短，但會形成另一份流程說明，容易和完整 Skill 漂移，不符合本次要查閱完整 Skill 的目標。
3. **由 CLI 安裝到 agent 的使用者設定目錄。** 可自動啟用 Skill，但 Codex、Claude 等環境的安裝位置與寫入權限不同，也會改動使用者設定，超出本次範圍。

## 範圍與行為

- `speclet agent skill` 在任何工作目錄均可執行，不讀取或修改 Speclet 專案資料。
- stdout 輸出完整 Skill，包含 YAML front matter；不加 CLI 裝飾文字。
- `speclet help` 列出此命令，README 說明 agent 可將輸出作為 Skill 內容閱讀。
- 不改變 `speclet context`；它仍只提供專案規格索引。
- 不自動安裝 Skill，也不保證 agent 執行命令後必然遵守內容；專案 `AGENTS.md` 或使用者提示仍需指示 agent 查閱。

## 驗收

- 命令輸出與 `skills/speclet/SKILL.md` 完整一致。
- 在沒有 `speclet/` 資料目錄的工作目錄仍可讀取 Skill。
- CLI help 與 README 有此命令說明；既有 CLI 行為不變。

## 決策

使用者已核准此設計，並已完成實作與驗證。命令名稱為 `speclet agent skill`。
