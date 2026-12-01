# Speclet Skill (`speclet`)

引導 AI Coding Agent 在含有 `speclet/` 的專案中，透過 [Speclet CLI](https://github.com/chiisen/Speclet) 遵循規格驅動開發（SDD）流程推進功能。

## 核心守則

使用者可以從一句需求或既有 issue 開始。AI 整理預期結果、建立需要的文件，並在交接時說明下一步由誰執行、如何判斷完成。[使用 Speclet 開發功能](../../docs/tutorials/ai-feature-workflow.md)

1. **僅在已有 `speclet/` 時啟用**：若專案沒有 `speclet/` 目錄，嚴禁主動執行 `speclet init`（除非使用者明確要求）。
2. **禁止手改 Checkbox**：待辦狀態必須使用 `speclet task done` / `undone` 命令切換，不可手動修改 Markdown 中的 `[x]`。
3. **索引優先**：先執行 `speclet context --json` 檢索現況，僅按需開啟對應的 `spec.md`，避免浪費 Context。
4. **純文件免開變更**：例行維護或文件修改若不改變產品行為，不需建立 change。

## 標準開發流程

1. **確認環境**：`command -v speclet` 確認可用。
2. **檢視現況**：`speclet context --json` 取得需求與進行中變更索引。
3. **建立變更**：有行為異動時執行 `speclet change new <name>`，並撰寫 `proposal.md`、`tasks.md` 與規格差異。
4. **實作與驗收**：測試先行，完成後以 `speclet task done <name> <task-id>` 更新狀態。
5. **安全封存**：待辦全數完成且確認交付相符後，執行 `speclet archive <name>`。

## 常用指令速查

| 指令 | 說明 |
| :--- | :--- |
| `speclet context --json` | 輸出需求與變更的 JSON 索引 |
| `speclet change new <name>` | 建立新變更目錄與模板 |
| `speclet change list` | 列出目前進行中的變更與任務進度 |
| `speclet change show <name>` | 檢視指定變更的提案與待辦詳情 |
| `speclet task done <change> <id>` | 標記任務完成（原子更新） |
| `speclet task undone <change> <id>` | 還原任務為未完成 |
| `speclet archive <name>` | 封存變更並將規格差異併入正式規格 |

## CLI 安裝

需要 Go 1.27+：
```bash
go install -buildvcs=true ./cmd/speclet
export PATH="$(go env GOPATH)/bin:$PATH"
```
