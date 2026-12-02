# Agent Skill CLI 實作計畫

> **給 AI 執行者：** 必須使用 `superpowers:executing-plans`。請依序完成下列步驟。

**目標：** 讓已安裝的 Speclet CLI 可在任意工作目錄輸出完整 `skills/speclet/SKILL.md`。

**架構：** 在 canonical skill 所在目錄加入 Go embed，讓 CLI 執行檔內含完整 Skill。新增 `speclet agent skill`，在專案路徑搜尋前輸出原始 Markdown。

**技術：** Go 1.27、`embed`、現有 `internal/cli` 測試。

**規格：** `docs/superpowers/specs/2026-12-02-agent-skill-cli-design.md`；`speclet/changes/archive/2026-12-02-agent-skill-cli/specs/agent-guidance/spec.md`。

## 全域限制

- `skills/speclet/SKILL.md` 是唯一可編輯的 Skill 來源。
- 不安裝 Skill，也不修改 agent 的使用者設定。
- 輸出完整 Markdown，包含 YAML front matter，且不改寫內容。
- 不要求目前目錄是 Speclet 專案，也不修改專案檔案。

## 審查重點

- 在沒有 Speclet 專案的目錄仍能執行。
- 輸出包含 front matter，並與來源檔案逐位元組相同。
- 命令不依賴目前工作目錄尋找 Skill。
- `help` 的各語系都列出新命令。
- 不支援的 agent 子命令會清楚顯示用法錯誤。

---

### Task 1：嵌入並輸出 canonical skill

**檔案：**
- 新增：`skills/speclet/embed.go`
- 修改：`internal/cli/run.go`
- 測試：`internal/cli/run_test.go`
- 修改：`internal/i18n/i18n.go`
- 修改：`README.md`
- 修改：`CHANGELOG.md`
- 已封存：`speclet/changes/archive/2026-12-02-agent-skill-cli/proposal.md`
- 已封存：`speclet/changes/archive/2026-12-02-agent-skill-cli/tasks.md`
- 新增：`speclet/changes/archive/2026-12-02-agent-skill-cli/specs/agent-guidance/spec.md`
- 透過 Speclet 封存更新：`speclet/specs/agent-guidance/spec.md`

**介面：**
- `skills/speclet` 提供嵌入的 Skill Markdown 字串。
- `internal/cli.Run` 在專案路徑搜尋前處理 `agent skill`，並輸出到 stdout。

- [x] **步驟 1：新增失敗測試**

在 `internal/cli/run_test.go` 新增 `TestRunAgentSkillPrintsCompleteSkillOutsideProject`。以 `t.TempDir()` 作為工作目錄呼叫 `Run([]string{"agent", "skill"}, ...)`，驗證回傳碼為 0、stderr 為空，且 stdout 與 repo 的 `skills/speclet/SKILL.md` 完全相同，包含 front matter。

- [x] **步驟 2：確認 RED**

執行：`go test ./internal/cli -run '^TestRunAgentSkillPrintsCompleteSkillOutsideProject$' -count=1`
預期：測試因 CLI 尚不認得 `agent` 命令而失敗。

- [x] **步驟 3：嵌入 Skill 並加入命令**

在 `skills/speclet/embed.go` 使用 `//go:embed SKILL.md`。讓 `speclet agent skill` 在任何專案資料查找前執行，將嵌入字串原樣輸出到 stdout。其他 `agent` 參數顯示用法並回傳錯誤。

- [x] **步驟 4：更新說明**

更新英文、繁體中文與簡體中文 help；在 README 說明此命令；更新 Unreleased CHANGELOG；補齊提案與核准設計中的規格差異。

- [x] **步驟 5：確認 GREEN 並封存**

執行目標測試、`go test ./...` 與 `git diff --check`。使用 Speclet CLI 更新 task，執行 `speclet change show agent-skill-cli` 核對；所有待辦完成且規格差異有效後才封存。
