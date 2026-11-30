# Herdr SVG 遊戲任務卡片實作計畫

> **For agentic workers:** 依 Speclet `tasks.md` 順序實作；每個行為先新增失敗測試，再寫最小實作。

**目標：** 將 Herdr 任務明細改成精簡、唯讀、含本地 SVG 的遊戲任務卡片。

**架構：** 在獨立純 JS helper 解析 proposal 標題並計算任務卡狀態；`main.js` 負責讀取資料與 GPUI 呈現。SVG 放入受管理 mod 的 `assets/`，使用現有遞迴同步入口部署。

**技術：** Herdr GPUI mod、原生 JavaScript、Node.js `node:test`、SVG。

**規格：** `speclet/changes/herdr-svg-game-cards/`。

## 約束

- 保留任務 ID、原文、唯讀讀取及現有錯誤顯示。
- `display_title` 依 `en` / `zh-TW` 選擇，缺漏時回退 change slug。
- Requirement 區預設收合；小夥伴依零進度、進行中、全完成切換，零任務視為待開始。
- 素材只用本地 SVG，不引入外部依賴或獎勵數值。
- 在現有 feature branch 完成；不建立 worktree。

## 任務

1. 在 `integrations/herdr/status.test.js` 測試 display_title 語系與 slug fallback、任務進度和小夥伴狀態；新增 `task-cards.js` 實作純邏輯。
2. 新增本地 mascot 與狀態 SVG，測試同步入口遞迴部署資產。
3. 更新 `main.js` 讀取 proposal 並呈現標題、摘要、任務卡與預設收合的 Requirement；用 Herdr 實際畫面驗收。
4. 更新 Herdr README、CHANGELOG、正式 Speclet 規格，執行 `node --test integrations/herdr`、`git diff --check`、Speclet CLI 檢查並同步本機 mod。
