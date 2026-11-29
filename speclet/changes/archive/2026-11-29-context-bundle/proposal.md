---
display_title:
  en: "Speclet context index"
  zh-TW: "Speclet context 規格索引"
---
# Change: context-bundle

## Why

新的 agent 會話要自己翻 `specs/`、`changes/` 和封存目錄，才知道現行規格與進行中的工作。`speclet change list` 只有任務進度，`speclet change show` 一次只看一個變更，而且路徑與內文不利於交接。

共享上下文應仍是規格基準線和變更單。這次要提供一份有界限的索引，讓下一個會話知道該打開哪些檔，而不是複製第二份規格，也不把 `WHEN` / `THEN` 變成可執行測試。

## What Changes

- 新增唯讀命令 `speclet context` 與 `speclet context --json`。
- JSON 只列出 capability、Requirement 名稱、進行中變更的進度與受影響需求，以及最近 10 筆封存變更。不含提案正文、需求正文或情境正文。
- 命令不建立、不修改 Speclet 資料，也不取得寫入鎖。
- 在 `AGENTS.md` 規定：有 `speclet/` 的功能工作開始前，先執行 `speclet context --json`，並以該輸出作為基準線與進行中變更的索引。
